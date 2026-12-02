<script setup>
import { computed } from 'vue'
import { PETS } from '../data/pets.js'

// 宠物形象：当前用纯色方块占位，像素素材后期替换
const props = defineProps({
  petId: { type: String, default: null },
  size: { type: Number, default: 48 },
})

const COLORS = { 火: '#d9534f', 水: '#4a90d9', 草: '#5cb85c', 光: '#f0c040' }

const color = computed(() => {
  const config = props.petId ? PETS[props.petId] : null
  return config ? COLORS[config.element] : '#555'
})
</script>

<template>
  <div class="sprite" :style="{ width: size + 'px', height: size + 'px', background: color }">
    <span class="shine"></span>
  </div>
</template>

<style scoped>
.sprite {
  position: relative;
  border: 3px solid #2b2136;
  image-rendering: pixelated;
  flex-shrink: 0;
}
.shine {
  position: absolute;
  top: 6px;
  left: 6px;
  width: 8px;
  height: 8px;
  background: rgba(255, 255, 255, 0.6);
}
</style>
