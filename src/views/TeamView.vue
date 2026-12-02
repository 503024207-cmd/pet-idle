<script setup>
import { computed, ref } from 'vue'
import {
  state,
  expToNext,
  getPetAtk,
  getPetDef,
  setTeam,
  getTeam,
  toInt,
} from '../composables/useGame.js'
import { PETS } from '../data/pets.js'
import PetSprite from '../components/PetSprite.vue'
import ProgressBar from '../components/ProgressBar.vue'

// 当前查看详情的宠物 uid
const detailUid = ref(null)

const team = computed(() => getTeam())
const teamUids = computed(() => team.value.map((p) => p.uid))

// 默认选中第一只，方便新手直接看到详情
const detail = computed(() => {
  if (detailUid.value) {
    const found = state.pets.find((p) => p.uid === detailUid.value)
    if (found) return found
  }
  return state.pets[0] || null
})

function config(pet) {
  return pet ? PETS[pet.id] : null
}

function isInTeam(uid) {
  return teamUids.value.includes(uid)
}

// 编入/移出队伍：最多 3 只
function toggleTeam(uid) {
  const list = [...teamUids.value]
  const idx = list.indexOf(uid)
  if (idx >= 0) {
    list.splice(idx, 1)
  } else {
    if (list.length >= 3) return
    list.push(uid)
  }
  setTeam(list)
}

function selectPet(uid) {
  detailUid.value = uid
}

// 详情用到的派生数据
const detailConfig = computed(() => config(detail.value))
const detailExpMax = computed(() => (detail.value ? expToNext(detail.value.level) : 1))
const detailAtk = computed(() => (detail.value ? getPetAtk(detail.value) : 0))
const detailDef = computed(() => (detail.value ? getPetDef(detail.value) : 0))

// 进化条件文案
const evolveText = computed(() => {
  const c = detailConfig.value
  if (!c) return ''
  if (!c.evolveTo) return '已是最终形态，不再进化'
  const next = PETS[c.evolveTo]
  return `Lv.${c.evolveLevel} 进化 → ${next.name}`
})

// 是否已满足进化等级
const canEvolve = computed(() => {
  const c = detailConfig.value
  if (!c || !c.evolveTo) return false
  return detail.value.level >= c.evolveLevel
})

// 距离进化还差几级
const levelsToEvolve = computed(() => {
  const c = detailConfig.value
  if (!c || !c.evolveTo) return 0
  return Math.max(0, c.evolveLevel - detail.value.level)
})
</script>

<template>
  <section class="team">
    <div class="head">
      <h2>队伍</h2>
      <span class="count">编队 {{ teamUids.length }}/3</span>
    </div>

    <div v-if="state.pets.length === 0" class="panel empty">
      <p>还没有宠物</p>
      <p class="sub">去「孵化与商店」买蛋，孵出你的第一只伙伴吧！</p>
    </div>

    <!-- 宠物列表 -->
    <div v-else class="list">
      <div
        v-for="pet in state.pets"
        :key="pet.uid"
        class="row"
        :class="{ active: detail && detail.uid === pet.uid }"
        @click="selectPet(pet.uid)"
      >
        <PetSprite :pet-id="pet.id" :size="48" :animated="false" />
        <div class="meta">
          <div class="name-line">
            <span class="name">{{ PETS[pet.id].name }}</span>
            <span class="rarity" :class="PETS[pet.id].rarity">{{ PETS[pet.id].rarity }}</span>
          </div>
          <div class="sub">{{ PETS[pet.id].element }}系 · Lv.{{ pet.level }}</div>
          <div class="mini-stats">攻 {{ getPetAtk(pet) }} ｜ 防 {{ getPetDef(pet) }}</div>
        </div>
        <button
          class="team-btn"
          :class="{ on: isInTeam(pet.uid), off: !isInTeam(pet.uid) }"
          :disabled="!isInTeam(pet.uid) && teamUids.length >= 3"
          @click.stop="toggleTeam(pet.uid)"
        >
          {{ isInTeam(pet.uid) ? '出战中' : '编入' }}
        </button>
      </div>
    </div>

    <!-- 详情面板 -->
    <div v-if="detail" class="panel detail">
      <div class="detail-head">
        <PetSprite :pet-id="detail.id" :size="64" />
        <div class="dh-meta">
          <div class="dh-name">
            {{ detailConfig.name }}
            <span class="rarity" :class="detailConfig.rarity">{{ detailConfig.rarity }}</span>
          </div>
          <div class="dh-sub">{{ detailConfig.element }}系 · Lv.{{ detail.level }}</div>
          <div class="dh-sub">编号 {{ detailConfig.id }} · 来源 {{ detailConfig.source }}</div>
        </div>
      </div>

      <div class="stat-grid">
        <div class="stat">
          <div class="k">攻击</div>
          <div class="v">{{ detail.atkBonus > 0 ? `${detailConfig.atk} + ${detail.atkBonus}` : detailAtk }}</div>
        </div>
        <div class="stat">
          <div class="k">防御</div>
          <div class="v">{{ detail.defBonus > 0 ? `${detailConfig.def} + ${detail.defBonus}` : detailDef }}</div>
        </div>
        <div class="stat">
          <div class="k">等级</div>
          <div class="v">Lv.{{ detail.level }}</div>
        </div>
      </div>

      <ProgressBar
        class="exp-bar"
        :value="toInt(detail.exp)"
        :max="detailExpMax"
        :label="`经验 ${toInt(detail.exp)} / ${detailExpMax}`"
      />

      <div class="evolve-box" :class="{ ready: canEvolve }">
        <div class="evo-title">进化条件</div>
        <div class="evo-text">{{ evolveText }}</div>
        <div v-if="detailConfig.evolveTo && !canEvolve" class="evo-hint">
          还差 {{ levelsToEvolve }} 级，继续喂食或战斗获取经验
        </div>
        <div v-else-if="canEvolve" class="evo-hint ready-text">已达到进化等级，下次获得经验时自动进化</div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.team {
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

.count {
  font-size: 12px;
  color: var(--muted);
}

.empty {
  text-align: center;
  padding: 24px 12px;
}

.empty p {
  margin: 4px 0;
}

.empty .sub {
  font-size: 12px;
  color: var(--muted);
}

.list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  background: #fffdf6;
  border: 3px solid var(--ink);
  box-shadow: 3px 3px 0 var(--border);
  cursor: pointer;
}

.row.active {
  background: #fff3cd;
  box-shadow: 3px 3px 0 #b59c46;
}

.meta {
  flex: 1;
  min-width: 0;
}

.name-line {
  display: flex;
  align-items: center;
  gap: 6px;
}

.name {
  font-weight: bold;
  font-size: 14px;
}

.rarity {
  font-size: 10px;
  padding: 0 4px;
  border: 1px solid currentColor;
  line-height: 1.4;
  flex-shrink: 0;
}

.rarity.N {
  color: #6b6273;
}

.rarity.R {
  color: #b7761d;
}

.rarity.SSR {
  color: #c026a8;
}

.sub {
  font-size: 11px;
  color: var(--muted);
}

.mini-stats {
  font-size: 11px;
  color: var(--ink);
}

.team-btn {
  flex-shrink: 0;
  padding: 6px 10px;
  border: 2px solid var(--ink);
  font-size: 12px;
  font-family: inherit;
}

.team-btn.on {
  background: var(--green);
  color: #fff;
}

.team-btn.off {
  background: #f0e6d2;
  color: var(--ink);
}

.team-btn:disabled {
  opacity: 0.4;
}

.detail {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-head {
  display: flex;
  gap: 10px;
  align-items: center;
}

.dh-name {
  font-size: 16px;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 6px;
}

.dh-sub {
  font-size: 11px;
  color: var(--muted);
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.stat {
  padding: 6px;
  background: #f7f1e2;
  border: 2px solid #d9cbb0;
  text-align: center;
}

.stat .k {
  font-size: 11px;
  color: var(--muted);
}

.stat .v {
  font-size: 15px;
  font-weight: bold;
  font-variant-numeric: tabular-nums;
}

.evolve-box {
  padding: 8px;
  background: #eef3ec;
  border: 2px dashed #9bb89a;
}

.evolve-box.ready {
  background: #fff6d9;
  border-color: #d6b656;
}

.evo-title {
  font-size: 11px;
  color: var(--muted);
}

.evo-text {
  font-size: 13px;
  font-weight: bold;
}

.evo-hint {
  font-size: 11px;
  color: var(--muted);
  margin-top: 3px;
}

.evo-hint.ready-text {
  color: #a06000;
}
</style>
