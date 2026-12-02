<script setup>
import { computed, ref } from 'vue'
import { state, expToNext, getPetAtk, getPetDef, setTeam, getTeam } from '../composables/useGame.js'
import { PETS } from '../data/pets.js'
import PetSprite from '../components/PetSprite.vue'
import ProgressBar from '../components/ProgressBar.vue'

const selected = ref([])
const detailUid = ref(null)

const selectedIds = computed(() => state.settings.team || [])
const detail = computed(() => state.pets.find((p) => p.uid === detailUid.value) || null)

function config(pet) {
  return PETS[pet.id]
}
function toggleTeam(uid) {
  const list = [...selectedIds.value]
  const idx = list.indexOf(uid)
  if (idx >= 0) list.splice(idx, 1)
  else if (list.length < 3) list.push(uid)
  setTeam(list)
}
function expInfo(pet) {
  return { current: Math.floor(pet.exp), max: expToNext(pet.level) }
}
function evolveText(pet) {
  const c = config(pet)
  return c.evolveTo ? `${c.name} Lv${c.evolveLevel} → ${PETS[c.evolveTo].name}` : '已进化至最终形态'
}
function isInTeam(uid) {
  return selectedIds.value.includes(uid)
}
function currentTeamCount() {
  return getTeam().length
}
</script>

<template>
  <section class="team">
    <h2>队伍 <small>编队 {{ currentTeamCount() }}/3</small></h2>
    <div v-if="state.pets.length === 0" class="empty">还没有宠物，去孵化吧！</div>
    <div class="list">
      <div v-for="pet in state.pets" :key="pet.uid" class="row" @click="detailUid = pet.uid">
        <PetSprite :pet-id="pet.id" :size="40" />
        <div class="meta">
          <div class="name">{{ config(pet).name }} <span class="rarity">{{ config(pet).rarity }}</span></div>
          <div class="sub">Lv.{{ pet.level }} · {{ config(pet).element }}系</div>
        </div>
        <button class="team-btn" :class="{ active: isInTeam(pet.uid) }" @click.stop="toggleTeam(pet.uid)">
          {{ isInTeam(pet.uid) ? '出战' : '编入' }}
        </button>
      </div>
    </div>

    <div v-if="detail" class="detail">
      <h3>{{ config(detail).name }} 详情</h3>
      <p>系别：{{ config(detail).element }} ｜ 稀有度：{{ config(detail).rarity }}</p>
      <p>攻击：{{ getPetAtk(detail) }} ｜ 防御：{{ getPetDef(detail) }} ｜ 等级：{{ detail.level }}</p>
      <ProgressBar :value="expInfo(detail).current" :max="expInfo(detail).max" :label="`经验 ${expInfo(detail).current}/${expInfo(detail).max}`" />
      <p class="evolve">进化条件：{{ evolveText(detail) }}</p>
    </div>
  </section>
</template>

<style scoped>
.team { padding: 12px; }
h2 small { font-size: 12px; color: #888; font-weight: normal; }
.empty { padding: 30px; text-align: center; color: #888; }
.list { display: flex; flex-direction: column; gap: 8px; }
.row { display: flex; align-items: center; gap: 10px; padding: 8px; background: #f3ecdb; border: 2px solid #7a6247; cursor: pointer; }
.name { font-weight: bold; }
.rarity { font-size: 10px; color: #a06000; border: 1px solid #a06000; padding: 0 3px; }
.sub { font-size: 12px; color: #666; }
.meta { flex: 1; }
.team-btn { border: 2px solid #7a6247; background: #fff; padding: 4px 10px; cursor: pointer; }
.team-btn.active { background: #5cb85c; color: #fff; }
.detail { margin-top: 16px; padding: 12px; background: #fff; border: 2px solid #7a6247; }
.evolve { font-size: 12px; color: #666; margin-top: 8px; }
</style>
