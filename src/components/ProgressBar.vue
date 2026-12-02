<script setup>
import { computed } from 'vue'

// 通用进度条：value / max 为数值，内部保留精度，展示可取整
const props = defineProps({
  value: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  label: { type: String, default: '' },
  color: { type: String, default: '#5cb85c' },
  showText: { type: Boolean, default: false },
})

// 百分比：0~100，防止 max 为 0 或数值越界
const percent = computed(() => {
  const max = props.max > 0 ? props.max : 1
  const ratio = props.value / max
  if (!Number.isFinite(ratio)) return 0
  return Math.min(100, Math.max(0, ratio * 100))
})

const percentText = computed(() => {
  const max = props.max > 0 ? props.max : 1
  return `${Math.min(100, Math.floor(percent.value))}%（${Math.floor(props.value)}/${Math.floor(max)}）`
})
</script>

<template>
  <div class="progress-wrap">
    <div v-if="label" class="label">{{ label }}</div>
    <div class="bar">
      <div class="fill" :style="{ width: percent + '%', background: color }"></div>
    </div>
    <div v-if="showText" class="text">{{ percentText }}</div>
  </div>
</template>

<style scoped>
.progress-wrap {
  width: 100%;
}

.label {
  font-size: 12px;
  margin-bottom: 4px;
  color: var(--muted);
}

.bar {
  height: 16px;
  background: #d8cdb5;
  border: 2px solid var(--ink);
  box-shadow: 2px 2px 0 var(--border);
  overflow: hidden;
}

.fill {
  height: 100%;
  transition: width 0.28s linear;
}

.text {
  margin-top: 4px;
  font-size: 11px;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}
</style>
