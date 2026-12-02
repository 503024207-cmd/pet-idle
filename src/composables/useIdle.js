import { state, saveGame } from './useGame.js'

// 离线收益上限：8 小时 = 480 分钟
const MAX_OFFLINE_MS = 8 * 60 * 60 * 1000

// 结算后展示的离线收益提示（响应式对象，供营地界面读取）
export const offlineReward = {
  gold: 0,
  minutes: 0,
}

/**
 * 计算当前每分钟金币产出：baseRate = 20 + 所有宠物等级之和 × 2
 */
export function getBaseRate() {
  const totalLevels = state.pets.reduce((sum, pet) => sum + pet.level, 0)
  return 20 + totalLevels * 2
}

/**
 * 离线结算：按上次存档时间到现在计算金币，最多 480 分钟。
 * 结算后更新 lastTick，避免重复领取。
 */
export function settleOffline() {
  const now = Date.now()
  const rawDiff = Math.max(0, now - state.lastTick)
  const diff = Math.min(rawDiff, MAX_OFFLINE_MS)
  const minutes = diff / 60000
  const gold = getBaseRate() * minutes

  state.resources.gold += gold
  state.stats.totalEarned += gold
  state.lastTick = now

  offlineReward.gold = gold
  offlineReward.minutes = minutes
  saveGame()
}

/**
 * 启动放置计时：先结算离线收益，然后每秒累加在线产出。
 * 返回停止函数，便于热更新或卸载时清理。
 */
export function startIdle() {
  settleOffline()

  const timer = setInterval(() => {
    // 每秒按当前 baseRate 累加金币（内部保留精度）
    const goldPerSecond = getBaseRate() / 60
    state.resources.gold += goldPerSecond
    state.stats.totalEarned += goldPerSecond
    state.lastTick = Date.now()
  }, 1000)

  return () => clearInterval(timer)
}
