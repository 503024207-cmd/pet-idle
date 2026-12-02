<script setup>
import { computed } from 'vue'
import { PETS } from '../data/pets.js'
import { expToNext, getPetAtk, getPetDef } from '../composables/useGame.js'
import PetSprite from './PetSprite.vue'
import ProgressBar from './ProgressBar.vue'

// 宠物卡片：pet 为空时渲染空槽位
const props = defineProps({
  pet: { type: Object, default: null },
  emptyText: { type: String, default: '空槽位' },
  // 刚升级/进化的高亮反馈
  highlight: { type: Boolean, default: false },
})

const config = computed(() => (props.pet ? PETS[props.pet.id] : null))
const expMax = computed(() => (props.pet ? expToNext(props.pet.level) : 1))
const atk = computed(() => (props.pet ? getPetAtk(props.pet) : 0))
const def = computed(() => (props.pet ? getPetDef(props.pet) : 0))
</script>

<template>
  <div class="pet-card" :class="{ empty: !pet, highlight }">
    <PetSprite :pet-id="pet?.id" :size="56" :animated="!!pet" />

    <div class="info">
      <div class="head">
        <span class="name">{{ config ? config.name : emptyText }}</span>
        <span v-if="config" class="rarity" :class="config.rarity">{{ config.rarity }}</span>
      </div>

      <template v-if="config">
        <div class="sub">{{ config.element }}系 · Lv.{{ pet.level }}</div>
        <div class="stats">攻 {{ atk }} ｜ 防 {{ def }}</div>
        <ProgressBar :value="pet.exp" :max="expMax" />
      </template>
      <div v-else class="sub">去孵化或编队</div>
    </div>
  </div>
</template>

<style scoped>
.pet-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  background: #fffdf6;
  border: 3px solid var(--ink);
  box-shadow: 3px 3px 0 var(--border);
}

.pet-card.empty {
  background: repeating-linear-gradient(45deg, #ece3d0, #ece3d0 6px, #e3d9c3 6px, #e3d9c3 12px);
  border-style: dashed;
  box-shadow: none;
}

/* 升级/进化高亮 */
.pet-card.highlight {
  animation: card-flash 0.9s ease-out;
}

@keyframes card-flash {
  0% {
    background: #fff3a8;
    box-shadow: 0 0 0 4px var(--accent), 3px 3px 0 var(--border);
    transform: scale(1.03);
  }
  100% {
    background: #fffdf6;
    box-shadow: 3px 3px 0 var(--border);
    transform: scale(1);
  }
}

.info {
  flex: 1;
  min-width: 0;
}

.head {
  display: flex;
  align-items: center;
  gap: 6px;
}

.name {
  font-weight: bold;
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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

.stats {
  font-size: 11px;
  color: var(--ink);
  margin-bottom: 3px;
}
</style>
