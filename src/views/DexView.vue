<script setup>
import { computed } from 'vue'
import { PETS } from '../data/pets.js'
import { getDex, toInt } from '../composables/useGame.js'
import PetSprite from '../components/PetSprite.vue'
import ProgressBar from '../components/ProgressBar.vue'

const all = Object.values(PETS)
const owned = computed(() => getDex())
const count = computed(() => owned.value.length)
const percent = computed(() => Math.floor((count.value / all.length) * 100))

// 分页/分组：按系别展示，四系各 5 只
const ELEMENTS = ['火', '水', '草', '光']
const groups = computed(() =>
  ELEMENTS.map((el) => ({
    element: el,
    pets: all.filter((p) => p.element === el),
    ownedCount: all.filter((p) => p.element === el && owned.value.includes(p.id)).length,
  })),
)

function unlocked(id) {
  return owned.value.includes(id)
}
</script>

<template>
  <section class="dex">
    <div class="head">
      <h2>图鉴</h2>
      <span class="count">{{ count }}/{{ all.length }}（{{ percent }}%）</span>
    </div>

    <div class="panel">
      <ProgressBar :value="count" :max="all.length" label="总收集进度" show-text />
    </div>

    <div v-for="g in groups" :key="g.element" class="panel group">
      <div class="group-head">
        <span class="el-name" :class="g.element">{{ g.element }}系</span>
        <span class="el-count">{{ g.ownedCount }}/{{ g.pets.length }}</span>
      </div>

      <div class="grid">
        <div
          v-for="pet in g.pets"
          :key="pet.id"
          class="cell"
          :class="{ locked: !unlocked(pet.id) }"
        >
          <!-- 已获得：真实方块；未获得：剪影 -->
          <div class="sprite-wrap">
            <PetSprite v-if="unlocked(pet.id)" :pet-id="pet.id" :size="44" />
            <div v-else class="silhouette"></div>
          </div>
          <div class="name">{{ unlocked(pet.id) ? pet.name : '???' }}</div>
          <div class="sub">{{ pet.id }}</div>
          <div class="rarity" :class="pet.rarity">{{ unlocked(pet.id) ? pet.rarity : '?' }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.dex {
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
  font-size: 13px;
  font-weight: bold;
  color: #a06000;
}

.group-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 8px;
}

.el-name {
  font-size: 14px;
  font-weight: bold;
}

.el-name.火 {
  color: #d9534f;
}

.el-name.水 {
  color: #4a90d9;
}

.el-name.草 {
  color: #4a9c4a;
}

.el-name.光 {
  color: #c39a10;
}

.el-count {
  font-size: 11px;
  color: var(--muted);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(72px, 1fr));
  gap: 6px;
}

.cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 12px 2px 6px;
  background: #fffdf6;
  border: 2px solid var(--ink);
  position: relative;
}

.cell.locked {
  background: #e9e2d4;
  border-color: #b9ae9a;
}

.cell.locked .rarity {
  background: #e9e2d4;
}

.sprite-wrap {
  display: flex;
  justify-content: center;
  margin-bottom: 2px;
}

/* 剪影：纯黑方块，代表未解锁 */
.silhouette {
  width: 44px;
  height: 44px;
  background: #4a4452;
  border: 3px solid #2b2136;
  opacity: 0.55;
}

.name {
  font-size: 11px;
  font-weight: bold;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.cell.locked .name {
  color: #8b8378;
}

.sub {
  font-size: 9px;
  color: #9a9186;
}

.rarity {
  position: absolute;
  top: 0;
  left: 0;
  font-size: 8px;
  padding: 0 3px;
  border: 1px solid currentColor;
  border-top: none;
  border-left: none;
  line-height: 1.5;
  background: #fffdf6;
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

.cell.locked .rarity {
  color: #a89f92;
}

@media (min-width: 640px) {
  .grid {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}
</style>
