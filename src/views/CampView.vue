<script setup>
import { computed, ref } from 'vue'
import { state, toInt, getTeam, resetGame } from '../composables/useGame.js'
import { getBaseRate, offlineReward, idleProgress } from '../composables/useIdle.js'
import PetCard from '../components/PetCard.vue'
import ProgressBar from '../components/ProgressBar.vue'

// 全部数据来自全局状态，组件不存副本；展示一律取整
const gold = computed(() => toInt(state.resources.gold))
const exp = computed(() => toInt(state.resources.exp))
const eggs = computed(() => toInt(state.resources.eggs))
const food = computed(() => toInt(state.inventory.food))
const fragments = computed(() => toInt(state.settings.fragments))
const rate = computed(() => toInt(getBaseRate()))
const petCount = computed(() => state.pets.length)
const todayEarned = computed(() => toInt(state.stats.totalEarned))

// 出战宠物：取编队，不足 3 只时补空槽位
const teamPets = computed(() => getTeam())
const emptySlots = computed(() => Math.max(0, 3 - teamPets.value.length))

// 本分钟放置进度
const minuteProgress = computed(() => idleProgress.ratio * 100)
const minuteGain = computed(() => toInt(idleProgress.goldThisMinute))

// 离线结算提示：可手动关闭
const offlineDismissed = ref(false)
const showOffline = computed(() => !offlineDismissed.value && offlineReward.gold >= 1)
const offlineGold = computed(() => toInt(offlineReward.gold))
const offlineMinutes = computed(() => Math.max(1, Math.round(offlineReward.minutes)))

// 清档：需要二次确认，避免误触丢档
const confirmReset = ref(false)

function askReset() {
  confirmReset.value = true
}

function cancelReset() {
  confirmReset.value = false
}

function doReset() {
  resetGame()
  confirmReset.value = false
  offlineDismissed.value = true
  window.location.reload()
}
</script>

<template>
  <section class="camp">
    <!-- 离线收益提示 -->
    <div v-if="showOffline" class="offline-banner" role="status">
      <div class="ob-title">⏰ 欢迎回来！</div>
      <div class="ob-body">
        离线 {{ offlineMinutes }} 分钟，获得
        <strong>{{ offlineGold }}</strong> 金币
        <span v-if="offlineReward.capped">（已达 8 小时上限）</span>
      </div>
      <button class="ob-close" @click="offlineDismissed = true">知道了</button>
    </div>

    <!-- 资源计数器 -->
    <div class="panel res-panel">
      <div class="res-grid">
        <div class="res-cell">
          <div class="k">💰 金币</div>
          <div class="v gold">{{ gold }}</div>
        </div>
        <div class="res-cell">
          <div class="k">✨ 经验</div>
          <div class="v">{{ exp }}</div>
        </div>
        <div class="res-cell">
          <div class="k">🥚 蛋</div>
          <div class="v">{{ eggs }}</div>
        </div>
        <div class="res-cell">
          <div class="k">🍖 食物</div>
          <div class="v">{{ food }}</div>
        </div>
        <div class="res-cell">
          <div class="k">💎 碎片</div>
          <div class="v">{{ fragments }}</div>
        </div>
        <div class="res-cell">
          <div class="k">🐾 宠物</div>
          <div class="v">{{ petCount }}</div>
        </div>
      </div>
      <div class="earned">累计产出 {{ todayEarned }} 金币</div>
    </div>

    <!-- 放置收益进度 -->
    <div class="panel">
      <div class="panel-head">
        <h3>放置产出</h3>
        <span class="rate">+{{ rate }} 金币/分钟</span>
      </div>
      <ProgressBar :value="minuteProgress" :max="100" :label="`本分钟已产出 ${minuteGain} 金币`" />
      <div class="tip">关闭页面也会继续产出，离线最多累计 8 小时。</div>
    </div>

    <!-- 出战宠物 -->
    <div class="panel">
      <div class="panel-head">
        <h3>出战宠物</h3>
        <span class="count">{{ teamPets.length }}/3</span>
      </div>
      <div class="cards">
        <PetCard v-for="pet in teamPets" :key="pet.uid" :pet="pet" />
        <PetCard v-for="n in emptySlots" :key="'empty-' + n" :empty-text="'空槽位'" />
      </div>
      <div v-if="teamPets.length === 0" class="tip">还没有出战宠物，去「队伍」界面编入 3 只吧！</div>
    </div>

    <!-- 清档（二次确认） -->
    <div class="panel danger-zone">
      <div class="dz-title">存档管理</div>
      <div class="dz-desc">存档保存在本机浏览器，清除后进度不可恢复。</div>
      <button v-if="!confirmReset" class="dz-btn" @click="askReset">清除存档并重新开始</button>
      <div v-else class="dz-confirm">
        <span class="dz-warn">确定要清除全部进度吗？</span>
        <button class="dz-btn danger" @click="doReset">确定清除</button>
        <button class="dz-btn" @click="cancelReset">取消</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.camp {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.offline-banner {
  position: relative;
  padding: 10px 12px;
  background: #fff3cd;
  border: 3px solid #d6b656;
  box-shadow: 3px 3px 0 #b59c46;
  animation: pop-in 0.3s ease-out;
}

@keyframes pop-in {
  from {
    transform: scale(0.94);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.ob-title {
  font-weight: bold;
  margin-bottom: 2px;
}

.ob-body {
  font-size: 13px;
}

.ob-body strong {
  color: #a06000;
}

.ob-close {
  margin-top: 8px;
  padding: 4px 12px;
  border: 2px solid var(--ink);
  background: var(--accent);
  font-size: 12px;
}

.res-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.res-cell {
  padding: 6px 8px;
  background: #f7f1e2;
  border: 2px solid #d9cbb0;
}

.res-cell .k {
  font-size: 11px;
  color: var(--muted);
}

.res-cell .v {
  font-size: 16px;
  font-weight: bold;
  font-variant-numeric: tabular-nums;
  overflow: hidden;
  text-overflow: ellipsis;
}

.res-cell .v.gold {
  color: #a06000;
}

.earned {
  margin-top: 8px;
  font-size: 11px;
  color: var(--muted);
  text-align: right;
}

.panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 8px;
}

.panel-head h3 {
  margin: 0;
  font-size: 15px;
}

.rate {
  font-size: 12px;
  color: #a06000;
  font-weight: bold;
}

.count {
  font-size: 12px;
  color: var(--muted);
}

.tip {
  margin-top: 8px;
  font-size: 11px;
  color: var(--muted);
}

.cards {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.danger-zone {
  background: #faf3ee;
  border-color: #a08070;
  box-shadow: none;
}

.dz-title {
  font-size: 12px;
  font-weight: bold;
  color: #8a5a48;
}

.dz-desc {
  font-size: 11px;
  color: var(--muted);
  margin: 3px 0 8px;
}

.dz-btn {
  padding: 5px 10px;
  border: 2px solid var(--border);
  background: #f0e6d2;
  font-size: 12px;
  font-family: inherit;
  margin-right: 6px;
}

.dz-btn.danger {
  background: var(--red);
  color: #fff;
  border-color: #8a2b28;
}

.dz-confirm {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.dz-warn {
  font-size: 12px;
  color: #b03028;
  font-weight: bold;
}

@media (min-width: 640px) {
  .res-grid {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
  .cards {
    flex-direction: row;
    flex-wrap: wrap;
  }
  .cards > * {
    flex: 1 1 200px;
  }
}
</style>
