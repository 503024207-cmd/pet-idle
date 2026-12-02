import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 读取部署仓库名，用于 GitHub Pages 子路径
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]
const base = repo ? `/${repo}/` : '/'

// Vite 配置：启用 Vue 单文件组件编译插件，并按部署仓库设置 base
export default defineConfig({
  base,
  plugins: [vue()],
})
