<script setup lang="ts">
import { ElMessage } from 'element-plus'

function showLocalNotice(name: string) {
  ElMessage.info(`${name}为本地演示内容`)
}
</script>

<template>
  <footer class="site-footer">
    <span>© 2026 云翼乡递无人机智能配送平台</span>
    <nav aria-label="协议与说明">
      <button type="button" @click="showLocalNotice('用户服务协议')">用户服务协议</button>
      <span class="divider" aria-hidden="true"></span>
      <button type="button" @click="showLocalNotice('隐私说明')">隐私说明</button>
      <span class="divider" aria-hidden="true"></span>
      <button type="button" @click="showLocalNotice('账号安全说明')">账号安全说明</button>
    </nav>
  </footer>
</template>
