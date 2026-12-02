<script setup>
import { ref, computed } from 'vue'
import TopBar from './components/TopBar.vue'
import CampView from './views/CampView.vue'
import TeamView from './views/TeamView.vue'
import HatchView from './views/HatchView.vue'
import ExploreView from './views/ExploreView.vue'
import DexView from './views/DexView.vue'

// 五个界面用简单的标签切换实现，不引入路由库
const tabs = [
  { key: 'camp', label: '营地', icon: '⛺', component: CampView },
  { key: 'team', label: '队伍', icon: '🐾', component: TeamView },
  { key: 'hatch', label: '孵化与商店', icon: '🥚', component: HatchView },
  { key: 'explore', label: '探索', icon: '⚔️', component: ExploreView },
  { key: 'dex', label: '图鉴', icon: '📖', component: DexView },
]

const current = ref('camp')
const currentComponent = computed(() => tabs.find((t) => t.key === current.value)?.component)
</script>

<template>
  <div class="app">
    <TopBar />
    <nav class="tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="tab"
        :class="{ active: current === tab.key }"
        @click="current = tab.key"
      >
        <span class="icon">{{ tab.icon }}</span>
        <span class="label">{{ tab.label }}</span>
      </button>
    </nav>
    <main class="content">
      <component :is="currentComponent" />
    </main>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.tabs {
  display: flex;
  background: #3b2f48;
  border-bottom: 3px solid var(--ink);
  position: sticky;
  top: 0;
  z-index: 10;
}

.tab {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 8px 2px;
  border: none;
  border-right: 2px solid #2b2136;
  background: transparent;
  color: #cbbcd8;
  cursor: pointer;
  font-family: inherit;
  font-size: 12px;
  line-height: 1.2;
}

.tab:last-child {
  border-right: none;
}

.tab .icon {
  font-size: 16px;
  line-height: 1;
}

.tab .label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.tab.active {
  background: var(--accent);
  color: var(--ink);
  font-weight: bold;
}

.content {
  flex: 1;
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  padding: 12px;
}

/* 桌面端：标签更大更舒展 */
@media (min-width: 640px) {
  .tab {
    flex-direction: row;
    gap: 6px;
    padding: 12px 8px;
    font-size: 14px;
  }
  .tab .icon {
    font-size: 18px;
  }
  .content {
    padding: 16px;
  }
}
</style>
