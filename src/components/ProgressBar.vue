<script setup>
// 通用进度条：value / max 均为数值，内部计算保留精度，展示可取整
const props = defineProps({
  value: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  label: { type: String, default: '' },
})
</script>

<template>
  <div class="progress-wrap">
    <div v-if="label" class="label">{{ label }}</div>
    <div class="bar">
      <div class="fill" :style="{ width: Math.min(100, Math.max(0, (props.value / Math.max(1, props.max)) * 100)) + '%' }"></div>
    </div>
  </div>
</template>

<style scoped>
.progress-wrap { width: 100%; }
.label { font-size: 12px; margin-bottom: 3px; }
.bar { height: 14px; background: #d8cdb5; border: 2px solid #7a6247; border-radius: 2px; overflow: hidden; }
.fill { height: 100%; background: #5cb85c; transition: width 0.3s; }
</style>
