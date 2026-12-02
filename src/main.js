import { createApp } from 'vue'
import App from './App.vue'
import './styles.css'
import { loadGame, saveGame } from './composables/useGame.js'
import { startIdle } from './composables/useIdle.js'

// 1. 先恢复存档，再结算离线收益并启动放置计时
loadGame()
const stopIdle = startIdle()

// 2. 创建应用实例并挂载
createApp(App).mount('#app')

// 3. 每 5 秒自动保存一次
const saveTimer = setInterval(saveGame, 5000)

// 4. 关页面前保存
window.addEventListener('beforeunload', saveGame)

// 5. 切到后台/关闭标签时也保存（手机浏览器常不触发 beforeunload）
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') saveGame()
})

// 6. 开发环境热更新时清理定时器，避免重复计时
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    clearInterval(saveTimer)
    stopIdle()
  })
}
