# pet-idle 放置宠物养成游戏

Vue 3 + Vite 编写的单人离线放置游戏，无后端、无登录、无联网对战、无付费。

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

## 部署到 GitHub Pages

1. 在 GitHub 新建一个仓库（例如 `pet-idle`）。
2. 在仓库 Settings → Pages → Build and deployment 中，Source 选择 **GitHub Actions**。
3. 在本地安装 Git，然后把项目推送到该仓库的 `main` 分支：

```bash
git init
git add .
git commit -m "初始化 pet-idle"
git remote add origin https://github.com/你的用户名/pet-idle.git
git push -u origin main
```

4. 推送后 `.github/workflows/deploy.yml` 会自动构建并部署。
5. 部署完成后，访问地址格式为：`https://你的用户名.github.io/pet-idle/`

## 数值与规则

所有数值严格遵循项目规格：升级经验 `100 + 10×L`；放置产出 `20 + 等级和×2` 金币/分钟；离线结算最多 8 小时；普通蛋 100 金币、高级蛋 500 金币；战斗伤害 `max(1, 攻击×技能倍率×克制系数 - 防御×0.5)`。存档使用浏览器 `localStorage`，键名 `pet_idle_save_v1`。
