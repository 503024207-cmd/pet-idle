import { AREAS, COUNTER, SKILL_MULTIPLIER, ELEMENTS } from '../data/battles.js'
import { PETS } from '../data/pets.js'
import { getTeam, getPetAtk, getPetDef, grantRewards } from './useGame.js'

// HP 公式（已确认）：HP(L) = 100 + 10 × L，我方与敌人共用
export function hpOf(level) {
  return 100 + 10 * level
}

// 区间随机整数（闭区间）
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// 克制系数：攻击方系别对防守方系别
export function getCounterMultiplier(attacker, defender) {
  return COUNTER[attacker]?.[defender] ?? 1.0
}

// 伤害公式：max(1, 攻击 × 技能倍率 × 克制系数 - 防御 × 0.5)
export function calcDamage(atk, def, skill, counter) {
  return Math.max(1, atk * SKILL_MULTIPLIER[skill] * counter - def * 0.5)
}

// 克制关系文案，用于日志
function counterText(counter) {
  if (counter > 1) return '【克制】'
  if (counter < 1) return '【被克】'
  return ''
}

/**
 * 生成一场战斗的完整过程。
 * 返回一个可逐步播放的 frames 数组，每帧包含当时的双方 HP 与日志行，
 * 由视图按节奏播放，从而呈现「自动战斗」过程而非一次性刷屏。
 */
export function createBattle(areaId) {
  const area = AREAS.find((a) => a.id === areaId)
  const team = getTeam()
  if (!area || team.length === 0) return null

  const level = randInt(area.level[0], area.level[1])
  const enemy = {
    level,
    atk: randInt(area.atk[0], area.atk[1]),
    def: randInt(area.def[0], area.def[1]),
    element: ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)],
    hp: hpOf(level),
    maxHp: hpOf(level),
  }

  const allies = team.map((pet) => ({
    uid: pet.uid,
    name: PETS[pet.id].name,
    element: PETS[pet.id].element,
    atk: getPetAtk(pet),
    def: getPetDef(pet),
    level: pet.level,
    hp: hpOf(pet.level),
    maxHp: hpOf(pet.level),
  }))

  const frames = []
  const push = (line) => {
    frames.push({
      line,
      enemyHp: Math.max(0, Math.ceil(enemy.hp)),
      enemyMaxHp: enemy.maxHp,
      allies: allies.map((a) => ({ ...a, hp: Math.max(0, Math.ceil(a.hp)) })),
    })
  }

  push(`敌人出现：Lv${enemy.level} ${enemy.element}系（HP ${enemy.maxHp}）`)

  let round = 0
  const maxRounds = 100 // 防止极端情况死循环

  while (round < maxRounds) {
    round += 1

    // 我方回合：每只存活宠物依次行动
    for (const ally of allies) {
      if (ally.hp <= 0) continue
      if (enemy.hp <= 0) break

      // 每 3 回合释放一次大招（1.5 倍），其余普攻
      const skill = round % 3 === 0 ? 'ultimate' : 'normal'
      const counter = getCounterMultiplier(ally.element, enemy.element)
      const dmg = calcDamage(ally.atk, enemy.def, skill, counter)
      enemy.hp -= dmg
      push(
        `${ally.name} 使用${skill === 'ultimate' ? '大招' : '普攻'}${counterText(counter)}，造成 ${Math.floor(dmg)} 伤害`,
      )
    }

    if (enemy.hp <= 0) {
      const gold = randInt(area.gold[0], area.gold[1])
      const exp = randInt(area.exp[0], area.exp[1])
      // 奖励先算好，播放结束时再入账，避免中途退出导致重复发奖
      return {
        win: true,
        area,
        enemy,
        allies,
        frames,
        reward: { gold, exp, eggChance: area.eggDropRate },
      }
    }

    // 敌人回合：随机攻击一只存活宠物
    const alive = allies.filter((a) => a.hp > 0)
    if (alive.length === 0) {
      push('我方全员倒下，战斗失败（无惩罚）')
      return { win: false, area, enemy, allies, frames, reward: null }
    }

    const target = alive[Math.floor(Math.random() * alive.length)]
    const enemyCounter = getCounterMultiplier(enemy.element, target.element)
    const dmg = calcDamage(enemy.atk, target.def, 'normal', enemyCounter)
    target.hp -= dmg
    push(
      `敌人攻击 ${target.name}${counterText(enemyCounter)}，造成 ${Math.floor(dmg)} 伤害`,
    )
  }

  push('战斗超时，判定失败（无惩罚）')
  return { win: false, area, enemy, allies, frames, reward: null }
}

/** 战斗播放结束后结算奖励（只调用一次） */
export function settleBattle(result) {
  if (!result || !result.win || !result.reward) return null
  const { gold, exp, eggChance } = result.reward
  const granted = grantRewards(gold, exp, eggChance)
  return { gold, exp, egg: granted.eggGained }
}

// 暴露区域表供视图使用（只读引用）
export function getAreas() {
  return AREAS
}

// 当前是否有可用的出战队伍
export function canBattle() {
  return getTeam().length > 0
}
