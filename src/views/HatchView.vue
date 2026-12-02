<script setup>
import { computed, ref, onBeforeUnmount } from 'vue'
import {
  state,
  buyEgg,
  hatchStoredEgg,
  buyAndHatchEgg,
  buyFood,
  feedPet,
  trainPet,
  exchangeFragment,
  getDex,
  expToNext,
  toInt,
} from '../composables/useGame.js'
import { PETS, NORMAL_EGG_POOL } from '../data/pets.js'
import PetSprite from '../components/PetSprite.vue'
import ProgressBar from '../components/ProgressBar.vue'
import FloatingToast from '../components/FloatingToast.vue'

const message = ref('')
const messageType = ref('info')
const selectedUid = ref('')

// 升级/进化飘字
const toast = ref(null)
let toastSeq = 0
function fireToast(text, type) {
  toastSeq += 1
  toast.value = { text, type, seq: toastSeq }
}

// 孵化动画状态
const hatching = ref(false)
const hatchPhase = ref('') // 'shake' | 'crack' | 'reveal'
const hatchResult = ref(null)

let messageTimer = null

const gold = computed(() => toInt(state.resources.gold))
const food = computed(() => toInt(state.inventory.food))
const normalEggs = computed(() => toInt(state.resources.eggs))
const rareEggs = computed(() => toInt(state.settings.rareEggs))
const fragments = computed(() => toInt(state.settings.fragments))

// 可用碎片兑换的 N 级宠物（已解锁的）
const buildableN = computed(() => NORMAL_EGG_POOL.filter((id) => getDex().includes(id)))

// 当前选中的宠物对象
const selectedPet = computed(() => state.pets.find((p) => p.uid === selectedUid.value) || null)
const selectedExpMax = computed(() => (selectedPet.value ? expToNext(selectedPet.value.level) : 1))

function show(msg, type = 'info') {
  message.value = msg
  messageType.value = type
  if (messageTimer) clearTimeout(messageTimer)
  messageTimer = setTimeout(() => {
    message.value = ''
  }, 3200)
}

/**
 * 孵化：先播放蛋裂动画，再真正结算
 * type: 'normal' 100金币 / 'rare' 500金币 / 'stored-normal' / 'stored-rare'
 */
function doHatch(type) {
  if (hatching.value) return

  const cost = type === 'rare' ? 500 : type === 'normal' ? 100 : 0
  if (cost > 0 && state.resources.gold < cost) {
    show('金币不足', 'warn')
    return
  }
  if (type === 'stored-normal' && state.resources.eggs < 1) return show('没有普通蛋库存', 'warn')
  if (type === 'stored-rare' && state.settings.rareEggs < 1) return show('没有高级蛋库存', 'warn')

  hatching.value = true
  hatchResult.value = null
  hatchPhase.value = 'shake'

  // 动画阶段：摇晃 → 裂开 → 揭晓
  setTimeout(() => {
    hatchPhase.value = 'crack'
  }, 600)

  setTimeout(() => {
    let result = null
    if (type === 'normal' || type === 'rare') result = buyAndHatchEgg(type)
    else if (type === 'stored-normal') result = hatchStoredEgg('normal')
    else result = hatchStoredEgg('rare')

    if (!result) {
      hatching.value = false
      hatchPhase.value = ''
      show('孵化失败', 'warn')
      return
    }

    hatchResult.value = result
    hatchPhase.value = 'reveal'
    show(
      result.duplicate
        ? `重复的 ${PETS[result.id].name}，自动转化为 30 碎片`
        : `获得 ${PETS[result.id].name}！`,
      result.duplicate ? 'warn' : 'ok',
    )
  }, 1300)
}

function closeHatch() {
  hatching.value = false
  hatchPhase.value = ''
  hatchResult.value = null
}

function buyFoodAction() {
  if (buyFood()) show('买入 1 份食物（+50 经验）', 'ok')
  else show('金币不足', 'warn')
}

function feed() {
  if (!selectedUid.value) return show('请先选择宠物', 'warn')
  const result = feedPet(selectedUid.value)
  if (!result) return show('食物不足', 'warn')
  const pet = state.pets.find((p) => p.uid === selectedUid.value)
  if (result.evolved && pet) {
    fireToast(`${PETS[pet.id].name} 进化！`, 'evolve')
    show(`${PETS[pet.id].name} 进化完成！`, 'ok')
  } else if (result.levelsGained > 0) {
    fireToast(`升级！Lv.${pet ? pet.level : ''}`, 'level')
    show(`升级 ${result.levelsGained} 级`, 'ok')
  } else {
    show('喂食成功，经验 +50', 'ok')
  }
}

function train(stat) {
  if (!selectedUid.value) return show('请先选择宠物', 'warn')
  if (state.resources.gold < 100) return show('金币不足', 'warn')
  if (trainPet(selectedUid.value, stat)) show(stat === 'atk' ? '攻击 +1' : '防御 +1', 'ok')
  else show('训练失败', 'warn')
}

function exchange(id) {
  if (state.settings.fragments < 100) return show('碎片不足 100', 'warn')
  if (exchangeFragment(id)) show(`兑换获得 ${PETS[id].name}`, 'ok')
  else show('兑换失败', 'warn')
}

onBeforeUnmount(() => {
  if (messageTimer) clearTimeout(messageTimer)
})
</script>

<template>
  <section class="hatch">
    <div class="head">
      <h2>孵化与商店</h2>
      <span class="gold-badge">💰 {{ gold }}</span>
    </div>

    <div v-if="message" class="msg" :class="messageType">{{ message }}</div>

    <!-- 孵蛋 -->
    <div class="panel">
      <h3>孵蛋</h3>
      <div class="egg-row">
        <button class="egg-btn normal" :disabled="gold < 100 || hatching" @click="doHatch('normal')">
          <span class="egg-ico">🥚</span>
          <span class="egg-name">普通蛋</span>
          <span class="egg-cost">100 金币</span>
          <span class="egg-desc">8 只 N 级等概率</span>
        </button>
        <button class="egg-btn rare" :disabled="gold < 500 || hatching" @click="doHatch('rare')">
          <span class="egg-ico">✨</span>
          <span class="egg-name">高级蛋</span>
          <span class="egg-cost">500 金币</span>
          <span class="egg-desc">N级 80% / SSR 20%</span>
        </button>
      </div>

      <div v-if="normalEggs > 0 || rareEggs > 0" class="stock">
        <span class="stock-label">库存：</span>
        <button
          v-if="normalEggs > 0"
          class="stock-btn"
          :disabled="hatching"
          @click="doHatch('stored-normal')"
        >
          孵普通蛋 ×{{ normalEggs }}
        </button>
        <button
          v-if="rareEggs > 0"
          class="stock-btn rare"
          :disabled="hatching"
          @click="doHatch('stored-rare')"
        >
          孵高级蛋 ×{{ rareEggs }}
        </button>
      </div>

      <div class="store-row">
        <button class="mini-btn" :disabled="gold < 100" @click="buyEgg('normal') && show('买入 1 个普通蛋', 'ok')">
          存普通蛋 100
        </button>
        <button class="mini-btn" :disabled="gold < 500" @click="buyEgg('rare') && show('买入 1 个高级蛋', 'ok')">
          存高级蛋 500
        </button>
      </div>
    </div>

    <!-- 孵化动画遮罩 -->
    <div v-if="hatching" class="hatch-overlay" @click.self="hatchPhase === 'reveal' && closeHatch()">
      <div class="hatch-stage" :class="hatchPhase">
        <div v-if="hatchPhase !== 'reveal'" class="egg-anim">
          <div class="egg-shape">
            <span class="crack c1"></span>
            <span class="crack c2"></span>
            <span class="crack c3"></span>
          </div>
        </div>

        <div v-else class="reveal">
          <PetSprite v-if="hatchResult" :pet-id="hatchResult.id" :size="104" />
          <div class="reveal-name">{{ PETS[hatchResult.id].name }}</div>
          <div class="reveal-rarity" :class="PETS[hatchResult.id].rarity">
            {{ PETS[hatchResult.id].rarity }} · {{ PETS[hatchResult.id].element }}系
          </div>
          <div v-if="hatchResult.duplicate" class="reveal-dup">重复宠物 · 转化为 30 碎片</div>
          <button class="reveal-ok" @click="closeHatch">收下</button>
        </div>
      </div>
    </div>

    <!-- 食物与训练 -->
    <div class="panel">
      <h3>食物与训练 <small>食物 {{ food }}</small></h3>

      <button class="mini-btn" :disabled="gold < 20" @click="buyFoodAction">买食物 20 金币（+50 经验）</button>

      <select v-model="selectedUid" class="pet-select">
        <option value="">— 选择宠物 —</option>
        <option v-for="pet in state.pets" :key="pet.uid" :value="pet.uid">
          {{ PETS[pet.id].name }} Lv.{{ pet.level }}（{{ PETS[pet.id].element }}系）
        </option>
      </select>

      <div v-if="selectedPet" class="selected-info">
        <div class="si-line">
          <PetSprite :pet-id="selectedPet.id" :size="36" :animated="false" />
          <span class="si-name">{{ PETS[selectedPet.id].name }} Lv.{{ selectedPet.level }}</span>
        </div>
        <ProgressBar
          :value="toInt(selectedPet.exp)"
          :max="selectedExpMax"
          :label="`经验 ${toInt(selectedPet.exp)} / ${selectedExpMax}`"
        />
      </div>

      <div class="action-row">
        <button class="act-btn feed" :disabled="!selectedPet || food < 1" @click="feed">
          喂食 +50
        </button>
        <button class="act-btn" :disabled="!selectedPet || gold < 100" @click="train('atk')">
          训练攻 +1
        </button>
        <button class="act-btn" :disabled="!selectedPet || gold < 100" @click="train('def')">
          训练防 +1
        </button>
      </div>
      <div v-if="!selectedPet" class="tip">先选择一只宠物才能喂食或训练</div>
    </div>

    <!-- 碎片兑换 -->
    <div class="panel">
      <h3>碎片兑换 <small>{{ fragments }} / 100</small></h3>
      <div v-if="buildableN.length === 0" class="tip">先孵化出 N 级宠物解锁图鉴，才能用碎片兑换</div>
      <div v-else class="frag-grid">
        <div v-for="id in buildableN" :key="id" class="frag-item">
          <PetSprite :pet-id="id" :size="32" :animated="false" />
          <span class="frag-name">{{ PETS[id].name }}</span>
          <button class="mini-btn" :disabled="fragments < 100" @click="exchange(id)">兑换</button>
        </div>
      </div>
    </div>

    <FloatingToast :toast="toast" />
  </section>
</template>

<style scoped>
.hatch {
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

.gold-badge {
  font-size: 13px;
  font-weight: bold;
  color: #a06000;
  font-variant-numeric: tabular-nums;
}

.msg {
  padding: 8px 10px;
  border: 2px solid var(--border);
  background: #fffdf6;
  font-size: 13px;
  animation: slide-in 0.22s ease-out;
}

@keyframes slide-in {
  from {
    transform: translateY(-6px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.msg.ok {
  background: #e8f5e3;
  border-color: #7fb96f;
}

.msg.warn {
  background: #fdecec;
  border-color: #d9534f;
}

h3 {
  margin: 0 0 8px;
  font-size: 15px;
  display: flex;
  align-items: baseline;
  gap: 8px;
}

h3 small {
  font-size: 11px;
  color: var(--muted);
  font-weight: normal;
}

.egg-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.egg-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 10px 6px;
  border: 3px solid var(--ink);
  box-shadow: 3px 3px 0 var(--border);
  background: #fffdf6;
  font-family: inherit;
}

.egg-btn.normal {
  background: #eef4fb;
}

.egg-btn.rare {
  background: #f6ecfa;
  border-color: #7a4a8c;
  box-shadow: 3px 3px 0 #7a4a8c;
}

.egg-btn:disabled {
  opacity: 0.42;
}

.egg-ico {
  font-size: 24px;
  line-height: 1;
}

.egg-name {
  font-size: 14px;
  font-weight: bold;
}

.egg-cost {
  font-size: 12px;
  color: #a06000;
}

.egg-desc {
  font-size: 10px;
  color: var(--muted);
  text-align: center;
}

.stock {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.stock-label {
  font-size: 11px;
  color: var(--muted);
}

.stock-btn {
  padding: 5px 8px;
  border: 2px solid var(--ink);
  background: #ffe9a8;
  font-size: 12px;
  font-family: inherit;
}

.stock-btn.rare {
  background: #f0dcf7;
  border-color: #7a4a8c;
}

.store-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.mini-btn {
  padding: 5px 9px;
  border: 2px solid var(--ink);
  background: #f0e6d2;
  font-size: 12px;
  font-family: inherit;
}

.mini-btn:disabled {
  opacity: 0.38;
}

/* 孵化遮罩 */
.hatch-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(12, 8, 18, 0.93);
  backdrop-filter: blur(3px);
  padding: 20px;
  animation: overlay-in 0.18s ease-out;
}

@keyframes overlay-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

.hatch-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.egg-shape {
  position: relative;
  width: 88px;
  height: 112px;
  background: #fff8e7;
  border: 4px solid var(--ink);
  border-radius: 50% 50% 46% 46% / 60% 60% 40% 40%;
  animation: egg-wobble 0.45s ease-in-out infinite;
}

@keyframes egg-wobble {
  0%, 100% { transform: rotate(-7deg); }
  50% { transform: rotate(7deg); }
}

/* 裂开阶段：停止摇晃并放大裂纹 */
.crack.c1,
.crack.c2,
.crack.c3 {
  position: absolute;
  background: var(--ink);
  opacity: 0;
}

.crack {
  transition: opacity 0.2s;
}

.hatch-stage.crack .egg-shape {
  animation: egg-wobble-fast 0.16s linear infinite;
}

@keyframes egg-wobble-fast {
  0%, 100% { transform: rotate(-11deg) scale(1.04); }
  50% { transform: rotate(11deg) scale(1.04); }
}

.hatch-stage.crack .c1 {
  opacity: 1;
  width: 3px;
  height: 26px;
  top: 34px;
  left: 34px;
  transform: rotate(24deg);
}

.hatch-stage.crack .c2 {
  opacity: 1;
  width: 3px;
  height: 20px;
  top: 46px;
  left: 48px;
  transform: rotate(-32deg);
}

.hatch-stage.crack .c3 {
  opacity: 1;
  width: 3px;
  height: 14px;
  top: 28px;
  left: 48px;
  transform: rotate(8deg);
}

.reveal {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 24px;
  background: var(--panel);
  border: 4px solid var(--ink);
  box-shadow: 6px 6px 0 var(--accent);
  animation: pop-in 0.34s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes pop-in {
  from {
    transform: scale(0.5) rotate(-8deg);
    opacity: 0;
  }
  to {
    transform: scale(1) rotate(0);
    opacity: 1;
  }
}

.reveal-name {
  font-size: 20px;
  font-weight: bold;
}

.reveal-rarity {
  font-size: 12px;
  padding: 1px 8px;
  border: 2px solid currentColor;
}

.reveal-rarity.N {
  color: #6b6273;
}

.reveal-rarity.R {
  color: #b7761d;
}

.reveal-rarity.SSR {
  color: #c026a8;
}

.reveal-dup {
  font-size: 11px;
  color: #a06000;
}

.reveal-ok {
  margin-top: 4px;
  padding: 6px 22px;
  border: 3px solid var(--ink);
  background: var(--accent);
  font-family: inherit;
  font-weight: bold;
}

.pet-select {
  width: 100%;
  margin-top: 8px;
  padding: 6px;
  border: 2px solid var(--ink);
  background: #fffdf6;
  font-family: inherit;
  font-size: 13px;
}

.selected-info {
  margin-top: 8px;
  padding: 8px;
  background: #f7f1e2;
  border: 2px solid #d9cbb0;
}

.si-line {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.si-name {
  font-size: 13px;
  font-weight: bold;
}

.action-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  margin-top: 8px;
}

.act-btn {
  padding: 7px 4px;
  border: 2px solid var(--ink);
  background: #f0e6d2;
  font-size: 12px;
  font-family: inherit;
}

.act-btn.feed {
  background: #dfeecd;
}

.act-btn:disabled {
  opacity: 0.38;
}

.tip {
  margin-top: 8px;
  font-size: 11px;
  color: var(--muted);
}

.frag-grid {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.frag-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px;
  border: 2px solid #d9cbb0;
  background: #fffdf6;
}

.frag-name {
  flex: 1;
  font-size: 13px;
}
</style>
