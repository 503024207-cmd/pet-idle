<script setup>
// 战斗日志组件：展示回合制战斗过程
defineProps({
  logs: { type: Array, default: () => [] },
})
</script>

<template>
  <div class="battle-log">
    <div v-for="(line, index) in logs" :key="index" class="line">{{ line }}</div>
    <div v-if="logs.length === 0" class="empty">选择区域和队伍后开始探索</div>
  </div>
</template>

<style scoped>
.battle-log {
  background: #1e1a24;
  color: #d8f0d8;
  border: 3px solid #4a3a5c;
  padding: 8px;
  height: 220px;
  overflow-y: auto;
  font-family: monospace;
  font-size: 13px;
  line-height: 1.6;
}
.line { border-bottom: 1px dashed #3a3044; padding: 1px 0; }
.empty { color: #888; text-align: center; margin-top: 80px; }
</style>
