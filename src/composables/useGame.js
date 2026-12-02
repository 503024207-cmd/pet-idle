import { reactive } from 'vue'
import { PETS, NORMAL_EGG_POOL, RARE_EGG_POOL } from '../data/pets.js'

// 存档键名（规格固定）
export const SAVE_KEY = 'pet_idle_save_v1'

// 存档版本号（规格固定）
const SAVE_VERSION = 1

/**
 * 创建一个全新的初始状态对象
 * 顶层字段严格按规格第四节定义，不增删
 */
export function createInitialState() {
  return {
    version: SAVE_VERSION,
    lastTick: Date.now(),
    resources: { gold: 0, exp: 0, eggs: 0 },
    pets: [],
    inventory: { food: 0 },
    stats: { totalEarned: 0 },
    // 第四节 settings 为空对象，这里放扩展位
    // rareEggs：存起来的高级蛋数量（resources.eggs 只统计普通蛋，避免两种蛋混用一个计数器）
    settings: { fragments: 0, team: [], dex: [], rareEggs: 0 },
  }
}

// 全局单例响应式状态：所有组件共享同一份数据，不存副本
export const state = reactive(createInitialState())

/** 是否为普通对象（排除 null 与数组） */
function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/** 是否为有限数字 */
function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value)
}

/**
 * 校验单只宠物是否可用。
 * 配置缺失或字段异常的宠物会被丢弃，避免界面读取 PETS[id] 时崩溃。
 */
function isValidPet(pet) {
  if (!isPlainObject(pet)) return false
  if (typeof pet.uid !== 'string' || pet.uid === '') return false
  if (typeof pet.id !== 'string' || !PETS[pet.id]) return false
  if (!isFiniteNumber(pet.level) || pet.level < 1) return false
  if (!isFiniteNumber(pet.exp) || pet.exp < 0) return false
  if (!isFiniteNumber(pet.atkBonus)) return false
  if (!isFiniteNumber(pet.defBonus)) return false
  return true
}

/**
 * 读取存档并合并进全局 state。
 * 任何异常（不存在、损坏 JSON、版本不符、字段异常）都安全回退到初始状态，
 * 且不会删除浏览器里的原始字符串，方便手动抢救。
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

    // 逐字段校验：缺失或类型错误的字段用初始值补齐，合法字段保留
    if (isFiniteNumber(data.lastTick) && data.lastTick > 0) {
      fresh.lastTick = data.lastTick
    }

    if (isPlainObject(data.resources)) {
      for (const key of Object.keys(fresh.resources)) {
        if (isFiniteNumber(data.resources[key]) && data.resources[key] >= 0) {
          fresh.resources[key] = data.resources[key]
        }
      }
    }

    if (Array.isArray(data.pets)) {
      fresh.pets = data.pets.filter(isValidPet)
    }

    if (isPlainObject(data.inventory)) {
      for (const key of Object.keys(fresh.inventory)) {
        if (isFiniteNumber(data.inventory[key]) && data.inventory[key] >= 0) {
          fresh.inventory[key] = data.inventory[key]
        }
      }
    }

    if (isPlainObject(data.stats)) {
      for (const key of Object.keys(fresh.stats)) {
        if (isFiniteNumber(data.stats[key]) && data.stats[key] >= 0) {
          fresh.stats[key] = data.stats[key]
        }
      }
    }

    if (isPlainObject(data.settings)) {
      const s = data.settings
      fresh.settings.fragments = isFiniteNumber(s.fragments) && s.fragments >= 0 ? s.fragments : 0
      fresh.settings.rareEggs = isFiniteNumber(s.rareEggs) && s.rareEggs >= 0 ? s.rareEggs : 0
      // 图鉴只保留真实存在的宠物编号
      fresh.settings.dex = Array.isArray(s.dex)
        ? s.dex.filter((id) => typeof id === 'string' && PETS[id])
        : []
      // 编队只保留当前确实拥有的宠物，去重后最多 3 只
      const ownedUids = new Set(fresh.pets.map((p) => p.uid))
      fresh.settings.team = Array.isArray(s.team)
        ? [...new Set(s.team.filter((uid) => ownedUids.has(uid)))].slice(0, 3)
        : []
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
 * 重置为初始状态并立即保存（清档）。
 */
export function resetGame() {
  Object.assign(state, createInitialState())
  saveGame()
}

/** 展示用取整：内部计算保留精度，界面一律取整 */
export function toInt(value) {
  return Math.floor(Number.isFinite(value) ? value : 0)
}

// ===== 游戏操作（阶段 2 起逐步接入界面） =====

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

// 宠物最终属性 = 基础属性 + 训练加成
// 已确认：升级不提升攻防，属性成长只来自「进化换形态」与「训练」
export function getPetAtk(pet) {
  const config = PETS[pet.id]
  return config ? config.atk + pet.atkBonus : 0
}
export function getPetDef(pet) {
  const config = PETS[pet.id]
  return config ? config.def + pet.defBonus : 0
}

// 图鉴记录：出现过即永久记录
export function getDex() {
  if (!Array.isArray(state.settings.dex)) state.settings.dex = []
  return state.settings.dex
}

function registerDex(id) {
  const dex = getDex()
  if (!dex.includes(id)) dex.push(id)
}

// 给予一只宠物；重复时自动转为 30 碎片（不限稀有度）
function grantPet(id) {
  registerDex(id)
  const existing = state.pets.find((pet) => pet.id === id)
  if (existing) {
    state.settings.fragments += 30
    return { id, duplicate: true }
  }
  const pet = createPet(id)
  if (pet) state.pets.push(pet)
  return { id, duplicate: false, pet }
}

/**
 * 孵化：normal=普通蛋 100 金币（8 只 N 级等概率）；rare=高级蛋 500 金币（N 级 80% / SSR 20%）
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

// 买蛋：普通蛋 100 金币、高级蛋 500 金币，购买后进入各自库存
export function buyEgg(type) {
  const cost = type === 'rare' ? 500 : 100
  if (state.resources.gold < cost) return false
  state.resources.gold -= cost
  // 高级蛋单独计数，避免与普通蛋混用导致孵出错档
  if (type === 'rare') {
    state.settings.rareEggs += 1
  } else {
    state.resources.eggs += 1
  }
  saveGame()
  return true
}

// 孵化库存中的蛋：普通蛋按普通池、高级蛋按高级蛋权重
export function hatchStoredEgg(type = 'normal') {
  if (type === 'rare') {
    if (state.settings.rareEggs < 1) return null
    state.settings.rareEggs -= 1
    const id = Math.random() < 0.2
      ? RARE_EGG_POOL[Math.floor(Math.random() * RARE_EGG_POOL.length)]
      : NORMAL_EGG_POOL[Math.floor(Math.random() * NORMAL_EGG_POOL.length)]
    const result = grantPet(id)
    saveGame()
    return result
  }

  if (state.resources.eggs < 1) return null
  state.resources.eggs -= 1
  const id = NORMAL_EGG_POOL[Math.floor(Math.random() * NORMAL_EGG_POOL.length)]
  const result = grantPet(id)
  saveGame()
  return result
}

// 商店一键买蛋并孵化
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

// 喂食：消耗 1 食物，+50 经验，经验满自动升级（可连续升级）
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
  const evolved = evolvePet(pet)
  saveGame()
  return { levelsGained, evolved }
}

// 进化：等级达到 evolveLevel 时切换形态
export function evolvePet(pet) {
  const config = PETS[pet.id]
  if (!config || !config.evolveTo || !config.evolveLevel) return false
  if (pet.level < config.evolveLevel) return false

  const newId = config.evolveTo
  const index = state.pets.findIndex((p) => p.uid === pet.uid)
  if (index === -1) return false
  // 只改形态编号，uid 不变，编队自然跟随
  state.pets[index].id = newId
  registerDex(newId)
  saveGame()
  return true
}

// 训练：100 金币 = 攻击或防御 +1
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
  if (!getDex().includes(id)) return false

  state.settings.fragments -= 100
  grantPet(id)
  saveGame()
  return true
}

// 编队：最多 3 只
export function setTeam(uids) {
  if (!Array.isArray(uids) || uids.length > 3) return false
  const valid = uids.every((uid) => state.pets.some((p) => p.uid === uid))
  if (!valid) return false
  state.settings.team = [...new Set(uids)]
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

// 战斗奖励：金币、经验入账；经验给每只出战宠物各全额
// resources.exp 是「累计获得经验」统计值，宠物是否升级只看各自的 pet.exp，二者不混用
export function grantRewards(gold, exp, eggChance) {
  if (gold > 0) {
    state.resources.gold += gold
    state.stats.totalEarned += gold
  }
  if (exp > 0) state.resources.exp += exp

  const team = getTeam()
  // 经验按宠物发放：每只出战宠物各得全额 exp
  for (const pet of team) {
    if (exp > 0) {
      pet.exp += exp
      while (pet.exp >= expToNext(pet.level)) {
        pet.exp -= expToNext(pet.level)
        pet.level += 1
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
