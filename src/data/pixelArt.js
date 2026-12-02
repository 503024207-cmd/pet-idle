/**
 * 20 只宠物的像素图数据
 *
 * 格式：16 行 × 16 列字符串数组
 * 字符含义：
 *   '.' 透明
 *   'b' 主体色 base
 *   's' 阴影色 shade
 *   'l' 高光色 light
 *   'e' 眼睛 eye
 *   'a' 点缀色 accent
 *
 * 每只宠物配一套调色板，保证同系别色调统一、不同物种轮廓可辨。
 * 纯 CSS 渲染，不依赖任何图片素材与外部字体。
 */

// 系别基色
export const ELEMENT_COLORS = {
  火: '#d9534f',
  水: '#4a90d9',
  草: '#5cb85c',
  光: '#f0c040',
}

// 各宠物调色板
const P = {
  // —— 火系 ——
  fire: { base: '#e2593f', shade: '#a8341f', light: '#ff9d7a', eye: '#2b2136', accent: '#ffcc55' },
  fireDeep: { base: '#c8442c', shade: '#8a2318', light: '#ff8a66', eye: '#2b2136', accent: '#ffb03a' },
  fireGold: { base: '#e86a2a', shade: '#a8381a', light: '#ffb45c', eye: '#2b2136', accent: '#ffe066' },
  // —— 水系 ——
  water: { base: '#4a9de0', shade: '#2a6394', light: '#9fd4ff', eye: '#1a2a3a', accent: '#c8f0ff' },
  waterDeep: { base: '#3a7fc0', shade: '#1f4d7a', light: '#8ac4f0', eye: '#1a2a3a', accent: '#b0e0ff' },
  waterTeal: { base: '#3a9ab0', shade: '#1f5f75', light: '#8adcec', eye: '#1a2a3a', accent: '#c0f4ff' },
  // —— 草系 ——
  grass: { base: '#5cb85c', shade: '#2e7a2e', light: '#a8e88a', eye: '#1f2a1f', accent: '#e8f070' },
  grassDeep: { base: '#4a9c4a', shade: '#245f24', light: '#94d878', eye: '#1f2a1f', accent: '#d8e860' },
  grassOlive: { base: '#7aa84a', shade: '#4a6a24', light: '#c0d890', eye: '#2a2a1f', accent: '#f0e080' },
  // —— 光系 ——
  light: { base: '#f0c040', shade: '#b08210', light: '#fff0a0', eye: '#3a2a10', accent: '#ffffff' },
  lightWhite: { base: '#f5e6a8', shade: '#c0a860', light: '#ffffff', eye: '#5a4a20', accent: '#fffbe0' },
  lightRose: { base: '#f0b860', shade: '#b07a20', light: '#ffe8b0', eye: '#4a3010', accent: '#ffffff' },
}

/**
 * 像素图：16×16
 * 统一构图：主体居中、下方留 1~2 行地面阴影、眼睛在中上部
 */
export const PIXEL_ART = {
  // ============ 火系 ============
  // F01 小焰：小巧的火焰团，头顶三簇火苗
  F01: {
    palette: P.fire,
    pixels: [
      '................',
      '......a.........',
      '.....aba........',
      '....abb.a.......',
      '...abb.aaba.....',
      '..abbbbbabb.....',
      '..bbbllbbbb.....',
      '..bbbeebbbb.....',
      '..bbbbbbbbb.....',
      '..sbbbbbbbs.....',
      '...sbbbbbs......',
      '....sbbbs.......',
      '.....sss........',
      '................',
      '................',
      '................',
    ],
  },
  // F02 炎狼：四足兽形，竖耳
  F02: {
    palette: P.fireDeep,
    pixels: [
      '................',
      '..a..........a..',
      '..aa........aa..',
      '..aba......aba..',
      '..abba....abba..',
      '...abbbbbbbba...',
      '...bllbbbbbllb..',
      '...beebbbbebbb..',
      '...bbbbbbbbsbb..',
      '..bbbbbbbbbbbb..',
      '..bbbbbbbbbbbs..',
      '..sbbbbbbbbbs...',
      '..sbb..ss..bb...',
      '..ss...ss..ss...',
      '................',
      '................',
    ],
  },
  // F03 火花：圆润小鸟，双翼张开
  F03: {
    palette: P.fireGold,
    pixels: [
      '................',
      '.......a........',
      '......aba.......',
      '..a..abbba..a...',
      '..aa.abbba.aa...',
      '..aba.bbbb.aba..',
      '..abbabbbbabba..',
      '..bbbblllbbbbb..',
      '..bbbbbeebbbbb..',
      '..bbbbbbbbbbbb..',
      '...sbbbbbbbs....',
      '....sbbbbbs.....',
      '.....sbbbs......',
      '......sss.......',
      '................',
      '................',
    ],
  },
  // F04 烈雀：锐利鸟形，尖喙长尾
  F04: {
    palette: P.fireDeep,
    pixels: [
      '................',
      '..........a.....',
      '.........aba....',
      '....a...abbba...',
      '...aa..abbbbba..',
      '...aba.abbbbba..',
      '...abbaabbbbeb..',
      '...abbbbbbbebba.',
      '....bbbbbbbbbba.',
      '....bbbbbbbbbb..',
      '.....sbbbbbbbs..',
      '......sbbbbbs...',
      '.......sbbbs....',
      '........sss.....',
      '................',
      '................',
    ],
  },
  // F05 赤焰麒麟：体型最大的神兽，头生双角
  F05: {
    palette: P.fireGold,
    pixels: [
      '..a..........a..',
      '..aa........aa..',
      '..aba......aba..',
      '..abba....abba..',
      '...abbbbbbbba...',
      '...blbbbbbbblb..',
      '..bbebbbbbbbebb.',
      '..bbbbbbbbbbbbb.',
      '..bbbbbbbbbbbbb.',
      '.abbbbbbbbbbbbba',
      '.aabbbbbbbbbbaa.',
      '..sbbbbbbbbbs...',
      '..sbb.ss.ss.bb..',
      '..ss..ss.ss.ss..',
      '................',
      '................',
    ],
  },

  // ============ 水系 ============
  // W01 水滴：圆润水滴形，顶部尖
  W01: {
    palette: P.water,
    pixels: [
      '................',
      '.......a........',
      '......aba.......',
      '......abba......',
      '.....abbbba.....',
      '....abbbbbba....',
      '...abbllbbbba...',
      '...bbbeebbbbb...',
      '...bbbbbbbbbb...',
      '...bbbbbbbbbs...',
      '....sbbbbbbs....',
      '.....sbbbs......',
      '......sss.......',
      '................',
      '................',
      '................',
    ],
  },
  // W02 潮汐蟹：横向宽身，双侧大螯
  W02: {
    palette: P.waterDeep,
    pixels: [
      '................',
      '................',
      '..aa........aa..',
      '.abba......abba.',
      '.abbba....abbba.',
      '..abbabbbbabbas.',
      '...abbbbbbbba...',      '...bbllbbbllbb..',
      '...bbeebbeebbb..',
      '...bbbbbbbbbbb..',
      '..abbbbbbbbbbba.',
      '..asbbbbbbbbbsa.',
      '...ss.ss.ss.ss..',
      '................',
      '................',
      '................',
    ],
  },
  // W03 泡泡：一串圆泡组成的软体
  W03: {
    palette: P.waterTeal,
    pixels: [
      '................',
      '......aaa.......',
      '.....abbba......',
      '....abllbba.....',
      '....bblebba.....',
      '....abbbbba.....',
      '..a..abbba..a...',
      '.aba..bbb..aba..',
      'abbba.bbb.abbba.',
      'abllbabbbabllba.',
      'bblebbbbbbblebbs',
      '.abbbbbbbbbbbbs.',
      '..sbbbbbbbbbs...',
      '...sssbbbsss....',
      '................',
      '................',
    ],
  },
  // W04 深海龙：细长龙形，背鳍
  W04: {
    palette: P.waterDeep,
    pixels: [
      '................',
      '....a...........',
      '...aba..........',
      '..abbba.........',
      '..abebba........',
      '..abbbbba.......',
      '...abbbbba......',
      '....abbbbba.....',
      '.....abbbbba....',
      '......abbbbba...',
      '.......abbbbba..',
      '........abbbba..',
      '..ss.....sbbbs..',
      '..ss......sss...',
      '................',
      '................',
    ],
  },
  // W05 沧海鲸：超大圆润身躯，头顶喷水
  W05: {
    palette: P.water,
    pixels: [
      '.......a........',
      '......a.a.......',
      '.......a........',
      '................',
      '...abbbbbbbba...',
      '..abllbbbbbbba..',
      '.abbbeebbbbbbba.',
      '.abbbbbbbbbbbba.',
      '.abbbbbbbbbbbbb.',
      'aabbbbbbbbbbbbaa',
      'asbbbbbbbbbbbsa.',
      '.ssbbbbbbbbbss..',
      '..sssssssssss...',
      '................',
      '................',
      '................',
    ],
  },

  // ============ 草系 ============
  // G01 嫩芽：小芽，两片叶子
  G01: {
    palette: P.grass,
    pixels: [
      '................',
      '....a......a....',
      '...aba....aba...',
      '...abba..abba...',
      '....abbaabba....',
      '.....abbbba.....',
      '......bbbb......',
      '.....bbbbbb.....',
      '....bblllbbb....',
      '....bbeebbbb....',
      '....bbbbbbbb....',
      '.....sbbbbs.....',
      '......ssss......',
      '................',
      '................',
      '................',
    ],
  },
  // G02 藤蔓兽：粗壮身躯，缠绕藤蔓
  G02: {
    palette: P.grassDeep,
    pixels: [
      '................',
      '...a........a...',
      '..aba......aba..',
      '..abba....abba..',
      '...abbbbbbbba...',
      '...bbllbbbbbb...',
      '..bbbeebbbbebb..',
      '..bbbbbbbbbbbb..',
      '..abbbbbbbbbba..',
      '.aabbbbbbbbbbaa.',
      '..sbbbbbbbbbs...',
      '...sbbbbbbbs....',
      '..ss.ss..ss.ss..',
      '..ss.ss..ss.ss..',
      '................',
      '................',
    ],
  },
  // G03 种子：圆种子上顶一根芽
  G03: {
    palette: P.grassOlive,
    pixels: [
      '................',
      '.......a........',
      '......aba.......',
      '.......a........',
      '.....abbba......',
      '....abbbbba.....',
      '...abbllbbba....',
      '...bbbeebbbb....',
      '...bbbbbbbbb....',
      '...bbbbbbbbbs...',
      '....sbbbbbbs....',
      '.....sbbbbs.....',
      '......ssss......',
      '................',
      '................',
      '................',
    ],
  },
  // G04 花精灵：人形小精灵，头顶花朵
  G04: {
    palette: P.grass,
    pixels: [
      '......a.a.......',
      '.....aabaa......',
      '......a.a.......',
      '................',
      '....aabbbbaa....',
      '...ablllbbba....',
      '...abbebbbbb....',
      '....bbbbbbb.....',
      '...abbbbbbba....',
      '..aabbbbbbbaa...',
      '..ab.sbbbs.ba...',
      '..ab..sss..ba...',
      '..a...s.s...a...',
      '......s.s.......',
      '................',
      '................',
    ],
  },
  // G05 古木树王：巨大树形，粗壮树干
  G05: {
    palette: P.grassOlive,
    pixels: [
      '...aa....aa.....',
      '..abbba.abbba...',
      '.abllbbabbbbba..',
      '.abbbbbbbbbbba..',
      '..abbbbbbbbbba..',
      '...abbbbbbbba...',
      '....abbbbbba....',
      '.....sbbbs......',
      '.....sbbbs......',
      '....asbbbsa.....',
      '....abbbbba.....',
      '...aabbbbbaa....',
      '...abbbbbbba....',
      '..sss....sss....',
      '................',
      '................',
    ],
  },

  // ============ 光系 ============
  // L01 星光：五角星形
  L01: {
    palette: P.light,
    pixels: [
      '................',
      '.......a........',
      '......aaa.......',
      '......aba.......',
      '.....abbba......',
      '..aaabbbbbaaa...',
      '.abbbbbbbbbbba..',
      '..abblbbbblba...',
      '...abbbbbbba....',
      '....bbebebb.....',
      '...abbbbbbba....',
      '..abbb..bbbba...',
      '..abb....bbba...',
      '..ss......ss....',
      '................',
      '................',
    ],
  },
  // L02 光辉狮：鬃毛环绕的狮形
  L02: {
    palette: P.lightRose,
    pixels: [
      '..a..a....a..a..',
      '..aa.aa..aa.aa..',
      '..abbbbbbbbbba..',
      '.abbbbbbbbbbbba.',
      '.abblbbbbbbblba.',
      '.abbebbbbbbbeba.',
      '.abbbbbbbbbbbba.',
      '..abbbbbbbbbba..',
      '...sbbbbbbbbs...',
      '....sbbbbbbs....',
      '...abbbbbbbba...',
      '..aabbbbbbbbaa..',
      '..ss.bb..bb.ss..',
      '.....ss..ss.....',
      '................',
      '................',
    ],
  },
  // L03 微光：细小的光点生命
  L03: {
    palette: P.lightWhite,
    pixels: [
      '................',
      '.......a........',
      '......aaa.......',
      '.....aabaa......',
      '....aabbbaa.....',
      '....abbbbba.....',
      '...ablllbbba....',
      '...abbebbbba....',
      '...abbbbbbba....',
      '....abbbbba.....',
      '.....abbba......',
      '......aba.......',
      '.......a........',
      '................',
      '................',
      '................',
    ],
  },
  // L04 圣翼鸟：大型鸟形，展开双翼
  L04: {
    palette: P.light,
    pixels: [
      '................',
      '.......a........',
      '..a...aba...a...',
      '..aa.abbba.aa...',
      '..abaabbbbaaba..',
      '..abbabbbbabba..',
      '..abbblbblbbba..',
      '..bbbbbeebbbbb..',
      '...bbbbbbbbbb...',
      '....sbbbbbbbs...',
      '.....sbbbbbs....',
      '......sbbbs.....',
      '.......sss......',
      '................',
      '................',
      '................',
    ],
  },
  // L05 耀日神使：环绕光环的人形神使
  L05: {
    palette: P.lightRose,
    pixels: [
      '...a.a.a.a.a....',
      '..aaaaaaaaaaa...',
      '...a.aaaaa.a....',
      '................',
      '....aabbbbaa....',
      '...ablllbbbba...',
      '...abbebbbbba...',
      '....bbbbbbbb....',
      '...abbbbbbbba...',
      '..aabbbbbbbbaa..',
      '..ab.bbbbbb.ba..',
      '..a..sbbbbs..a..',
      '.....s.s.s......',
      '.....s...s......',
      '................',
      '................',
    ],
  },

  // 兜底：未知宠物显示为简单方块
  __fallback: {
    palette: { base: '#888', shade: '#555', light: '#bbb', eye: '#222', accent: '#ddd' },
    pixels: [
      '................',
      '................',
      '................',
      '....bbbbbbbb....',
      '....bbbbbbbb....',
      '....bbllllbb....',
      '....bbllllbb....',
      '....bbbbbbbb....',
      '....bbeebbbb....',
      '....bbeebbbb....',
      '....bbbbbbbb....',
      '....sbbbbbbs....',
      '....ssssssss....',
      '................',
      '................',
      '................',
    ],
  },
}
