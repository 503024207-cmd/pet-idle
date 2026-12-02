<script setup>
// 战斗日志：逐行显示，自动滚动到底部
import { ref, watch, nextTick, onMounted } from 'vue'

const props = defineProps({
  logs: { type: Array, default: () => [] },
})

const boxRef = ref(null)

async function scrollToBottom() {
  await nextTick()
  const el = boxRef.value
  if (el) el.scrollTop = el.scrollHeight
}

watch(() => props.logs.length, scrollToBottom)
onMounted(scrollToBottom)
</script>

<template>
  <div ref="boxRef" class="battle-log">
    <div v-if="logs.length === 0" class="empty">选择区域和队伍后开始探索</div>
    <div v-for="(line, index) in logs" :key="index" class="line">
      <span class="idx">{{ index + 1 }}</span>
      <span class="txt">{{ line }}</span>
    </div>
  </div>
</template>

<style scoped>
.battle-log {
  background: #1e1a24;
  color: #d8f0d8;
  border: 3px solid #4a3a5c;
  padding: 8px;
  height: 240px;
  overflow-y: auto;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.6;
  scroll-behavior: smooth;
}

.line {
  display: flex;
  gap: 6px;
  padding: 2px 0;
  border-bottom: 1px dashed #332a3d;
  animation: line-in 0.2s ease-out;
}

@keyframes line-in {
  from {
    opacity: 0;
    transform: translateX(-6px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.idx {
  flex-shrink: 0;
  width: 18px;
  color: #6a5f78;
  text-align: right;
  user-select: none;
}

.txt {
  flex: 1;
  word-break: break-word;
}

.empty {
  color: #888;
  text-align: center;
  margin-top: 90px;
}
</style>
