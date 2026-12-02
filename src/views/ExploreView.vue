<script setup>
import { computed, ref } from 'vue'
import { state, getTeam } from '../composables/useGame.js'
import { getAreas, battle, canBattle } from '../composables/useBattle.js'
import BattleLog from '../components/BattleLog.vue'
import PetSprite from '../components/PetSprite.vue'
import { PETS } from '../data/pets.js'

const areas = getAreas()
const areaId = ref(1)
const logs = ref([])
const lastResult = ref(null)
const busy = ref(false)

const team = computed(() => getTeam())

function start() {
  if (busy.value || !canBattle()) return
  busy.value = true
  logs.value = []
  lastResult.value = null
  // 异步执行，让界面有机会渲染日志动画
  setTimeout(() => {
    const result = battle(areaId.value)
    busy.value = false
    if (!result) return
    logs.value = result.logs
    lastResult.value = result
  }, 100)
}
</script>

<template>
  <section class="explore">
    <h2>探索</h2>
    <div class="panel">
      <div class="label">选择区域</div>
      <div class="areas">
        <button v-for="area in areas" :key="area.id" :class="{ active: areaId === area.id }" @click="areaId = area.id">
          {{ area.name }}
        </button>
      </div>
      <div class="label">出战队伍（在队伍界面编队，最多 3 只）</div>
      <div class="team-preview">
        <div v-for="pet in team" :key="pet.uid" class="chip">
          <PetSprite :pet-id="pet.id" :size="28" />
          <span>{{ PETS[pet.id].name }} Lv.{{ pet.level }}</span>
        </div>
        <span v-if="team.length === 0" class="warn">未编队，无法探索</span>
      </div>
      <button class="start" :disabled="busy || team.length === 0" @click="start">
        {{ busy ? '战斗中...' : '开始探索' }}
      </button>
    </div>

    <BattleLog :logs="logs" />
    <div v-if="lastResult" class="result" :class="{ lose: !lastResult.win }">
      {{ lastResult.win ? `胜利：+${lastResult.gold} 金币 +${lastResult.exp} 经验${lastResult.egg ? ' +1 蛋' : ''}` : '失败（无惩罚，可立刻重试）' }}
    </div>
  </section>
</template>

<style scoped>
.explore { padding: 12px; }
.panel { background: #fff; border: 2px solid #7a6247; padding: 10px; margin-bottom: 10px; }
.label { font-size: 12px; color: #666; margin: 6px 0; }
.areas { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
button { border: 2px solid #7a6247; background: #ffe9a8; padding: 6px 10px; cursor: pointer; }
button.active { background: #7a6247; color: #fff; }
button:disabled { opacity: 0.5; cursor: not-allowed; }
.team-preview { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
.chip { display: flex; align-items: center; gap: 4px; background: #f3ecdb; border: 1px solid #7a6247; padding: 2px 6px; font-size: 12px; }
.warn { color: #c00; font-size: 12px; }
.start { background: #5cb85c; color: #fff; }
.result { margin-top: 8px; padding: 8px; background: #dff0d8; border: 2px solid #5cb85c; }
.result.lose { background: #f2dede; border-color: #d9534f; }
</style>
