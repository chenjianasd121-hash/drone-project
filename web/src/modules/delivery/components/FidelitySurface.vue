<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { fidelityLoaders } from '@/modules/delivery/views/fidelity/loaders'
const props = defineProps<{ name: keyof typeof fidelityLoaders }>()
const components = Object.fromEntries(
  Object.entries(fidelityLoaders).map(([key, loader]) => [key, defineAsyncComponent(loader)]),
)
const component = computed(() => components[props.name])
</script>
<template><component :is="component" :key="name" /></template>
