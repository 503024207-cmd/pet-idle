# pet-idle 放置宠物养成游戏

Vue 3 + Vite 编写的单人离线放置游戏：放置产出金币 → 孵蛋获得宠物 → 喂食升级 → 等级达标进化 → 编队自动战斗 → 收集 20 只图鉴。

无后端、无数据库、无登录、无联网对战、无付费。

## 本地运行

```bash
npm install
npm run dev
```

打开终端显示的地址（默认 http://localhost:5173/）。

## 构建

```bash
npm run build
```

产物在 `dist/` 目录。

## 技术栈（规格固定）

- Vue 3 + Vite
- 原生 JavaScript，不使用 TypeScript
- 不装路由库、不装状态管理库、不装 UI 组件库
- 存档：`localStorage`，键名 `pet_idle_save_v1`
- 样式：原生 CSS，写在各组件的 `scoped style` 中

## 目录结构

```
index.html / package.json / vite.config.js
src/main.js / src/App.vue / src/styles.css
src/data/pets.js            20 只宠物配置
src/data/battles.js         区域、克制关系、奖励
src/composables/useGame.js  状态、存档、养成操作
src/composables/useIdle.js  放置计时、离线结算
src/composables/useBattle.js 战斗逻辑
src/components/TopBar.vue / PetCard.vue / PetSprite.vue / ProgressBar.vue / BattleLog.vue
src/views/CampView.vue / TeamView.vue / HatchView.vue / ExploreView.vue / DexView.vue
```

## 数值与规则

以下数值严格遵循项目规格，**未做任何改动**：

- 升级经验 `expToNext(L) = 100 + 10 × L`
- 放置产出 `baseRate = 20 + 所有宠物等级之和 × 2`（金币/分钟）
- 离线结算上限严格 8 小时（480 分钟），超出不计
- 普通蛋 100 金币（8 只 N 级等概率）；高级蛋 500 金币（N 级 80% / SSR 20%）
- 食物 20 金币 = +50 经验；训练 100 金币 = 攻击或防御 +1
- 重复宠物自动转 30 碎片；100 碎片兑换任意已解锁的 N 级宠物
- 伤害 `max(1, 攻击 × 技能倍率 × 克制系数 - 防御 × 0.5)`；技能倍率 普攻 1.0 / 大招 1.5
- 克制：火克草、草克水、水克火，光系中立；克制 1.5 / 被克 0.75 / 中立 1.0
- 失败无惩罚，可立刻重试；离线不自动战斗，只结算放置收益

## 战斗补充规则（已确认）

规格第五节只给出了伤害公式与区域表，以下三项是战斗运行所必需、但规格未定义的数值，现已确认并固化：

| 项目 | 确定值 |
| --- | --- |
| HP 公式 | `HP(L) = 100 + 10 × L`，我方与敌人共用 |
| 敌人系别 | 火 / 水 / 草 / 光 四系等概率随机 |
| 大招时机 | 我方每 3 回合释放 1 次大招（1.5 倍），其余普攻；敌人只普攻 |

## 属性成长（已确认）

**升级不提升攻击与防御。** 宠物属性成长只来自两处，均为规格内既有设定：

- **进化换形态**：基础攻击/防御随形态提升（见第六节宠物表）
- **训练**：100 金币 = 攻击或防御 +1

等级只影响放置产出（`20 + 等级和 × 2`）与战斗中的 HP（`100 + 10 × L`）。这样不会引入第五节以外的数值设定。

## 在线试玩

**https://503024207-cmd.github.io/pet-idle/**

## 部署到 GitHub Pages

本仓库已配置 `.github/workflows/deploy.yml`：推送到 `main` 分支会自动构建并部署。

- 仓库：https://github.com/503024207-cmd/pet-idle
- Pages 设置：Settings → Pages → Build and deployment → Source 选 **GitHub Actions**
- 首次部署需在仓库设置里启用 GitHub Actions 作为 Pages 来源

本地推送命令：

```bash
git add .
git commit -m "更新 pet-idle"
git push origin main
```
