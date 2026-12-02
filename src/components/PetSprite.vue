<script setup>
import { computed } from 'vue'
import { PETS } from '../data/pets.js'
import { PIXEL_ART, ELEMENT_COLORS } from '../data/pixelArt.js'

/**
 * 像素宠物形象
 * 用 CSS box-shadow 在 16×16 网格上逐格绘制，不依赖任何图片素材，
 * 后期若要替换为美术资源，只需改本组件内部实现，外部 props 不变。
 */
const props = defineProps({
  petId: { type: String, default: null },
  size: { type: Number, default: 48 },
  dimmed: { type: Boolean, default: false },
  // 未解锁时显示纯色剪影
  silhouette: { type: Boolean, default: false },
  // 是否播放待机动画
  animated: { type: Boolean, default: true },
})

const config = computed(() => (props.petId ? PETS[props.petId] : null))

// 16×16 网格中每个格子的边长
const cell = computed(() => props.size / 16)

// 当前宠物对应的像素图（没有配置时用兜底方块）
const art = computed(() => PIXEL_ART[props.petId] || PIXEL_ART.__fallback)

// 像素图里的单字母 → 调色板键名
const KEY_MAP = { b: 'base', s: 'shade', l: 'light', e: 'eye', a: 'accent' }

/**
 * 把像素图转成 box-shadow 字符串
 *
 * 原理：根元素本身是 1 格大小且背景透明，每个像素点画成一个同尺寸的
 * box-shadow 方块，通过 x/y 偏移定位到网格坐标。这样只用到一条 CSS 属性，
 * 不需要为 256 个像素建 DOM 节点。
 */
const pixelShadow = computed(() => {
  const c = cell.value
  const palette = props.silhouette
    ? { base: '#3a3442', shade: '#3a3442', light: '#3a3442', eye: '#3a3442', accent: '#3a3442' }
    : art.value.palette

  const shadows = []
  const rows = art.value.pixels
  for (let y = 0; y < rows.length; y += 1) {
    const row = rows[y]
    for (let x = 0; x < row.length; x += 1) {
      const ch = row[x]
      if (ch === '.') continue
      const paletteKey = KEY_MAP[ch]
      const color = paletteKey ? palette[paletteKey] : null
      if (!color) continue
      shadows.push(`${x * c}px ${y * c}px 0 0 ${color}`)
    }
  }
  return shadows.length ? shadows.join(',') : 'none'
})

// 系别主色（用于底板）
const elementColor = computed(() => {
  const cfg = config.value
  return cfg ? ELEMENT_COLORS[cfg.element] : '#555'
})

const boxStyle = computed(() => ({
  width: `${props.size}px`,
  height: `${props.size}px`,
}))

// 像素格子的尺���与起点
const pixelStyle = computed(() => ({
  width: `${cell.value}px`,
  height: `${cell.value}px`,
  boxShadow: pixelShadow.value,
}))
</script>

<template>
  <div
    class="pet-sprite"
    :class="{ dimmed, animated, silhouette }"
    :style="boxStyle"
    :aria-label="config ? config.name : '未解锁宠物'"
    role="img"
  >
    <!-- 系别色底板 -->
    <div class="plate" :style="{ background: elementColor }"></div>
    <!-- 像素画主体 -->
    <div class="pixel-root" :style="pixelStyle"></div>
  </div>
</template>

<style scoped>
.pet-sprite {
  position: relative;
  flex-shrink: 0;
  border: 3px solid var(--ink);
  overflow: hidden;
  image-rendering: pixelated;
  background: #d9cfbb;
}

.pet-sprite.dimmed {
  opacity: 0.45;
  filter: grayscale(1);
}

/* 系别底色底板：底部渐深，模拟地面 */
.plate {
  position: absolute;
  inset: 0;
  opacity: 0.28;
}

/* 像素画根节点：自身 1 格大小，其余格子靠 box-shadow 绘制 */
.pixel-root {
  position: absolute;
  top: 0;
  left: 0;
  margin: 0;
}

/* 待机呼吸动画 */
.pet-sprite.animated .pixel-root {
  animation: pet-breathe 2.4s ease-in-out infinite;
}

.pet-sprite.animated .plate {
  animation: plate-pulse 2.4s ease-in-out infinite;
}

@keyframes pet-breathe {
  0%, 100% {
    transform: translateY(0) scaleY(1);
  }
  50% {
    transform: translateY(-1px) scaleY(0.985);
  }
}

@keyframes plate-pulse {
  0%, 100% {
    opacity: 0.28;
  }
  50% {
    opacity: 0.38;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pet-sprite.animated .pixel-root,
  .pet-sprite.animated .plate {
    animation: none;
  }
}
</style>
