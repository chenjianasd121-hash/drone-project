<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useWorkspaceStore } from '@/stores/workspace'
import { pageLoaders } from '@/router/page-loaders'
const workspace = useWorkspaceStore()
const dialogComponent = computed(() => {
  const loader = pageLoaders[workspace.dialog as keyof typeof pageLoaders]
  return loader ? defineAsyncComponent(loader) : null
})
</script>
<template><component :is="dialogComponent" v-if="dialogComponent" :key="workspace.dialog" /></template>
