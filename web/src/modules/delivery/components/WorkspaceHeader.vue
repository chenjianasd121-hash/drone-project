<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useSessionStore } from '@/modules/delivery/stores/session'
import { fidelityApi } from '@/modules/delivery/api/fidelity'
import { useNavigationIndicator } from '@/modules/delivery/composables/useNavigationIndicator'
import OpsNotificationsDrawer from '@/modules/delivery/components/OpsNotificationsDrawer.vue'
import UserLogoutDialog from '@/modules/delivery/components/UserLogoutDialog.vue'

const props = withDefaults(defineProps<{ role?: 'USER' | 'OPERATOR' }>(), { role: 'USER' })
const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const header = ref<HTMLElement>()
const navigation = ref<HTMLElement>()
const indicator = ref<HTMLElement>()
const notificationButton = ref<HTMLButtonElement>()
const logoutDialog = ref<InstanceType<typeof UserLogoutDialog>>()
const notificationsOpen = ref(false)
const headerHeight = ref(102)
let observer: ResizeObserver | undefined
function syncHeaderHeight() {
  if (!header.value) return
  const height = header.value.getBoundingClientRect().height
  headerHeight.value = height
  header.value.parentElement?.style.setProperty('--workspace-header-height', `${height}px`)
}
onMounted(() => {
  observer = new ResizeObserver(syncHeaderHeight)
  if (header.value) observer.observe(header.value)
  syncHeaderHeight()
})
onBeforeUnmount(() => observer?.disconnect())
const operator = computed(() => props.role === 'OPERATOR')
const signedIn = computed(() => session.role === props.role)
watch(
  () => route.query.drawer,
  (drawer) => {
    if (operator.value) notificationsOpen.value = drawer === 'notifications'
  },
  { immediate: true },
)
const notificationPage = computed(() => (operator.value ? 'ops-notifications' : 'user-notifications'))
const unreadCount = computed(() => fidelityApi.notificationCount(notificationPage.value))
const menu = computed(() =>
  operator.value
    ? [
        ['首页', '/ops'],
        ['运营工作台', '/ops/workbench'],
        ['订单调度', '/ops/orders'],
        ['任务监控', '/ops/missions'],
        ['异常处置', '/ops/exceptions'],
      ]
    : [
        ['首页', '/'],
        ['我要寄件', '/user/send'],
        ['配送追踪', '/user/orders'],
        ['服务站点', '/user/stations'],
        ['关于我们', '/about'],
      ],
)
function current(path: string) {
  if (path === '/' || path === '/ops') return route.path === path
  return route.path === path || route.path.startsWith(`${path}/`)
}
const activePath = computed(() => menu.value.find(([, path]) => current(path!))?.[1])
const indicatorScope = computed(() => `${props.role}:${session.identity?.id ?? 'guest'}`)
const indicatorStyle = useNavigationIndicator(navigation, indicator, activePath, indicatorScope)
async function navigate(path: string) {
  if (!signedIn.value && route.path === '/' && ['/user/send', '/user/orders'].includes(path)) {
    return router.replace({
      path: '/',
      query: { dialog: path === '/user/send' ? 'send-login' : 'order-login' },
    })
  }
  try {
    await router.push(path)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (
      /does not provide an export named|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(
        message,
      )
    ) {
      // Failed ESM imports stay cached in this document, even after a source fix.
      // Retry only this explicit navigation; initial page loads never reload in a loop.
      window.location.assign(router.resolve(path).href)
      return
    }
    console.error('Workspace navigation failed', error)
    ElMessage.error('页面打开失败，请稍后重试')
  }
}
function logout() {
  logoutDialog.value?.open()
}

function toggleNotifications() {
  if (!operator.value) {
    void navigate('/user/profile?section=notifications')
    return
  }
  notificationsOpen.value = !notificationsOpen.value
}

async function closeNotifications() {
  notificationsOpen.value = false
  if (route.query.drawer === 'notifications') {
    const { drawer: _drawer, ...query } = route.query
    await router.replace({ path: route.path, query })
  }
  await nextTick()
  notificationButton.value?.focus({ preventScroll: true })
}

async function confirmLogout() {
  session.logout()
  await router.push(operator.value ? '/ops/login' : '/login')
}
</script>

<template>
  <header ref="header" class="workspace-header" :data-workspace-header="role">
    <RouterLink class="workspace-brand" :to="operator ? '/ops' : '/'" aria-label="云翼乡递首页">
      <img class="app-logo" src="/logo.png" alt="云翼乡递 · 让物流飞进乡村" />
    </RouterLink>
    <nav ref="navigation" class="workspace-nav" :aria-label="operator ? '运营主导航' : '主导航'">
      <button
        v-for="[label, path] in menu"
        :key="path"
        type="button"
        :class="{ current: current(path!) }"
        :aria-current="current(path!) ? 'page' : undefined"
        @click="navigate(path!)"
      >
        {{ label }}
      </button>
      <span ref="indicator" class="workspace-indicator" :style="indicatorStyle" aria-hidden="true" />
    </nav>
    <div v-if="signedIn" class="workspace-account">
      <button v-if="!operator" class="workspace-person" type="button" @click="navigate('/user/profile')">
        <img class="workspace-avatar" src="/delivery-assets/user-send/avatar-user.png" alt="" />
        <span>{{ session.identity?.name }}</span>
        <img class="workspace-chevron" src="/delivery-assets/user-send/chevron-down.svg" alt="" />
      </button>
      <div v-else class="workspace-person">
        <img class="workspace-avatar" src="/delivery-assets/ops-workbench/operator-avatar.png" alt="" />
        <span>{{ session.identity?.name }}</span>
      </div>
      <span v-if="operator" class="workspace-role">调度运营</span>
      <span class="workspace-divider" aria-hidden="true" />
      <button
        ref="notificationButton"
        class="workspace-notification"
        type="button"
        :aria-label="`消息通知，${unreadCount} 条未读`"
        :aria-expanded="operator ? notificationsOpen : undefined"
        :aria-controls="operator ? 'notifications-drawer' : undefined"
        title="消息通知"
        @click="toggleNotifications"
      >
        <img src="/delivery-assets/ops-workbench-notifications/notification-bell.svg" alt="" />
        <span v-if="unreadCount" aria-hidden="true">{{ unreadCount }}</span>
      </button>
      <span class="workspace-divider" aria-hidden="true" />
      <button class="workspace-logout" type="button" @click="logout">
        <img v-if="!operator" src="/delivery-assets/user-send/logout.svg" alt="" />
        <span>退出登录</span>
      </button>
    </div>
    <div v-else class="workspace-account workspace-guest">
      <RouterLink :to="operator ? '/ops/login' : '/login'">登录</RouterLink>
      <span class="workspace-divider" aria-hidden="true" />
      <RouterLink :to="operator ? '/register?role=operator' : '/register'">注册</RouterLink>
    </div>
    <UserLogoutDialog ref="logoutDialog" :role="role" @confirm="confirmLogout" />
    <OpsNotificationsDrawer
      v-if="operator"
      :open="notificationsOpen"
      :top="headerHeight"
      @close="closeNotifications"
    />
  </header>
</template>

<style scoped>
.workspace-header {
  --header-accent: #ff4b14;
  box-sizing: border-box;
  height: 102px;
  width: 100%;
  display: flex;
  align-items: center;
  padding: 0 2.412698vw;
  color: #11131c;
  background: #fdfdfe;
  border-bottom: 1px solid #e6ebf3;
  box-shadow: 0 2px 5px #33526f20;
  font-family: 'Noto Sans SC', 'Microsoft YaHei', sans-serif;
  font-size: 18px;
  line-height: 28px;
  position: relative;
  z-index: 2;
  flex-shrink: 0;
}
.workspace-header * {
  box-sizing: border-box;
  letter-spacing: 0;
}
.workspace-header button,
.workspace-header a {
  font: inherit;
  color: inherit;
  text-decoration: none;
}
.workspace-header button {
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
}
.workspace-header :is(button, a):focus-visible {
  outline: 2px solid #ff915b;
  outline-offset: 4px;
}
.workspace-header img {
  display: block;
  object-fit: contain;
  max-width: 100%;
  flex-shrink: 0;
}
.workspace-brand {
  width: 250px;
  flex: 0 0 250px;
}
.workspace-brand img {
  width: 100%;
  height: auto;
}
.workspace-nav {
  position: relative;
  display: flex;
  align-self: stretch;
  justify-content: space-between;
  flex: 1;
  min-width: 0;
  gap: 25px;
  margin-left: 12.15vw;
  margin-right: 9.25vw;
  font-size: 19px;
  font-weight: 550;
}
.workspace-nav button {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-top: 0;
  white-space: nowrap;
}
.workspace-nav button.current {
  color: var(--header-accent);
}
.workspace-indicator {
  height: 3px;
  background: #ff4b16;
  position: absolute;
  bottom: 14px;
  left: 0;
  border-radius: 3px;
  pointer-events: none;
}
.workspace-account {
  display: flex;
  align-items: center;
  gap: 18px;
  flex-shrink: 0;
  white-space: nowrap;
}
.workspace-header .workspace-person {
  display: flex;
  align-items: center;
  gap: 14px;
  font-weight: 600;
}
.workspace-avatar {
  width: 46px;
  height: 46px;
  border-radius: 50%;
}
.workspace-chevron {
  width: 18px;
  height: 18px;
}
.workspace-divider {
  width: 1px;
  height: 23px;
  background: #cbd1dc;
}
.workspace-header .workspace-logout {
  display: flex;
  align-items: center;
  gap: 8px;
  color: inherit;
  font-size: 15px;
  font-weight: 500;
}
.workspace-logout img {
  width: 28px;
  height: 28px;
}
.workspace-guest {
  min-width: 184px;
  justify-content: flex-end;
}
.workspace-guest a {
  transition: color 160ms ease;
}
.workspace-guest a:hover,
.workspace-guest a:focus-visible {
  color: var(--header-accent);
}
.workspace-guest a:focus-visible {
  outline: 2px solid var(--header-accent);
  outline-offset: 4px;
}
.workspace-role {
  color: var(--header-accent);
  font-size: 14px;
  line-height: 1.45;
  border: 1px solid #ff825b;
  border-radius: 4px;
  padding: 3px 9px;
}
.workspace-notification {
  position: relative;
  display: grid;
  place-items: center;
  width: 53px;
  height: 38px;
}
.workspace-notification img {
  width: 29px;
  height: 29px;
}
.workspace-notification span {
  position: absolute;
  display: grid;
  place-items: center;
  text-align: center;
  right: 5px;
  top: -3px;
  min-width: 19px;
  height: 19px;
  border-radius: 50%;
  background: var(--header-accent);
  color: white;
  font:
    13px/19px Arial,
    sans-serif;
}
@media (max-width: 1700px) {
  .workspace-nav {
    margin-inline: 5vw 4vw;
    gap: 20px;
  }
}
@media (max-width: 1450px) {
  .workspace-nav {
    margin-inline: 3vw;
    gap: 18px;
    font-size: 17px;
  }
  .workspace-account {
    gap: 12px;
  }
}
@media (max-width: 1200px) {
  .workspace-header {
    height: auto;
    min-height: 102px;
    flex-wrap: wrap;
    justify-content: space-between;
    padding-top: 12px;
  }
  .workspace-nav {
    order: 3;
    flex-basis: 100%;
    height: 54px;
    margin: 6px 0 0;
  }
  .workspace-indicator {
    bottom: 7px;
  }
}
@media (max-width: 650px) {
  .workspace-header {
    padding: 12px 16px 0;
    gap: 12px;
    font-size: 14px;
  }
  .workspace-brand {
    width: 205px;
    flex-basis: 205px;
  }
  .workspace-account {
    gap: 10px;
    margin-left: auto;
  }
  .workspace-avatar {
    width: 34px;
    height: 34px;
  }
  .workspace-header .workspace-person {
    gap: 7px;
  }
  .workspace-chevron {
    width: 12px;
    height: 12px;
  }
  .workspace-logout img {
    width: 20px;
    height: 20px;
  }
  .workspace-role {
    font-size: 11px;
    padding: 2px 5px;
  }
  .workspace-notification {
    width: 32px;
  }
  .workspace-notification span {
    right: -2px;
  }
  .workspace-nav {
    gap: 12px;
    font-size: 13px;
    height: 48px;
  }
  .workspace-guest {
    min-width: 0;
  }
}
</style>
