<script setup>
import { computed } from 'vue'
import { PETS } from '../data/pets.js'
import { getDex } from '../composables/useGame.js'
import PetSprite from '../components/PetSprite.vue'
import ProgressBar from '../components/ProgressBar.vue'

const all = Object.values(PETS)
const owned = computed(() => getDex())
const count = computed(() => owned.value.length)
const percent = computed(() => Math.floor((count.value / all.length) * 100))

function unlocked(id) {
  return owned.value.includes(id)
}
</script>

<template>
  <section class="dex">
    <h2>图鉴 <small>收集度 {{ count }}/{{ all.length }}（{{ percent }}%）</small></h2>
    <ProgressBar :value="count" :max="all.length" label="收集进度" />
    <div class="grid">
      <div v-for="pet in all" :key="pet.id" class="cell" :class="{ locked: !unlocked(pet.id) }">
        <div class="sprite-wrap">
          <PetSprite v-if="unlocked(pet.id)" :pet-id="pet.id" :size="40" />
          <div v-else class="silhouette"></div>
        </div>
        <div class="name">{{ unlocked(pet.id) ? pet.name : '???' }}</div>
        <div class="sub">{{ pet.id }} · {{ unlocked(pet.id) ? pet.element : '?' }}系</div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.dex { padding: 12px; }
h2 small { font-size: 12px; color: #888; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 8px; margin-top: 12px; }
.cell { background: #fff; border: 2px solid #7a6247; padding: 6px; text-align: center; }
.cell.locked { background: #ddd; opacity: 0.75; }
.sprite-wrap { display: flex; justify-content: center; margin-bottom: 4px; }
.silhouette { width: 40px; height: 40px; background: #555; border: 3px solid #2b2136; }
.name { font-size: 12px; font-weight: bold; }
.sub { font-size: 10px; color: #888; }
</style>
