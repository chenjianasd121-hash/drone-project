<script setup lang="ts">
import AdminNavigation from './AdminNavigation.vue'
import AdminToolbar from './AdminToolbar.vue'
</script>

<template>
  <div class="admin-layout">
    <AdminNavigation />
    <div class="admin-workspace">
      <AdminToolbar />
      <div class="admin-content"><slot /></div>
    </div>
  </div>
</template>

<style scoped>
.admin-layout {
  --admin-sidebar-width: 241.875px;
  --admin-header-height: 51.5625px;
  --admin-body-size: 13.125px;
  --admin-title-size: 24.375px;
  --admin-section-size: 16.875px;
  --admin-caption-size: 12.1875px;
  --admin-control-height: 37.5px;
  --admin-page-padding: 22.5px;
  min-height: 100vh;
  width: 100%;
  font:
    var(--admin-body-size) / 1.5 'User Admin',
    'Microsoft YaHei',
    sans-serif;
  color: #253146;
  background: #fafcfd;
}
.admin-workspace {
  margin-left: var(--admin-sidebar-width);
  min-width: 0;
}
.admin-content {
  container: admin-content / inline-size;
  min-width: 0;
  min-height: calc(100vh - var(--admin-header-height));
}
</style>
