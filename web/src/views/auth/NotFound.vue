<script setup lang="ts">
import { useRouter } from 'vue-router'
const router = useRouter()
</script>
<template>
  <main class="not-found">
    <h1>页面不存在或暂不可用</h1>
    <el-button type="primary" @click="router.push('/')">返回首页</el-button>
  </main>
</template>
