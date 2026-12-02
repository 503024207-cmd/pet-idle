<script setup>
/**
 * 升级/进化飘字反馈
 * 用法：给 toast 传 { text, type }，组件会在 1.6 秒后自动消失
 * type: 'level' 升级 | 'evolve' 进化 | 'reward' 收益
 */
import { ref, watch, onBeforeUnmount } from 'vue'

const props = defineProps({
  toast: { type: Object, default: null },
})

const visible = ref(false)
let timer = null

watch(
  () => props.toast,
  (val) => {
    if (!val) return
    visible.value = false
    if (timer) clearTimeout(timer)
    // 下一帧再显示，保证同一内容连续触发时动画会重播
    requestAnimationFrame(() => {
      visible.value = true
    })
    timer = setTimeout(() => {
      visible.value = false
    }, 1600)
  },
  { deep: true },
)

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>

<template>
  <div v-if="visible && toast" class="toast" :class="toast.type || 'reward'">
    <span class="toast-text">{{ toast.text }}</span>
  </div>
</template>

<style scoped>
.toast {
  position: fixed;
  top: 30%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 200;
  padding: 10px 20px;
  border: 3px solid var(--ink);
  background: var(--panel);
  box-shadow: 5px 5px 0 var(--border);
  font-size: 16px;
  font-weight: bold;
  white-space: nowrap;
  pointer-events: none;
  animation: toast-pop 1.6s ease-out forwards;
}

.toast.level {
  background: #e8f5e3;
  box-shadow: 5px 5px 0 #7fb96f;
}

.toast.evolve {
  background: #fff3a8;
  box-shadow: 5px 5px 0 var(--accent-dark);
  font-size: 18px;
}

.toast.reward {
  background: #fffaf0;
}

@keyframes toast-pop {
  0% {
    opacity: 0;
    transform: translate(-50%, -30%) scale(0.7);
  }
  15% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.08);
  }
  25% {
    transform: translate(-50%, -50%) scale(1);
  }
  75% {
    opacity: 1;
    transform: translate(-50%, -60%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -90%) scale(0.95);
  }
}
</style>
