<script setup>
import { computed } from 'vue'

// 宠物卡片：T1.4 阶段纯占位展示，后续阶段接收宠物数据
const props = defineProps({
  pet: { type: Object, default: null },
})

const name = computed(() => props.pet?.name ?? '空槽位')
const level = computed(() => props.pet?.level ?? 0)
</script>

<template>
  <div class="pet-card">
    <!-- 纯色方块占位，像素素材后期替换 -->
    <div class="sprite" :style="{ background: pet ? '#7ec8e3' : '#444' }"></div>
    <div class="info">
      <div class="name">{{ name }}</div>
      <div class="level">Lv.{{ level }}</div>
    </div>
  </div>
</template>

<style scoped>
.pet-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: #f3ecdb;
  border: 2px solid #7a6247;
  border-radius: 4px;
}
.sprite { width: 48px; height: 48px; border: 2px solid #4a3a2a; flex-shrink: 0; }
.info { display: flex; flex-direction: column; }
.name { font-weight: bold; }
.level { font-size: 12px; color: #666; }
</style>
