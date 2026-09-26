import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useSessionStore } from '@/stores/session'
import App from './App.vue'
import { router } from './router'
import './styles/prototypes.css'
import './styles/base.css'
import './styles/element-plus.css'
import './styles/admin-density.css'
import './styles/admin-controls.css'
import './styles/branding.css'
import './modules/delivery/styles/tokens.css'
import './modules/delivery/styles/base.css'
import './modules/delivery/styles/element-plus.css'
import './modules/delivery/styles/workspace-layout.css'
import 'element-plus/theme-chalk/el-message.css'
import 'element-plus/theme-chalk/el-message-box.css'
import { installScreenshotSanitizer } from './config/presentation'

const app = createApp(App).use(createPinia())
const session = useSessionStore()
watch(
  () => session.invalidations,
  () => {
    const route = router.currentRoute.value
    if (!route.meta.roles) return
    ElMessage.warning('登录已失效，请重新登录')
    void router.replace({
      path: route.path.startsWith('/admin')
        ? '/admin/login'
        : route.path.startsWith('/ops')
          ? '/ops/login'
          : '/login',
      query: { redirect: route.fullPath },
    })
  },
)
app.use(router).mount('#app')
installScreenshotSanitizer()
