import { reactive } from 'vue'
import { PETS, NORMAL_EGG_POOL, RARE_EGG_POOL } from '../data/pets.js'

// 存档键名（规格固定）
export const SAVE_KEY = 'pet_idle_save_v1'

// 存档版本号（规格固定）
const SAVE_VERSION = 1

/**
 * 创建一个全新的初始状态对象
 * 所有字段严格按规格第四节定义
 */
export function createInitialState() {
  return {
    version: SAVE_VERSION,
    lastTick: Date.now(),
    resources: { gold: 0, exp: 0, eggs: 0 },
    pets: [],
    inventory: { food: 0 },
    stats: { totalEarned: 0 },
    // 碎片存放在 settings 中，保持全局状态结构与规格第四节一致
    settings: { fragments: 0, team: [] },
  }
}

// 全局单例响应式状态：所有组件共享同一份数据，不存副本
export const state = reactive(createInitialState())

/**
 * 判断一个值是否为普通对象（而非 null、数组或其他类型）
 */
function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/**
 * 读取存档并合并进全局 state。
 * 任何异常（不存在、损坏 JSON、版本不符、字段异常）都安全地回退到初始状态，
 * 不会删除用户原有的存档数据。
 */
export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) {
      Object.assign(state, createInitialState())
      return
    }

    const data = JSON.parse(raw)
    // 版本不符：回退初始状态，避免不兼容数据污染游戏
    if (!isPlainObject(data) || data.version !== SAVE_VERSION) {
      Object.assign(state, createInitialState())
      return
    }

    const fresh = createInitialState()

    // 逐字段校验：缺失或类型错误的字段用初始值补齐
    if (Number.isFinite(data.lastTick)) fresh.lastTick = data.lastTick

    if (isPlainObject(data.resources)) {
      for (const key of Object.keys(fresh.resources)) {
        if (Number.isFinite(data.resources[key])) {
          fresh.resources[key] = data.resources[key]
        }
      }
    }

    if (Array.isArray(data.pets)) fresh.pets = data.pets

    if (isPlainObject(data.inventory)) {
      for (const key of Object.keys(fresh.inventory)) {
        if (Number.isFinite(data.inventory[key])) {
          fresh.inventory[key] = data.inventory[key]
        }
      }
    }

    if (isPlainObject(data.stats)) {
      for (const key of Object.keys(fresh.stats)) {
        if (Number.isFinite(data.stats[key])) {
          fresh.stats[key] = data.stats[key]
        }
      }
    }

    if (isPlainObject(data.settings)) {
      fresh.settings = { ...fresh.settings, ...data.settings }
      if (!Number.isFinite(fresh.settings.fragments)) fresh.settings.fragments = 0
      if (!Array.isArray(fresh.settings.team)) fresh.settings.team = []
      if (!Array.isArray(fresh.settings.dex)) fresh.settings.dex = []
    }

    // 不替换 state 引用，保证已导入的组件响应式引用继续有效
    Object.assign(state, fresh)
  } catch (error) {
    // 存档损坏（JSON 解析失败、localStorage 不可用等）时静默回退
    console.warn('[存档] 读取失败，已使用初始状态：', error)
    Object.assign(state, createInitialState())
  }
}

/**
 * 将当前 state 序列化并写入 localStorage。
 * 任何异常都不应中断游戏运行。
 */
export function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state))
  } catch (error) {
    console.warn('[存档] 保存失败：', error)
  }
}

/**
 * 重置为初始状态并立即保存。
 * 用于清档验收与开发调试。
 */
export function resetGame() {
  Object.assign(state, createInitialState())
  saveGame()
}

// ===== 游戏操作 =====

// 升级经验公式：expToNext(L) = 100 + 10 × L
export function expToNext(level) {
  return 100 + 10 * level
}

// 生成宠物实例（uid 保证唯一，便于列表渲染与编队）
function createPet(id) {
  const config = PETS[id]
  if (!config) return null
  return {
    uid: `${id}-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    id,
    level: 1,
    exp: 0,
    atkBonus: 0,
    defBonus: 0,
  }
}

// 宠物最终属性 = 基础属性 + 训练加成（成长仅通过进化换形态基础属性实现）
export function getPetAtk(pet) {
  return PETS[pet.id].atk + pet.atkBonus
}
export function getPetDef(pet) {
  return PETS[pet.id].def + pet.defBonus
}

// 是否已解锁（图鉴记录：出现过即永久记录，用 settings.dex 保存）
export function getDex() {
  if (!Array.isArray(state.settings.dex)) state.settings.dex = []
  return state.settings.dex
}

// 将宠物登记入图鉴
function registerDex(id) {
  const dex = getDex()
  if (!dex.includes(id)) {
    dex.push(id)
    saveGame()
  }
}

// 给予一只宠物；若已有同种 N 级宠物，自动转为 30 碎片
function grantPet(id) {
  registerDex(id)
  const existing = state.pets.find((pet) => pet.id === id)
  if (existing && PETS[id].rarity === 'N') {
    state.settings.fragments += 30
    return { id, duplicate: true }
  }
  const pet = createPet(id)
  if (pet) state.pets.push(pet)
  return { id, duplicate: false, pet }
}

/**
 * 孵化：normal=普通蛋 100 金币（8 只 N 级等概率）；rare=高级蛋 500 金币（N 级 80% / SSR 20%）
 * 注意：高级蛋的“N 级 80%”按规格理解为从 8 只 N 级初始形态中抽取
 */
export function hatchEgg(type) {
  const cost = type === 'rare' ? 500 : 100
  if (state.resources.gold < cost) return null

  state.resources.gold -= cost
  let id
  if (type === 'rare') {
    id = Math.random() < 0.2
      ? RARE_EGG_POOL[Math.floor(Math.random() * RARE_EGG_POOL.length)]
      : NORMAL_EGG_POOL[Math.floor(Math.random() * NORMAL_EGG_POOL.length)]
  } else {
    id = NORMAL_EGG_POOL[Math.floor(Math.random() * NORMAL_EGG_POOL.length)]
  }
  const result = grantPet(id)
  saveGame()
  return result
}

// 买蛋：普通蛋花费 100 金币，高级蛋花费 500 金币（购买后不自动孵化，进入库存 eggs）
export function buyEgg(type) {
  const cost = type === 'rare' ? 500 : 100
  if (state.resources.gold < cost) return false
  state.resources.gold -= cost
  state.resources.eggs += 1
  saveGame()
  return true
}

// 孵化库存中的普通蛋：消耗 1 个库存蛋，按普通蛋规则抽取
export function hatchStoredEgg() {
  if (state.resources.eggs < 1) return null
  state.resources.eggs -= 1
  const id = NORMAL_EGG_POOL[Math.floor(Math.random() * NORMAL_EGG_POOL.length)]
  const result = grantPet(id)
  saveGame()
  return result
}

// 商店一键买蛋并孵化（直接按类型扣款）
export function buyAndHatchEgg(type) {
  return hatchEgg(type)
}

// 买食物：20 金币 = +50 经验（食物库存）
export function buyFood() {
  if (state.resources.gold < 20) return false
  state.resources.gold -= 20
  state.inventory.food += 1
  saveGame()
  return true
}

// 喂食：消耗 1 食物，给指定宠物 +50 经验，经验满自动升级（可连续升级）
export function feedPet(uid) {
  if (state.inventory.food < 1) return false
  const pet = state.pets.find((p) => p.uid === uid)
  if (!pet) return false

  state.inventory.food -= 1
  pet.exp += 50
  let levelsGained = 0
  while (pet.exp >= expToNext(pet.level)) {
    pet.exp -= expToNext(pet.level)
    pet.level += 1
    levelsGained += 1
  }
  // 等级达标自动进化
  evolvePet(pet)
  saveGame()
  return { levelsGained }
}

// 进化：等级达到 evolveLevel 时切换形态，形象（id）随之改变
export function evolvePet(pet) {
  const config = PETS[pet.id]
  if (!config || !config.evolveTo || !config.evolveLevel) return false
  if (pet.level < config.evolveLevel) return false

  const newId = config.evolveTo
  const evolved = { ...pet, id: newId }
  const index = state.pets.findIndex((p) => p.uid === pet.uid)
  if (index !== -1) state.pets[index] = evolved
  registerDex(newId)
  // 同步编队中的 uid 无需变化（uid 不变，仅形态 id 改变）
  saveGame()
  return true
}

// 训练：100 金币 = 攻击或防御 +1（玩家选）
export function trainPet(uid, stat) {
  if (state.resources.gold < 100) return false
  const pet = state.pets.find((p) => p.uid === uid)
  if (!pet || (stat !== 'atk' && stat !== 'def')) return false

  state.resources.gold -= 100
  if (stat === 'atk') pet.atkBonus += 1
  else pet.defBonus += 1
  saveGame()
  return true
}

// 碎片兑换：100 碎片兑换任意已解锁的 N 级宠物
export function exchangeFragment(id) {
  const config = PETS[id]
  if (!config || config.rarity !== 'N') return false
  if (state.settings.fragments < 100) return false
  if (!getDex().includes(id)) return false // 必须已解锁

  state.settings.fragments -= 100
  grantPet(id)
  saveGame()
  return true
}

// 编队：最多 3 只，返回是否成功
export function setTeam(uids) {
  if (!Array.isArray(uids) || uids.length > 3) return false
  const valid = uids.every((uid) => state.pets.some((p) => p.uid === uid))
  if (!valid) return false
  state.settings.team = [...uids]
  saveGame()
  return true
}

// 获取当前出战队伍（宠物对象数组）
export function getTeam() {
  if (!Array.isArray(state.settings.team)) state.settings.team = []
  return state.settings.team
    .map((uid) => state.pets.find((p) => p.uid === uid))
    .filter(Boolean)
}

// 战斗/任务奖励：金币、经验入账；经验给每只出战宠物各全额，同时累加 resources.exp
export function grantRewards(gold, exp, eggChance) {
  if (gold > 0) {
    state.resources.gold += gold
    state.stats.totalEarned += gold
  }
  if (exp > 0) state.resources.exp += exp

  const team = getTeam()
  for (const pet of team) {
    if (exp > 0) {
      pet.exp += exp
      let levelsGained = 0
      while (pet.exp >= expToNext(pet.level)) {
        pet.exp -= expToNext(pet.level)
        pet.level += 1
        levelsGained += 1
      }
      evolvePet(pet)
    }
  }

  let eggGained = false
  if (eggChance > 0 && Math.random() < eggChance) {
    state.resources.eggs += 1
    eggGained = true
  }
  saveGame()
  return { eggGained }
}
