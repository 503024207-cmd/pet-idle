<script setup>
import { ref } from 'vue'
import TopBar from './components/TopBar.vue'
import CampView from './views/CampView.vue'
import TeamView from './views/TeamView.vue'
import HatchView from './views/HatchView.vue'
import ExploreView from './views/ExploreView.vue'
import DexView from './views/DexView.vue'

// 五个界面通过简单的标签切换（不引入路由库）
const tabs = [
  { key: 'camp', label: '营地', component: CampView },
  { key: 'team', label: '队伍', component: TeamView },
  { key: 'hatch', label: '孵化与商店', component: HatchView },
  { key: 'explore', label: '探索', component: ExploreView },
  { key: 'dex', label: '图鉴', component: DexView },
]
const current = ref('camp')
</script>

<template>
  <div class="app">
    <TopBar />
    <nav class="tabs">
      <button v-for="tab in tabs" :key="tab.key" :class="{ active: current === tab.key }" @click="current = tab.key">
        {{ tab.label }}
      </button>
    </nav>
    <main>
      <component :is="tabs.find(t => t.key === current).component" />
    </main>
  </div>
</template>

<style scoped>
.app { min-height: 100vh; }
.tabs { display: flex; flex-wrap: wrap; }
.tabs button { flex: 1; min-width: 80px; padding: 10px 4px; border: none; border-bottom: 3px solid #4a3a5c; background: #3b2f48; color: #ddd; cursor: pointer; font-size: 14px; }
.tabs button.active { background: #ffd76a; color: #2b2136; border-bottom-color: #ffd76a; font-weight: bold; }
main { padding: 8px; }
</style>
