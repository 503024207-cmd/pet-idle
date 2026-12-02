// 探索区域表：严格按规格第八节填写，数值均为闭区间随机范围
// goldDrop/expDrop 为战斗胜利奖励范围，eggDropRate 为蛋掉率（0-1）

export const AREAS = [
  {
    id: 1,
    name: '新手草原',
    level: [1, 5],
    atk: [8, 14],
    def: [6, 12],
    gold: [20, 50],
    exp: [10, 25],
    eggDropRate: 0.05,
  },
  {
    id: 2,
    name: '迷雾森林',
    level: [5, 10],
    atk: [14, 22],
    def: [12, 18],
    gold: [50, 120],
    exp: [25, 60],
    eggDropRate: 0.08,
  },
  {
    id: 3,
    name: '熔岩洞窟',
    level: [10, 15],
    atk: [22, 32],
    def: [18, 26],
    gold: [120, 300],
    exp: [60, 150],
    eggDropRate: 0.12,
  },
  {
    id: 4,
    name: '水晶高地',
    level: [15, 20],
    atk: [32, 45],
    def: [26, 36],
    gold: [300, 600],
    exp: [150, 300],
    eggDropRate: 0.15,
  },
]

// 克制关系：火克草、草克水、水克火；光系与所有系别中立
export const COUNTER = {
  火: { 草: 1.5, 水: 0.75, 火: 1.0, 光: 1.0 },
  草: { 水: 1.5, 火: 0.75, 草: 1.0, 光: 1.0 },
  水: { 火: 1.5, 草: 0.75, 水: 1.0, 光: 1.0 },
  光: { 火: 1.0, 水: 1.0, 草: 1.0, 光: 1.0 },
}

// 技能倍率：普攻 1.0 / 大招 1.5
export const SKILL_MULTIPLIER = { normal: 1.0, ultimate: 1.5 }

// 敌人系别池：战斗时随机指定，用于克制计算
export const ELEMENTS = ['火', '水', '草', '光']
