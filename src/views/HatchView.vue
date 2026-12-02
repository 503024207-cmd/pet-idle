<script setup>
import { computed, ref } from 'vue'
import {
  state, buyEgg, hatchStoredEgg, buyAndHatchEgg, buyFood, feedPet, trainPet,
  exchangeFragment, getDex,
} from '../composables/useGame.js'
import { PETS, NORMAL_EGG_POOL } from '../data/pets.js'
import PetSprite from '../components/PetSprite.vue'

const message = ref('')
const selectedPet = ref('')
const hatching = ref(false)

const gold = computed(() => Math.floor(state.resources.gold))
const food = computed(() => Math.floor(state.inventory.food))
const fragments = computed(() => state.settings.fragments)
const buildableN = computed(() => NORMAL_EGG_POOL.filter((id) => getDex().includes(id)))

function show(msg) {
  message.value = msg
  setTimeout(() => { if (message.value === msg) message.value = '' }, 3000)
}

function hatch(type) {
  hatching.value = true
  setTimeout(() => {
    const result = buyAndHatchEgg(type)
    hatching.value = false
    if (!result) return show('金币不足')
    const name = PETS[result.id].name
    show(result.duplicate ? `重复宠物 ${name}，转化为 30 碎片` : `获得宠物：${name}！`)
  }, 500)
}

function hatchStock() {
  const result = hatchStoredEgg()
  if (!result) return show('没有库存蛋')
  show(result.duplicate ? `重复宠物，转化为 30 碎片` : `获得宠物：${PETS[result.id].name}！`)
}

function buyFoodAction() {
  if (buyFood()) show('买了 1 份食物')
  else show('金币不足')
}

function feed() {
  if (!selectedPet.value) return show('请先选择宠物')
  const result = feedPet(selectedPet.value)
  if (!result) return show('食物不足')
  show(`喂食成功${result.levelsGained > 0 ? `，升级 ${result.levelsGained} 级` : ''}`)
}

function train(stat) {
  if (!selectedPet.value) return show('请先选择宠物')
  if (trainPet(selectedPet.value, stat)) show(stat === 'atk' ? '攻击 +1' : '防御 +1')
  else show('金币不足')
}

function exchange(id) {
  if (exchangeFragment(id)) show(`兑换获得 ${PETS[id].name}`)
  else show('碎片不足或未解锁')
}
</script>

<template>
  <section class="hatch">
    <h2>孵化与商店 <small>金币 {{ gold }}</small></h2>
    <div v-if="message" class="msg">{{ message }}</div>

    <div class="panel">
      <h3>孵蛋</h3>
      <div class="actions">
        <button :disabled="gold < 100" @click="hatch('normal')">普通蛋 100 金币</button>
        <button :disabled="gold < 500" @click="hatch('rare')">高级蛋 500 金币</button>
        <button :disabled="state.resources.eggs < 1" @click="hatchStock">孵化库存蛋（{{ Math.floor(state.resources.eggs) }}）</button>
        <button :disabled="gold < 100" @click="buyEgg('normal') && show('买入 1 个普通蛋')">买普通蛋存起来</button>
      </div>
      <div v-if="hatching" class="hatching">🥚 孵化中...</div>
    </div>

    <div class="panel">
      <h3>食物与训练 <small>食物 {{ food }}</small></h3>
      <div class="actions">
        <button :disabled="gold < 20" @click="buyFoodAction">买食物 20 金币</button>
      </div>
      <select v-model="selectedPet">
        <option value="">选择宠物</option>
        <option v-for="pet in state.pets" :key="pet.uid" :value="pet.uid">{{ PETS[pet.id].name }} Lv.{{ pet.level }}</option>
      </select>
      <div class="actions">
        <button :disabled="!selectedPet || food < 1" @click="feed">喂食 +50 经验</button>
        <button :disabled="!selectedPet || gold < 100" @click="train('atk')">训练攻击 +1</button>
        <button :disabled="!selectedPet || gold < 100" @click="train('def')">训练防御 +1</button>
      </div>
    </div>

    <div class="panel">
      <h3>碎片兑换 <small>{{ fragments }}/100 碎片</small></h3>
      <div class="frag-grid">
        <div v-for="id in buildableN" :key="id" class="frag-item">
          <PetSprite :pet-id="id" :size="32" />
          <span>{{ PETS[id].name }}</span>
          <button :disabled="fragments < 100" @click="exchange(id)">兑换</button>
        </div>
        <div v-if="buildableN.length === 0" class="hint">先孵化宠物解锁图鉴后，才能兑换</div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hatch { padding: 12px; }
h2 small { font-size: 12px; color: #888; }
h3 { margin: 0 0 8px; }
.msg { background: #fff3cd; border: 2px solid #d6b656; padding: 6px; margin-bottom: 8px; }
.panel { background: #fff; border: 2px solid #7a6247; padding: 10px; margin-bottom: 10px; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
button { border: 2px solid #7a6247; background: #ffe9a8; padding: 6px 10px; cursor: pointer; }
button:disabled { opacity: 0.45; cursor: not-allowed; }
select { padding: 4px; border: 2px solid #7a6247; margin-bottom: 8px; width: 100%; }
.hatching { text-align: center; padding: 12px; font-size: 18px; animation: pulse 0.6s infinite alternate; }
@keyframes pulse { from { transform: scale(1); } to { transform: scale(1.12); } }
.frag-grid { display: flex; flex-wrap: wrap; gap: 8px; }
.frag-item { display: flex; align-items: center; gap: 6px; border: 1px solid #ccc; padding: 4px; }
.hint { color: #888; font-size: 12px; }
</style>
