import { AREAS, COUNTER, SKILL_MULTIPLIER, ELEMENTS } from '../data/battles.js'
import { PETS } from '../data/pets.js'
import { state, getTeam, getPetAtk, getPetDef, grantRewards } from './useGame.js'

// HP 公式（按已确认方案，沿用规格中已有表达式）：HP(L) = 100 + 10 × L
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

/**
 * 执行一场自动战斗。
 * 流程：生成敌人 → 我方 3 只出战宠物按顺序行动 → 敌人回合 → 循环直到一方倒下。
 * 失败无惩罚；胜利发放金币、经验、蛋掉率奖励。
 */
export function battle(areaId) {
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
  }

  const logs = [`敌人出现：Lv${enemy.level} ${enemy.element}系（HP ${enemy.hp}）`]
  const allies = team.map((pet) => ({
    pet,
    name: PETS[pet.id].name,
    element: PETS[pet.id].element,
    atk: getPetAtk(pet),
    def: getPetDef(pet),
    hp: hpOf(pet.level),
    maxHp: hpOf(pet.level),
  }))

  let enemyHp = enemy.hp
  let round = 0
  const maxRounds = 100 // 防止极端情况下死循环

  while (round < maxRounds) {
    round += 1

    // 我方回合：每只存活宠物行动一次
    for (const ally of allies) {
      if (ally.hp <= 0) continue
      // 每 3 回合释放一次大招（1.5 倍），其余普攻
      const skill = round % 3 === 0 ? 'ultimate' : 'normal'
      const counter = getCounterMultiplier(ally.element, enemy.element)
      const dmg = calcDamage(ally.atk, enemy.def, skill, counter)
      enemyHp -= dmg
      logs.push(`${ally.name} 使用${skill === 'ultimate' ? '大招' : '普攻'}，造成 ${Math.floor(dmg)} 伤害（敌人 HP ${Math.max(0, Math.ceil(enemyHp))}）`)
      if (enemyHp <= 0) break
    }

    if (enemyHp <= 0) {
      const gold = randInt(area.gold[0], area.gold[1])
      const exp = randInt(area.exp[0], area.exp[1])
      const reward = grantRewards(gold, exp, area.eggDropRate)
      logs.push(`战斗胜利！获得 ${gold} 金币、${exp} 经验${reward.eggGained ? '、1 个蛋' : ''}`)
      return { win: true, logs, gold, exp, egg: reward.eggGained, area }
    }

    // 敌人回合：随机攻击一只存活宠物
    const alive = allies.filter((a) => a.hp > 0)
    if (alive.length === 0) {
      logs.push('战斗失败（无惩罚，可立刻重试）')
      return { win: false, logs, area }
    }
    const target = alive[Math.floor(Math.random() * alive.length)]
    const enemyCounter = getCounterMultiplier(enemy.element, target.element)
    const dmg = calcDamage(enemy.atk, target.def, 'normal', enemyCounter)
    target.hp -= dmg
    logs.push(`敌人攻击 ${target.name}，造成 ${Math.floor(dmg)} 伤害（${target.name} HP ${Math.max(0, Math.ceil(target.hp))}）`)
  }

  logs.push('战斗超时，判定失败（无惩罚）')
  return { win: false, logs, area }
}

// 暴露区域表供视图使用（只读引用）
export function getAreas() {
  return AREAS
}

// 当前是否有可用的出战队伍
export function canBattle() {
  return getTeam().length > 0
}
