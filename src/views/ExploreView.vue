<script setup>
import { computed, ref, onBeforeUnmount } from 'vue'
import { state, getTeam, toInt, expToNext } from '../composables/useGame.js'
import { getAreas, createBattle, settleBattle, hpOf } from '../composables/useBattle.js'
import BattleLog from '../components/BattleLog.vue'
import PetSprite from '../components/PetSprite.vue'
import FloatingToast from '../components/FloatingToast.vue'
import { PETS } from '../data/pets.js'

const areas = getAreas()
const areaId = ref(1)
const logs = ref([])

// 播放状态
const playing = ref(false)
const current = ref(null) // 当前战斗对象
const frameIndex = ref(-1)
const result = ref(null) // { win, loot }

// 视觉反馈
const toast = ref(null)
const enemyHit = ref(false)
const allyHits = ref({}) // uid -> 是否刚被击中
let toastSeq = 0
function fireToast(text, type) {
  toastSeq += 1
  toast.value = { text, type, seq: toastSeq }
}

const selectedArea = computed(() => areas.find((a) => a.id === areaId.value))
const team = computed(() => getTeam())

// 当前帧的敌我 HP，用于血条
const frame = computed(() => {
  if (!current.value) return null
  const i = Math.min(frameIndex.value, current.value.frames.length - 1)
  return current.value.frames[Math.max(0, i)] || null
})

const enemyHp = computed(() => (frame.value ? frame.value.enemyHp : 0))
const enemyMaxHp = computed(() => (frame.value ? frame.value.enemyMaxHp : 1))
const enemyHpPercent = computed(() => Math.max(0, (enemyHp.value / enemyMaxHp.value) * 100))

const allies = computed(() => (frame.value ? frame.value.allies : []))

const enemyInfo = computed(() => (current.value ? current.value.enemy : null))

let playTimer = null

function stopPlay() {
  if (playTimer) {
    clearTimeout(playTimer)
    playTimer = null
  }
}

/**
 * 开始战斗：先 createBattle 生成完整过程，再按帧播放日志
 * 播放结束后一次性结算奖励
 */
function start() {
  if (playing.value || !team.value.length) return

  stopPlay()
  logs.value = []
  result.value = null

  const battle = createBattle(areaId.value)
  if (!battle) return

  current.value = battle
  frameIndex.value = 0
  playing.value = true
  logs.value = [battle.frames[0].line]

  // 每 320ms 推进一帧，形成逐条播报的自动战斗过程
  const step = () => {
    if (frameIndex.value >= current.value.frames.length - 1) {
      finish()
      return
    }
    const prev = current.value.frames[frameIndex.value]
    frameIndex.value += 1
    const next = current.value.frames[frameIndex.value]
    logs.value.push(next.line)

    // 视觉反馈：敌人掉血 → 抖动；我方掉血 → 对应宠物抖动
    if (next.enemyHp < prev.enemyHp) flashEnemy()
    for (const a of next.allies) {
      const before = prev.allies.find((x) => x.uid === a.uid)
      if (before && a.hp < before.hp) flashAlly(a.uid)
    }

    playTimer = setTimeout(step, 320)
  }
  playTimer = setTimeout(step, 420)
}

// 敌人受击抖动
let enemyHitTimer = null
function flashEnemy() {
  enemyHit.value = false
  requestAnimationFrame(() => {
    enemyHit.value = true
  })
  if (enemyHitTimer) clearTimeout(enemyHitTimer)
  enemyHitTimer = setTimeout(() => {
    enemyHit.value = false
  }, 260)
}

// 我方受击抖动
const allyHitTimers = {}
function flashAlly(uid) {
  allyHits.value = { ...allyHits.value, [uid]: true }
  if (allyHitTimers[uid]) clearTimeout(allyHitTimers[uid])
  allyHitTimers[uid] = setTimeout(() => {
    allyHits.value = { ...allyHits.value, [uid]: false }
  }, 260)
}

function finish() {
  stopPlay()
  playing.value = false
  // 结算前记录等级，用于识别升级
  const beforeLevels = new Map(getTeam().map((p) => [p.uid, p.level]))
  const loot = settleBattle(current.value)
  result.value = { win: current.value.win, loot }

  // 升级 / 进化提示
  if (loot) {
    const levelUps = []
    for (const pet of getTeam()) {
      const before = beforeLevels.get(pet.uid)
      if (before !== undefined && pet.level > before) {
        levelUps.push(`${PETS[pet.id].name} Lv.${pet.level}`)
      }
    }
    if (levelUps.length) fireToast(`升级！${levelUps.join('、')}`, 'level')
    else fireToast(`+${loot.gold} 金币 +${loot.exp} 经验`, 'reward')
  }
}

// 跳过剩余动画，直接结算
function skip() {
  if (!playing.value || !current.value) return
  stopPlay()
  const rest = current.value.frames.slice(frameIndex.value + 1)
  logs.value.push(...rest.map((f) => f.line))
  frameIndex.value = current.value.frames.length - 1
  playing.value = false
  const beforeLevels = new Map(getTeam().map((p) => [p.uid, p.level]))
  const loot = settleBattle(current.value)
  result.value = { win: current.value.win, loot }
  if (loot) {
    const levelUps = getTeam()
      .filter((p) => p.level > (beforeLevels.get(p.uid) ?? p.level))
      .map((p) => `${PETS[p.id].name} Lv.${p.level}`)
    if (levelUps.length) fireToast(`升级！${levelUps.join('、')}`, 'level')
  }
}

function reset() {
  stopPlay()
  playing.value = false
  current.value = null
  frameIndex.value = -1
  logs.value = []
  result.value = null
}

onBeforeUnmount(() => {
  stopPlay()
  if (enemyHitTimer) clearTimeout(enemyHitTimer)
  for (const t of Object.values(allyHitTimers)) clearTimeout(t)
})
</script>

<template>
  <section class="explore">
    <div class="head">
      <h2>探索</h2>
      <span v-if="selectedArea" class="area-tag">{{ selectedArea.name }}</span>
    </div>

    <!-- 区域选择 -->
    <div class="panel">
      <div class="label">选择区域</div>
      <div class="areas">
        <button
          v-for="area in areas"
          :key="area.id"
          class="area-btn"
          :class="{ active: areaId === area.id }"
          :disabled="playing"
          @click="areaId = area.id"
        >
          <span class="an">{{ area.name }}</span>
          <span class="ad">Lv{{ area.level[0] }}-{{ area.level[1] }}</span>
          <span class="ad">{{ toInt(area.gold[0]) }}-{{ toInt(area.gold[1]) }} 币</span>
          <span class="ad">蛋 {{ Math.round(area.eggDropRate * 100) }}%</span>
        </button>
      </div>

      <div class="label">出战队伍（{{ team.length }}/3）</div>
      <div class="team-preview">
        <div v-for="pet in team" :key="pet.uid" class="chip">
          <PetSprite :pet-id="pet.id" :size="30" :animated="false" />
          <span>{{ PETS[pet.id].name }} Lv.{{ pet.level }}</span>
        </div>
        <span v-if="team.length === 0" class="warn">未编队，请先到「队伍」编入宠物</span>
      </div>

      <div class="btn-row">
        <button class="start" :disabled="playing || team.length === 0" @click="start">
          {{ playing ? '战斗中…' : '开始探索' }}
        </button>
        <button v-if="playing" class="skip" @click="skip">跳过动画</button>
        <button v-if="!playing && result" class="skip" @click="reset">清空记录</button>
      </div>
    </div>

    <!-- 战斗舞台：敌我形象与血条 -->
    <div v-if="current" class="panel stage">
      <div class="side enemy">
        <div class="side-label">敌人 · {{ enemyInfo.element }}系 Lv{{ enemyInfo.level }}</div>
        <div class="enemy-body">
          <div class="enemy-avatar" :class="{ hit: enemyHit, dead: enemyHp <= 0 }">
            <div class="enemy-shape" :class="'el-' + enemyInfo.element">
              <span class="face">✖</span>
            </div>
          </div>
          <div class="hp-bar">
            <div class="hp-fill enemy-fill" :style="{ width: enemyHpPercent + '%' }"></div>
          </div>
          <div class="hp-text">{{ enemyHp }} / {{ enemyMaxHp }}</div>
        </div>
      </div>

      <div class="vs">VS</div>

      <div class="side self">
        <div class="side-label">我方队伍</div>
        <div v-for="a in allies" :key="a.uid" class="ally" :class="{ hit: allyHits[a.uid], down: a.hp <= 0 }">
          <span class="ally-name">{{ a.name }}</span>
          <div class="hp-bar small">
            <div
              class="hp-fill"
              :class="{ dead: a.hp <= 0 }"
              :style="{ width: Math.max(0, (a.hp / a.maxHp) * 100) + '%' }"
            ></div>
          </div>
          <span class="ally-hp">{{ a.hp }}</span>
        </div>
      </div>
    </div>

    <BattleLog :logs="logs" />

    <div v-if="result" class="result" :class="result.win ? 'win' : 'lose'">
      <template v-if="result.win">
        🏆 战斗胜利！获得 {{ result.loot.gold }} 金币、{{ result.loot.exp }} 经验{{ result.loot.egg ? '、1 个蛋' : '' }}
      </template>
      <template v-else>💀 战斗失败（无惩罚，可立刻重试）</template>
    </div>

    <FloatingToast :toast="toast" />
  </section>
</template>

<style scoped>
.explore {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.head h2 {
  margin: 0;
  font-size: 18px;
}

.area-tag {
  font-size: 12px;
  color: var(--muted);
}

.label {
  font-size: 11px;
  color: var(--muted);
  margin: 4px 0 6px;
}

.areas {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
  margin-bottom: 8px;
}

.area-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1px;
  padding: 6px 8px;
  border: 2px solid var(--ink);
  background: #fffdf6;
  font-family: inherit;
  text-align: left;
}

.area-btn.active {
  background: var(--accent);
  box-shadow: 2px 2px 0 var(--border);
}

.area-btn:disabled {
  opacity: 0.45;
}

.an {
  font-size: 13px;
  font-weight: bold;
}

.ad {
  font-size: 9px;
  color: var(--muted);
}

.team-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.chip {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  background: #f7f1e2;
  border: 1px solid var(--border);
  font-size: 11px;
}

.warn {
  color: var(--red);
  font-size: 11px;
}

.btn-row {
  display: flex;
  gap: 8px;
}

.start {
  flex: 1;
  padding: 9px;
  border: 3px solid var(--ink);
  background: var(--green);
  color: #fff;
  font-family: inherit;
  font-size: 14px;
  font-weight: bold;
  box-shadow: 3px 3px 0 #2e6b2e;
}

.start:disabled {
  opacity: 0.45;
}

.skip {
  padding: 9px 12px;
  border: 3px solid var(--ink);
  background: #f0e6d2;
  font-family: inherit;
  font-size: 12px;
}

/* 战斗舞台 */
.stage {
  display: flex;
  align-items: stretch;
  gap: 8px;
}

.side {
  flex: 1;
  min-width: 0;
}

.side-label {
  font-size: 10px;
  color: var(--muted);
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hp-bar {
  height: 12px;
  background: #d8cdb5;
  border: 2px solid var(--ink);
  border-radius: 0;
  overflow: hidden;
}

/* 敌人形象：系别色方块怪 */
.enemy-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.enemy-avatar {
  display: flex;
  justify-content: center;
  margin-bottom: 4px;
}

.enemy-shape {
  width: 52px;
  height: 52px;
  border: 3px solid var(--ink);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: none;
}

.enemy-shape .face {
  font-size: 18px;
  color: rgba(0, 0, 0, 0.55);
  font-weight: bold;
}

.el-火 {
  background: var(--el-fire);
}

.el-水 {
  background: var(--el-water);
}

.el-草 {
  background: var(--el-grass);
}

.el-光 {
  background: var(--el-light);
}

/* 受击抖动 */
.enemy-avatar.hit .enemy-shape {
  animation: hit-shake 0.26s ease-out;
}

.ally.hit {
  animation: hit-shake 0.26s ease-out;
}

@keyframes hit-shake {
  0% { transform: translateX(0); filter: brightness(1); }
  25% { transform: translateX(-5px); filter: brightness(1.8); }
  50% { transform: translateX(4px); }
  75% { transform: translateX(-2px); }
  100% { transform: translateX(0); filter: brightness(1); }
}

.enemy-avatar.dead .enemy-shape,
.ally.down {
  opacity: 0.35;
  filter: grayscale(1);
}

.hp-bar.small {
  height: 8px;
  flex: 1;
}

.hp-fill {
  height: 100%;
  background: var(--green);
  transition: width 0.28s ease-out;
}

.hp-fill.enemy-fill {
  background: var(--red);
}

.hp-fill.dead {
  background: #888;
}

.hp-text {
  font-size: 10px;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
  margin-top: 2px;
}

.vs {
  align-self: center;
  font-size: 12px;
  font-weight: bold;
  color: var(--muted);
}

.ally {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 3px;
}

.ally-name {
  font-size: 10px;
  width: 52px;
  flex-shrink: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ally-hp {
  font-size: 10px;
  color: var(--muted);
  width: 28px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.result {
  padding: 10px;
  border: 3px solid var(--ink);
  font-size: 13px;
  font-weight: bold;
  animation: pop-in 0.28s ease-out;
}

.result.win {
  background: #dff0d8;
  border-color: #4a8a4a;
}

.result.lose {
  background: #f2dede;
  border-color: #b04a47;
}

@keyframes pop-in {
  from {
    transform: scale(0.94);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

@media (min-width: 640px) {
  .areas {
    grid-template-columns: repeat(4, 1fr);
  }
}
</style>
