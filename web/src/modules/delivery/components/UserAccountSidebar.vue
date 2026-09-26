<script setup lang="ts">
type AccountSection = 'profile' | 'nodes' | 'notifications' | 'security'

const props = defineProps<{
  active: AccountSection
  displayName: string
}>()

const emit = defineEmits<{
  navigate: [label: string]
}>()

const items: Array<{
  id: AccountSection
  label: string
  icon: string
  activeIcon?: string
}> = [
  {
    id: 'profile',
    label: '个人资料',
    icon: '/delivery-assets/user-notifications/person-neutral.svg',
    activeIcon: '/delivery-assets/user-profile/person-outline.svg',
  },
  {
    id: 'nodes',
    label: '常用收货节点',
    icon: '/delivery-assets/user-profile/pin-outline.svg',
  },
  {
    id: 'notifications',
    label: '消息通知',
    icon: '/delivery-assets/user-profile/bell-outline.svg',
    activeIcon: '/delivery-assets/user-notifications/bell-active.svg',
  },
  {
    id: 'security',
    label: '账号安全',
    icon: '/delivery-assets/user-profile/shield-outline.svg',
  },
]
</script>

<template>
  <aside class="sidebar surface user-account-sidebar">
    <div class="user-account-summary">
      <img
        class="user-account-avatar"
        src="/delivery-assets/user-profile/avatar-user.png"
        alt="用户头像"
        width="132"
        height="132"
      />
      <h2>{{ displayName }}</h2>
      <p class="user-account-phone">138****6688</p>
      <span class="user-account-role">
        <img src="/delivery-assets/user-profile/person-blue.svg" alt="" width="20" height="20" />
        普通用户
      </span>
    </div>

    <nav class="user-account-nav sidebar-nav" aria-label="个人中心栏目">
      <div v-for="(item, index) in items" :key="item.id" class="user-account-nav-item">
        <span v-if="index >= 1" class="user-account-divider" aria-hidden="true"></span>
        <button
          type="button"
          class="user-account-link"
          :class="{ active: props.active === item.id }"
          :aria-current="props.active === item.id ? 'page' : undefined"
          @click="emit('navigate', item.label)"
        >
          <img :src="props.active === item.id && item.activeIcon ? item.activeIcon : item.icon" alt="" />
          <span>{{ item.label }}</span>
        </button>
      </div>
    </nav>
  </aside>
</template>

<style scoped src="./user-account-sidebar.css"></style>
