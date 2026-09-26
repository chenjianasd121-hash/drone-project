<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import FidelitySurface from '@/modules/delivery/components/FidelitySurface.vue'
import SendParcelView from '@/modules/delivery/views/user/SendParcelView.vue'
import type { fidelityLoaders } from './loaders'
const route = useRoute()
const name = computed<keyof typeof fidelityLoaders>(() => {
  switch (route.name) {
    case 'user-orders':
      return route.query.dialog === 'logout'
        ? 'user-logout'
        : route.query.order
          ? 'user-detail'
          : 'user-orders'
    case 'user-stations':
      return route.query.node ? 'user-node' : 'user-stations'
    case 'user-profile':
      return route.query.section === 'notifications' ? 'user-notifications' : 'user-profile'
    case 'order-success':
      return 'user-success'
    case 'user-send':
      return 'user-error'
    case 'ops-home':
      return 'ops-home'
    case 'ops-workbench':
      return 'ops-workbench'
    case 'ops-orders':
      return 'ops-orders'
    case 'ops-missions':
      return route.query.variant === 'full' ? 'ops-mission-full' : 'ops-mission'
    case 'ops-exceptions':
      return 'ops-exceptions'
    default:
      return 'user-orders'
  }
})
</script>
<template>
  <SendParcelView v-if="route.name === 'user-send'" />
  <FidelitySurface v-else :name="name" />
</template>
