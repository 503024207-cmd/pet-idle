import { createApp } from 'vue'
import App from './App.vue'
import './styles.css'
import { loadGame, saveGame } from './composables/useGame'
import { startIdle } from './composables/useIdle'

// 页面加载时先恢复存档，再挂载应用
loadGame()

// 页面加载时结算离线收益并启动放置计时
startIdle()

// 创建应用实例并挂载到页面
createApp(App).mount('#app')

// 每 5 秒自动保存一次
setInterval(saveGame, 5000)

// 页面关闭或刷新前立即保存
window.addEventListener('beforeunload', saveGame)
