<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useSessionStore } from '@/stores/session'
import { useWorkspaceStore } from '@/stores/workspace'
const session = useSessionStore()
const workspace = useWorkspaceStore()
const router = useRouter()
function unavailable() {
  ElMessage.info('此界面暂无对应原型，本次暂不提供')
}
async function logout() {
  try {
    await ElMessageBox.confirm(
      '确认退出当前管理账号？本次演示数据会保留，刷新浏览器后恢复初始数据。',
      '退出登录',
      { confirmButtonText: '退出登录', cancelButtonText: '取消', type: 'warning' },
    )
    workspace.close()
    session.logout()
    await router.replace('/admin/login')
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') ElMessage.error('退出失败，请重试')
  }
}
</script>

<template>
  <header class="admin-toolbar">
    <div class="admin-account-tools">
      <button
        type="button"
        class="admin-tool"
        aria-label="搜索"
        title="暂无对应原型，本次暂不提供"
        aria-disabled="true"
        @click="unavailable"
      >
        <img src="/assets/cb6488ed1b666cef.svg" alt="" />
      </button>
      <i class="admin-tool-divider" aria-hidden="true" />
      <button
        type="button"
        class="admin-tool admin-notification"
        aria-label="消息通知，5 条"
        title="暂无对应原型，本次暂不提供"
        aria-disabled="true"
        @click="unavailable"
      >
        <img src="/assets/762f2dfc79012255.svg" alt="" /><span>5</span>
      </button>
      <i class="admin-tool-divider" aria-hidden="true" />
      <div class="admin-account">
        <img src="/assets/29100c8294a0cc96.svg" alt="" /><span>{{
          session.identity?.display_name || '系统管理员'
        }}</span
        ><span class="admin-role-badge">ADMIN</span>
      </div>
      <i class="admin-tool-divider" aria-hidden="true" />
      <button type="button" class="admin-logout" @click="logout">退出登录</button>
    </div>
  </header>
</template>

<style scoped>
.admin-toolbar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: var(--admin-header-height);
  padding: 0 23.4375px 0 29.0625px;
  box-sizing: border-box;
  border-bottom: 1px solid #e7ebf0;
  background: #fff;
}
.admin-account-tools {
  display: flex;
  align-items: center;
  gap: 20.625px;
}
.admin-toolbar button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  cursor: pointer;
}
.admin-tool {
  position: relative;
  width: 24px;
  height: 29px;
}
.admin-tool img {
  display: block;
  width: 21px;
  height: 24px;
  object-fit: contain;
}
.admin-notification > span {
  position: absolute;
  top: -3px;
  right: -7px;
  min-width: 17px;
  height: 17px;
  padding: 0 3px;
  box-sizing: border-box;
  border-radius: 50%;
  background: #ff4b19;
  color: white;
  font:
    11px / 17px Arial,
    sans-serif;
}
.admin-tool-divider {
  width: 1px;
  height: 18px;
  background: #e2e6ee;
}
.admin-account {
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
}
.admin-account > img {
  width: 30.9375px;
  height: 30.9375px;
}
.admin-role-badge {
  padding: 2px 6px;
  border: 1px solid #ffd0bb;
  border-radius: 3px;
  color: #f3663d;
  font:
    11px / 16px Arial,
    sans-serif;
}
.admin-logout {
  color: #ef6347;
  white-space: nowrap;
}
.admin-toolbar button:focus-visible {
  outline: 2px solid #ff987d;
  outline-offset: 3px;
}
</style>
