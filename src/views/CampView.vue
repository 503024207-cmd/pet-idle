<script setup>
import { computed } from 'vue'
import { state } from '../composables/useGame'
import { getBaseRate, offlineReward } from '../composables/useIdle'
import PetCard from '../components/PetCard.vue'
import ProgressBar from '../components/ProgressBar.vue'

// 组件直接读取 useGame 的状态，不存副本；显示数值取整
const gold = computed(() => Math.floor(state.resources.gold))
const rate = computed(() => getBaseRate())
// 放置收益进度条：以 1 分钟产出为满格，展示当前秒内累积进度
const progress = computed(() => (state.resources.gold % 1) * 100)
const hasOffline = computed(() => offlineReward.gold >= 1)
const offlineGold = computed(() => Math.floor(offlineReward.gold))
const offlineMinutes = computed(() => Math.floor(offlineReward.minutes))
</script>

<template>
  <section class="camp">
    <h2>营地</h2>
    <div class="rate">每分钟产出：{{ rate }} 金币</div>
    <ProgressBar :value="progress" :max="100" label="放置收益进度" />
    <div v-if="hasOffline" class="offline">
      离线 {{ offlineMinutes }} 分钟，获得 {{ offlineGold }} 金币
    </div>

    <h3>出战宠物</h3>
    <div class="cards">
      <PetCard v-for="pet in state.pets" :key="pet.uid" :pet="pet" />
      <PetCard v-for="n in Math.max(0, 3 - state.pets.length)" :key="'empty-' + n" />
    </div>
    <div class="hint">当前金币：{{ gold }}</div>
  </section>
</template>

<style scoped>
.camp { padding: 12px; }
h2 { margin: 0 0 10px; }
h3 { margin: 16px 0 8px; }
.rate { margin-bottom: 8px; }
.offline { margin-top: 8px; padding: 8px; background: #fff3cd; border: 2px solid #d6b656; }
.cards { display: flex; flex-wrap: wrap; gap: 10px; }
.hint { margin-top: 12px; font-size: 12px; color: #666; }
</style>
