import { reactive } from 'vue'
import { state, saveGame } from './useGame.js'

// 离线收益上限：8 小时 = 480 分钟（规格固定，超出不计）
export const MAX_OFFLINE_MS = 8 * 60 * 60 * 1000

/** 上次结算的离线收益，供营地界面展示（不写入存档） */
export const offlineReward = reactive({
  gold: 0,
  minutes: 0,
  capped: false,
})

/** 放置收益进度：本分钟内已累积的比例，供进度条展示（不写入存档） */
export const idleProgress = reactive({
  ratio: 0,
  goldThisMinute: 0,
})

// 本分钟内已累积的毫秒数（仅用于进度条展示）
let minuteMs = 0

/**
 * 当前每分钟金币产出：baseRate = 20 + 所有宠物等级之和 × 2
 */
export function getBaseRate() {
  const totalLevels = state.pets.reduce((sum, pet) => sum + pet.level, 0)
  return 20 + totalLevels * 2
}

/**
 * 结算离线收益。
 * 取 (现在 - lastTick) 与 8 小时中的较小值，按每分钟产出折算金币，
 * 结算后把 lastTick 更新为现在，保证反复刷新不会重复领取。
 */
export function settleOffline(now = Date.now()) {
  const rawDiff = Math.max(0, now - state.lastTick)
  const diff = Math.min(rawDiff, MAX_OFFLINE_MS)
  const minutes = diff / 60000
  const gold = getBaseRate() * minutes

  if (gold > 0) {
    state.resources.gold += gold
    state.stats.totalEarned += gold
  }
  state.lastTick = now

  offlineReward.gold = gold
  offlineReward.minutes = minutes
  offlineReward.capped = rawDiff > MAX_OFFLINE_MS

  saveGame()
  return { gold, minutes, capped: offlineReward.capped }
}

/**
 * 在线放置结算：按 lastTick 到现在真实经过的时间累加金币。
 * 用真实时间差而不是固定 +1 秒，切后台被浏览器限流时也不会少算或多算。
 */
function tick() {
  const now = Date.now()
  const diff = Math.min(Math.max(0, now - state.lastTick), MAX_OFFLINE_MS)
  if (diff <= 0) return

  const minutes = diff / 60000
  const gained = getBaseRate() * minutes

  state.resources.gold += gained
  state.stats.totalEarned += gained
  state.lastTick = now

  // 进度条：累积到 1 分钟为一轮
  minuteMs += diff
  if (minuteMs >= 60000) minuteMs %= 60000
  idleProgress.ratio = minuteMs / 60000
  idleProgress.goldThisMinute = (minuteMs / 60000) * getBaseRate()
}

/**
 * 启动放置计时：先结算离线收益，再每秒累加在线产出。
 * 返回停止函数，便于卸载时清理。
 */
export function startIdle() {
  settleOffline()

  const timer = setInterval(tick, 1000)

  // 手机切回前台时立刻补算，避免浏览器限流导致收益停滞
  const onVisible = () => {
    if (document.visibilityState === 'visible') tick()
  }
  document.addEventListener('visibilitychange', onVisible)

  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', onVisible)
  }
}
