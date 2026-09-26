<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useWorkspaceStore } from '@/stores/workspace'

const route = useRoute()
const router = useRouter()
const workspace = useWorkspaceStore()
const activePage = computed(() => {
  const id = String(route.meta.pageId || 'overview')
  if (id.startsWith('settings-')) return 'settings-basic'
  return { applications: 'operators', 'agent-health': 'agents', 'node-inspection': 'nodes' }[id] || id
})
const home = { id: 'overview', label: '总览', icon: '/assets/2d3069eacdd7ec96.svg' }
const groups = [
  {
    label: '账号与权限',
    items: [
      { id: 'users', label: '普通用户管理', icon: '/assets/6282b6a2164256f7.svg' },
      { id: 'operators', label: '调度运营管理', icon: '/assets/cfdd2d4bdcc00be3.svg' },
      { id: 'roles', label: '角色权限管理', icon: '/assets/c6fbb05faff91b9d.svg' },
    ],
  },
  {
    label: '设备与资源',
    items: [
      { id: 'drones', label: '无人机设备', icon: '/assets/fa0fe569d0a1ddd5.svg' },
      { id: 'agents', label: 'Agent 管理', icon: '/assets/ceb0504d860073ff.svg' },
      { id: 'stations', label: '配送站管理', icon: '/assets/860e42f5ddb1effa.svg' },
      { id: 'nodes', label: '收货节点管理', icon: '/assets/69f52d2527b06ac5.svg' },
    ],
  },
  {
    label: '任务与审计',
    items: [
      { id: 'missions', label: 'Mission 管理', icon: '/assets/1e4c732a73efa208.svg' },
      { id: 'logs', label: '系统日志', icon: '/assets/6ef4b6d0bcb29cff.svg' },
    ],
  },
  {
    label: '系统配置',
    items: [{ id: 'settings-basic', label: '系统设置', icon: '/assets/78503ff1d0855060.svg' }],
  },
]
function navigate(id: string) {
  workspace.close()
  void router.push(`/admin/${id}`)
}
</script>

<template>
  <aside class="admin-sidebar sidebar" aria-label="系统管理导航">
    <div class="admin-brand">
      <img class="admin-brand-logo app-logo" src="/logo.png" alt="云翼乡递" />
      <p>系统管理后台</p>
    </div>
    <nav class="admin-nav" aria-label="管理主导航">
      <button
        class="admin-nav-item admin-home"
        :class="{ active: activePage === home.id }"
        :aria-current="activePage === home.id ? 'page' : undefined"
        type="button"
        @click="navigate(home.id)"
      >
        <span class="admin-nav-icon" :style="{ maskImage: `url(${home.icon})` }" aria-hidden="true" />
        <span>{{ home.label }}</span>
      </button>
      <section v-for="group in groups" :key="group.label" class="admin-nav-group">
        <h2>{{ group.label }}</h2>
        <button
          v-for="item in group.items"
          :key="item.id"
          class="admin-nav-item"
          :class="{ active: activePage === item.id }"
          :aria-current="activePage === item.id ? 'page' : undefined"
          type="button"
          @click="navigate(item.id)"
        >
          <span class="admin-nav-icon" :style="{ maskImage: `url(${item.icon})` }" aria-hidden="true" />
          <span>{{ item.label }}</span>
        </button>
      </section>
    </nav>
    <section class="admin-system-health" aria-label="系统运行状态">
      <div class="admin-health-main">
        <img src="/assets/ff65c50e030dc7c9.svg" alt="" />
        <div>
          <p><i />系统运行正常</p>
          <span>已安全运行 128 天</span>
        </div>
      </div>
      <p class="admin-version">v2.6.1</p>
    </section>
  </aside>
</template>

<style scoped>
.admin-sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 100;
  width: var(--admin-sidebar-width);
  height: 100vh;
  padding: 0 19.6875px 20.625px;
  overflow-y: auto;
  box-sizing: border-box;
  background: linear-gradient(#fff, #fcfdfe);
  border-right: 1px solid #dbe0e6;
  box-shadow: 1px 0 3px #34435b08;
  scrollbar-width: thin;
}
.admin-sidebar * {
  box-sizing: border-box;
  letter-spacing: 0;
}
.admin-brand {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 2px;
  height: 98.4375px;
  padding: 0 9.375px;
  border-bottom: 1px solid #e5e9ee;
}
.admin-brand-logo {
  display: block;
  width: 100%;
  max-width: 190px;
  height: 58px;
  object-fit: cover;
}
.admin-brand p {
  margin: 1.875px 0 0;
  font-size: 12.1875px;
  color: #6d727c;
  white-space: nowrap;
}
.admin-nav {
  padding-top: 14.0625px;
}
.admin-nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 21.5625px;
  width: 100%;
  height: 43.125px;
  padding: 0 13.125px;
  border: 0;
  background: transparent;
  color: #424a57;
  font: inherit;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  border-radius: 6.5625px;
}
.admin-nav-icon {
  display: block;
  flex: none;
  width: 21.5625px;
  height: 24.375px;
  background: currentColor;
  mask-repeat: no-repeat;
  mask-size: contain;
  mask-position: center;
}
.admin-home {
  height: 42.1875px;
  margin-bottom: 11.25px;
  font-size: 15.9375px;
}
.admin-nav-group + .admin-nav-group {
  margin-top: 15px;
}
.admin-nav-group h2 {
  margin: 0 0 3.75px;
  padding-left: 7.5px;
  font-size: 13.125px;
  font-weight: 400;
  line-height: 25.3125px;
  color: #555d68;
}
.admin-nav-item:hover {
  background: #fff8f5;
}
.admin-nav-item.active {
  background: #fff2ee;
  color: #f44f1a;
  font-weight: 500;
}
.admin-nav-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 1px;
  bottom: 1px;
  width: 3.75px;
  border-radius: 4px;
  background: #ff4e0e;
}
.admin-nav-item:focus-visible {
  outline: 2px solid #ff987d;
  outline-offset: 2px;
}
.admin-system-health {
  width: 100%;
  min-height: 135px;
  margin-top: 22.5px;
  padding: 21.5625px 14.0625px 13.125px;
  border: 1px solid #e3e8ef;
  border-radius: 8px;
  background: #fcfdfe;
}
.admin-health-main {
  display: flex;
  align-items: center;
  gap: 8px;
}
.admin-health-main > img {
  width: 35.625px;
  height: 44.0625px;
  flex: none;
  object-fit: contain;
}
.admin-health-main p {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 5px;
  color: #11843b;
  font-size: 12.1875px;
  font-weight: 600;
  white-space: nowrap;
}
.admin-health-main i {
  width: 8px;
  height: 8px;
  flex: none;
  border-radius: 50%;
  background: #11843b;
}
.admin-health-main span {
  color: #7b8391;
  font-size: 11.25px;
  white-space: nowrap;
}
.admin-version {
  margin: 21px 0 0;
  padding-top: 12px;
  border-top: 1px solid #e9edf2;
  text-align: center;
  color: #7c8491;
  font-size: 12.1875px;
}
</style>
