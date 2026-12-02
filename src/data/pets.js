// 宠物设定表：严格按规格第六节逐行填写，共 20 只（8 条进化链 16 只 + 4 只不进化稀有宠物）
// 字段：编号 / 名称 / 系别 / 稀有度 / 基础攻击 / 基础防御 / 获取方式 / 进化条件
// evolveTo: 下一形态编号；evolveLevel: 进化所需等级；无进化则为 null

export const PETS = {
  // —— 火系 ——
  F01: { id: 'F01', name: '小焰', element: '火', rarity: 'N', atk: 12, def: 9, source: '普通蛋', evolveTo: 'F02', evolveLevel: 10 },
  F02: { id: 'F02', name: '炎狼', element: '火', rarity: 'R', atk: 19, def: 15, source: 'F01进化', evolveTo: null, evolveLevel: null },
  F03: { id: 'F03', name: '火花', element: '火', rarity: 'N', atk: 11, def: 10, source: '普通蛋', evolveTo: 'F04', evolveLevel: 12 },
  F04: { id: 'F04', name: '烈雀', element: '火', rarity: 'R', atk: 17, def: 16, source: 'F03进化', evolveTo: null, evolveLevel: null },
  F05: { id: 'F05', name: '赤焰麒麟', element: '火', rarity: 'SSR', atk: 26, def: 23, source: '高级蛋', evolveTo: null, evolveLevel: null },

  // —— 水系 ——
  W01: { id: 'W01', name: '水滴', element: '水', rarity: 'N', atk: 10, def: 12, source: '普通蛋', evolveTo: 'W02', evolveLevel: 10 },
  W02: { id: 'W02', name: '潮汐蟹', element: '水', rarity: 'R', atk: 16, def: 19, source: 'W01进化', evolveTo: null, evolveLevel: null },
  W03: { id: 'W03', name: '泡泡', element: '水', rarity: 'N', atk: 12, def: 10, source: '普通蛋', evolveTo: 'W04', evolveLevel: 12 },
  W04: { id: 'W04', name: '深海龙', element: '水', rarity: 'R', atk: 20, def: 16, source: 'W03进化', evolveTo: null, evolveLevel: null },
  W05: { id: 'W05', name: '沧海鲸', element: '水', rarity: 'SSR', atk: 24, def: 27, source: '高级蛋', evolveTo: null, evolveLevel: null },

  // —— 草系 ——
  G01: { id: 'G01', name: '嫩芽', element: '草', rarity: 'N', atk: 9, def: 13, source: '普通蛋', evolveTo: 'G02', evolveLevel: 10 },
  G02: { id: 'G02', name: '藤蔓兽', element: '草', rarity: 'R', atk: 15, def: 21, source: 'G01进化', evolveTo: null, evolveLevel: null },
  G03: { id: 'G03', name: '种子', element: '草', rarity: 'N', atk: 13, def: 9, source: '普通蛋', evolveTo: 'G04', evolveLevel: 12 },
  G04: { id: 'G04', name: '花精灵', element: '草', rarity: 'R', atk: 21, def: 15, source: 'G03进化', evolveTo: null, evolveLevel: null },
  G05: { id: 'G05', name: '古木树王', element: '草', rarity: 'SSR', atk: 23, def: 28, source: '高级蛋', evolveTo: null, evolveLevel: null },

  // —— 光系 ——
  L01: { id: 'L01', name: '星光', element: '光', rarity: 'N', atk: 13, def: 11, source: '普通蛋', evolveTo: 'L02', evolveLevel: 10 },
  L02: { id: 'L02', name: '光辉狮', element: '光', rarity: 'R', atk: 21, def: 18, source: 'L01进化', evolveTo: null, evolveLevel: null },
  L03: { id: 'L03', name: '微光', element: '光', rarity: 'N', atk: 11, def: 13, source: '普通蛋', evolveTo: 'L04', evolveLevel: 12 },
  L04: { id: 'L04', name: '圣翼鸟', element: '光', rarity: 'R', atk: 18, def: 21, source: 'L03进化', evolveTo: null, evolveLevel: null },
  L05: { id: 'L05', name: '耀日神使', element: '光', rarity: 'SSR', atk: 27, def: 25, source: '高级蛋', evolveTo: null, evolveLevel: null },
}

// 普通蛋可抽取的 8 只 N 级初始形态
export const NORMAL_EGG_POOL = ['F01', 'F03', 'W01', 'W03', 'G01', 'G03', 'L01', 'L03']

// 高级蛋可抽取的 SSR 级宠物（4 只）
export const RARE_EGG_POOL = ['F05', 'W05', 'G05', 'L05']
