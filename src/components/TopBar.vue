<script setup>
import { computed } from 'vue'
import { state, toInt } from '../composables/useGame.js'
import { getBaseRate } from '../composables/useIdle.js'

// 只读取全局状态，不存副本；显示一律取整
const gold = computed(() => toInt(state.resources.gold))
const exp = computed(() => toInt(state.resources.exp))
const eggs = computed(() => toInt(state.resources.eggs))
const food = computed(() => toInt(state.inventory.food))
const rate = computed(() => toInt(getBaseRate()))
</script>

<template>
  <header class="top-bar">
    <div class="brand">
      <span class="logo">pet-idle</span>
      <span class="sub">放置宠物</span>
    </div>
    <div class="resources">
      <span class="res gold">
        <span class="ico">💰</span>{{ gold }}
      </span>
      <span class="res exp">
        <span class="ico">✨</span>{{ exp }}
      </span>
      <span class="res egg">
        <span class="ico">🥚</span>{{ eggs }}
      </span>
      <span class="res food">
        <span class="ico">🍖</span>{{ food }}
      </span>
    </div>
    <div class="rate">+{{ rate }} 金币/分钟</div>
  </header>
</template>

<style scoped>
.top-bar {
  position: sticky;
  top: 0;
  z-index: 20;
  padding: 8px 10px 6px;
  background: #2b2136;
  color: #fff;
  border-bottom: 3px solid var(--accent);
}

.brand {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 6px;
}

.logo {
  font-size: 16px;
  font-weight: bold;
  letter-spacing: 1px;
  color: var(--accent);
}

.sub {
  font-size: 11px;
  opacity: 0.65;
}

.resources {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
}

.res {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 4px 6px;
  background: rgba(255, 255, 255, 0.09);
  border: 2px solid #4a3a5c;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  overflow: hidden;
}

.ico {
  font-size: 12px;
  line-height: 1;
}

.res.gold {
  color: var(--accent);
}

.res.exp {
  color: #9ad8ff;
}

.res.egg {
  color: #ffe9a8;
}

.res.food {
  color: #b6e6a0;
}

.rate {
  margin-top: 5px;
  font-size: 11px;
  color: #cbbcd8;
  text-align: right;
}

@media (min-width: 640px) {
  .top-bar {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 12px;
    padding: 10px 16px;
  }
  .brand {
    margin-bottom: 0;
  }
  .resources {
    max-width: 460px;
    justify-self: end;
  }
  .rate {
    margin-top: 0;
  }
}
</style>
