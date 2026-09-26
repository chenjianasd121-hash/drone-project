<script setup lang="ts">
import { useRouter } from 'vue-router'
defineProps<{ code: string; title: string; message: string }>()
const router = useRouter()
</script>

<template>
  <main class="state-page">
    <section>
      <img class="app-logo" src="/logo.png" alt="云翼乡递" /><strong>{{ code }}</strong>
      <h1>{{ title }}</h1>
      <p>{{ message }}</p>
      <ElButton type="primary" @click="router.push('/')">返回首页</ElButton>
    </section>
  </main>
</template>

<style scoped>
.state-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: var(--surface-soft);
}
.state-page section {
  width: 520px;
  padding: 54px;
  text-align: center;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 16px;
  box-shadow: var(--shadow-card);
}
.state-page img {
  width: 72px;
  height: 72px;
  margin: 0 auto 12px;
}
.state-page strong {
  display: block;
  color: var(--brand-orange);
  font-size: 60px;
}
.state-page h1 {
  margin-bottom: 9px;
}
.state-page p {
  margin-bottom: 26px;
  color: var(--muted);
}
</style>
