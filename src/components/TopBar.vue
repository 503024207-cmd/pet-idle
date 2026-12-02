<script setup>
import { computed } from 'vue'
import { state } from '../composables/useGame'

// 所有显示数值必须取整，内部计算保留精度
const gold = computed(() => Math.floor(state.resources.gold))
const exp = computed(() => Math.floor(state.resources.exp))
const eggs = computed(() => Math.floor(state.resources.eggs))
const food = computed(() => Math.floor(state.inventory.food))
</script>

<template>
  <header class="top-bar">
    <div class="brand">pet-idle <span class="sub">放置宠物</span></div>
    <div class="resources">
      <span class="res gold">金币 {{ gold }}</span>
      <span class="res">经验 {{ exp }}</span>
      <span class="res">蛋 {{ eggs }}</span>
      <span class="res">食物 {{ food }}</span>
    </div>
  </header>
</template>

<style scoped>
.top-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  background: #2b2136;
  color: #fff;
  border-bottom: 3px solid #4a3a5c;
}
.brand { font-weight: bold; font-size: 18px; }
.sub { font-size: 12px; opacity: 0.7; }
.resources { display: flex; flex-wrap: wrap; gap: 10px; font-size: 14px; }
.res { background: rgba(255,255,255,0.1); padding: 3px 8px; border-radius: 4px; }
.res.gold { color: #ffd76a; }
</style>
