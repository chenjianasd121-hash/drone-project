<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()

function showHelp() {
  ElMessage.info('帮助与反馈为本地演示内容')
}
</script>

<template>
  <header class="site-header">
    <img
      class="brand-logo app-logo"
      src="/logo.png"
      alt="云翼乡递 · 让物流飞进乡村"
      width="205"
      height="62"
    />
    <nav class="header-links" aria-label="辅助导航">
      <button type="button" @click="router.push('/')">返回首页</button>
      <span class="divider" aria-hidden="true"></span>
      <button type="button" @click="showHelp">帮助与反馈</button>
    </nav>
  </header>
</template>
