<script setup lang="ts">
defineProps<{
  open: boolean
  theme: string
  bodyClass: string
  outerClass?: string
  width?: string
  drawer?: boolean
}>()
const emit = defineEmits<{ close: [] }>()
</script>
<template>
  <el-dialog
    :model-value="open"
    :show-close="false"
    :close-on-click-modal="false"
    :destroy-on-close="true"
    :width="drawer ? 'min(580px, 95vw)' : 'auto'"
    :class="['prototype-modal', { 'prototype-drawer': drawer }]"
    :modal-class="`prototype-overlay overlay-${theme} ${bodyClass}`"
    align-center
    append-to-body
    @close="emit('close')"
  >
    <div
      :class="['prototype-page', `theme-${theme}`, bodyClass, 'dialog-surface', { 'drawer-surface': drawer }]"
    >
      <div :class="outerClass" class="prototype-dialog-outer"><slot /></div>
    </div>
  </el-dialog>
</template>
