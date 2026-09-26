<script setup lang="ts">
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import AdminLayout from '@/layouts/AdminLayout.vue'
</script>
<template>
  <el-config-provider :locale="zhCn">
    <AdminLayout v-if="$route.meta.roles?.includes('ADMIN')"><router-view :key="$route.path" /></AdminLayout>
    <router-view v-else />
  </el-config-provider>
</template>
