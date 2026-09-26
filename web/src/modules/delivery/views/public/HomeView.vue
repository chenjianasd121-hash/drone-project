<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

import PublicHeader from '@/modules/delivery/components/PublicHeader.vue'
import FidelitySurface from '@/modules/delivery/components/FidelitySurface.vue'
import { useSessionStore } from '@/modules/delivery/stores/session'

const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const orderNumber = ref('')
const dialog = computed(() => String(route.query.dialog ?? ''))

const services = [
  ['service-parcel.svg', '我要寄件', '快捷下单，轻松寄件', 'send-login'],
  ['service-tracking.svg', '配送追踪', '实时追踪，尽在掌握', 'order-login'],
  ['service-station.svg', '服务站点', '覆盖乡村，便捷收发', 'stations'],
  ['service-safety.svg', '安全须知', '安全运输，放心可靠', 'safety'],
]

function openProtected(kind: 'send-login' | 'order-login') {
  if (session.role === 'USER') return void router.push(kind === 'send-login' ? '/user/send' : '/user/orders')
  void router.replace({ path: '/', query: { dialog: kind } })
}

function queryOrder() {
  if (!orderNumber.value.trim()) return ElMessage.warning('请输入订单号或运单号')
  openProtected('order-login')
}

function openService(kind: string) {
  if (kind === 'stations') return void router.push('/user/stations')
  if (kind === 'safety') return ElMessage.info('安全须知将在后续内容页开放')
  openProtected(kind as 'send-login' | 'order-login')
}
</script>

<template>
  <FidelitySurface v-if="dialog === 'send-login'" name="home-send-login" />
  <FidelitySurface v-else-if="dialog === 'order-login'" name="home-order-login" />
  <div v-else class="home-page">
    <PublicHeader />
    <main class="hero" aria-labelledby="hero-title">
      <div class="hero-scene" aria-hidden="true">
        <img
          class="hero-background"
          src="/delivery-assets/home/hero-background.png"
          alt=""
          width="1575"
          height="998"
          fetchpriority="high"
        />
      </div>

      <section class="hero-copy">
        <h1 id="hero-title">
          让包裹<span class="accent">飞进</span><span class="title-ending">每一座乡村</span>
        </h1>
        <div class="title-rule" aria-hidden="true" />
        <p class="hero-description">
          <span>云翼乡递，以无人机连接配送站与固定收货节点，</span>
          <span>让偏远地区的轻小件配送更快捷、更安心。</span>
        </p>
        <div class="hero-actions">
          <button class="action-primary" type="button" @click="openProtected('send-login')">立即寄件</button>
          <button class="action-secondary" type="button" @click="openProtected('order-login')">
            查询订单
          </button>
        </div>
      </section>

      <section class="service-panel" aria-label="订单查询与服务入口">
        <div class="query-block">
          <div class="query-field" role="search" aria-label="订单查询">
            <img class="search-icon" src="/delivery-assets/home/search.svg" alt="" width="27" height="27" />
            <input
              v-model="orderNumber"
              name="order-number"
              type="text"
              placeholder="请输入订单号或运单号"
              aria-label="订单号或运单号"
              autocomplete="off"
              spellcheck="false"
              @keyup.enter="queryOrder"
            />
            <button class="query-button" type="button" @click="queryOrder">查订单</button>
          </div>
        </div>
        <div class="service-links">
          <button
            v-for="item in services"
            :key="item[1]"
            class="service-item"
            type="button"
            @click="openService(item[3])"
          >
            <img
              class="service-art"
              :src="`/delivery-assets/home/${item[0]}`"
              alt=""
              width="108"
              height="88"
            />
            <strong>{{ item[1] }}</strong>
            <span>{{ item[2] }}</span>
          </button>
        </div>
      </section>

      <p class="hero-tagline">
        <span class="tagline-ornament" aria-hidden="true" />
        <span>为乡村而生的智慧配送服务</span>
        <span class="tagline-ornament end" aria-hidden="true" />
      </p>
    </main>
  </div>
</template>

<style scoped>
.home-page {
  --home-orange: #f33c05;
  --home-ink: #071525;
  color: var(--home-ink);
  background: #ecf1f2;
}
.hero {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  min-height: max(785px, calc(100svh - 127px));
  overflow: hidden;
}
.hero-scene {
  position: absolute;
  z-index: -2;
  inset: 0;
  overflow: hidden;
  background: #a1bec5;
}
.hero-background {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}
.hero-copy {
  margin-left: 3.888889vw;
  padding-top: 109px;
}
.hero-copy h1 {
  margin: 0;
  font-size: 59px;
  font-weight: 700;
  line-height: 78px;
  letter-spacing: 0;
  white-space: nowrap;
}
.accent {
  color: #fc4207;
}
.title-rule {
  width: 43px;
  height: 4px;
  margin: 15px 0 20px 3px;
  background: #ff4218;
  border-radius: 4px;
}
.hero-description {
  margin: 0 0 0 4px;
  font-size: 21px;
  font-weight: 400;
  line-height: 1.65;
  letter-spacing: 0.1px;
}
.hero-description span {
  display: block;
}
.hero-description span + span {
  font-size: 19px;
}
.hero-actions {
  display: flex;
  gap: 20px;
  margin: 32px 0 0 4px;
}
.hero-actions button {
  height: 56px;
  font-size: 23px;
  letter-spacing: 1px;
  border-radius: 15px;
}
.action-primary {
  width: 206px;
  color: #fff;
  background: linear-gradient(120deg, #f74912, #e83304);
  border: 1px solid #ef632c;
}
.action-secondary {
  width: 195px;
  color: #fb3b03;
  background: #fffdfc;
  border: 1px solid #fb4a1d;
}
.service-panel {
  display: flex;
  align-items: center;
  width: auto;
  min-height: 181px;
  margin: auto 9.583333vw 0 11.527778vw;
  padding: 22px 18px 24px;
  background: linear-gradient(115deg, #fdfdfc, #f6f6f6);
  border: 1px solid #f1f0ec;
  border-radius: 24px;
  box-shadow: 0 10px 25px #10221b19;
}
.query-block {
  display: flex;
  flex: 0 0 34.54%;
  align-items: center;
  height: 122px;
  padding: 0 24px 0 23px;
  background: linear-gradient(120deg, #fc5325, #f24112 40%, #e92602);
  border: 1px solid #ffede8;
  border-radius: 18px;
}
.query-field {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  height: 55px;
  padding: 4px 5px 4px 13px;
  background: #fffdfa;
  border: 1px solid #fff;
  border-radius: 15px;
  transform: translateY(-2px);
}
.search-icon {
  flex: 0 0 27px;
}
.query-field input {
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  padding: 0;
  color: #555;
  font-size: 14px;
  letter-spacing: 0.2px;
  background: transparent;
  border: 0;
  outline: 0;
}
.query-field input::placeholder {
  color: #777479;
  opacity: 1;
}
.query-field:focus-within {
  box-shadow: 0 0 0 3px #ffb59b;
}
.query-button {
  flex: 0 0 78px;
  height: 44px;
  color: #fff;
  font-size: 16px;
  white-space: nowrap;
  background: linear-gradient(125deg, #ff4715, #e92d05);
  border: 1px solid #ed3a0b;
  border-radius: 12px;
}
.service-links {
  display: grid;
  flex: 1 1 auto;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-self: stretch;
  min-width: 0;
}
.service-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  min-width: 0;
  padding: 0 4px;
  color: #111;
  white-space: nowrap;
  background: transparent;
  border: 0;
}
.service-item + .service-item::before {
  position: absolute;
  top: 12px;
  bottom: 6px;
  left: 0;
  width: 1px;
  background: #d9dce2;
  content: '';
}
.service-art {
  width: 108px;
  height: 78px;
  margin: 0;
  object-fit: contain;
}
.service-item strong {
  margin-top: 4px;
  font-size: 18px;
  font-weight: 500;
  line-height: 27px;
}
.service-item > span {
  color: #717173;
  font-size: 12px;
  line-height: 21px;
  letter-spacing: 0.3px;
}
.hero-tagline {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 23px;
  margin: 44px 0 30px;
  color: #fffef4;
  font-size: 18px;
  font-weight: 400;
  line-height: 30px;
  letter-spacing: 2px;
  text-shadow: 0 1px 5px #25331988;
}
.tagline-ornament {
  position: relative;
  width: 34px;
  height: 1px;
  background: #f15d25;
}
.tagline-ornament::after {
  position: absolute;
  top: -3px;
  right: -1px;
  width: 7px;
  height: 7px;
  background: #f2692d;
  border-radius: 50%;
  content: '';
}
.tagline-ornament.end {
  transform: rotate(180deg);
}
.login-required {
  padding: 4px 22px 20px;
  text-align: center;
}
.login-required img {
  width: 94px;
  margin: 0 auto 14px;
}
.login-required h2 {
  font-size: 24px;
}
.login-required p {
  margin-bottom: 26px;
  color: var(--muted);
}
.login-required .el-button {
  min-width: 130px;
}

@media (min-width: 1500px) {
  .hero-background {
    object-position: center 14%;
  }
}

@media (min-width: 1800px) {
  .hero-copy {
    padding-top: clamp(109px, 9vw, 200px);
  }
  .hero-copy h1 {
    font-size: clamp(60px, 4.166667vw, 90px);
    line-height: 1.3;
  }
  .hero-description {
    font-size: 24px;
  }
  .hero-description span + span {
    font-size: 22px;
  }
  .service-panel {
    min-height: 192px;
  }
  .query-block {
    height: 132px;
  }
  .service-art {
    width: 118px;
    height: 96px;
  }
}

@media (max-width: 1250px) {
  .hero-copy h1 {
    font-size: 52px;
    line-height: 1.3;
  }
  .service-panel {
    margin-inline: 5vw;
  }
  .query-block {
    flex-basis: 35%;
    padding-inline: 16px;
  }
  .query-field {
    gap: 7px;
    padding-left: 9px;
  }
  .query-field input {
    font-size: 12px;
  }
  .query-button {
    flex-basis: 65px;
    font-size: 15px;
  }
  .service-art {
    width: 96px;
    height: 88px;
  }
  .service-item > span {
    font-size: 11px;
    letter-spacing: 0;
  }
}

@media (max-width: 950px) {
  .hero {
    min-height: max(785px, calc(100svh - 171px));
  }
  .hero-scene {
    background: #819c89;
  }
  .hero-background {
    position: absolute;
    top: 0;
    width: 100%;
    height: auto;
    object-fit: contain;
  }
  .hero-scene::after {
    position: absolute;
    inset: 40vw 0 0;
    background: linear-gradient(to bottom, transparent, #819c89 24vw);
    content: '';
  }
  .hero-copy {
    margin-left: 5vw;
    padding-top: 85px;
  }
  .hero-copy h1 {
    font-size: clamp(37px, 5.48vw, 52px);
  }
  .hero-description {
    font-size: 18px;
  }
  .hero-description span + span {
    font-size: 17px;
  }
  .service-panel {
    flex-wrap: wrap;
    gap: 20px;
    margin-top: auto;
    padding: 19px 16px;
    border-radius: 22px;
  }
  .query-block {
    flex-basis: 100%;
    height: 88px;
    padding-inline: 22px;
  }
  .query-field input {
    font-size: 15px;
  }
  .query-button {
    flex-basis: 90px;
  }
  .service-links {
    width: 100%;
  }
  .service-item + .service-item::before {
    top: 5px;
    bottom: 0;
  }
  .service-item > span {
    font-size: 12px;
  }
  .hero-tagline {
    gap: 18px;
    margin: 30px 0 27px;
    font-size: 16px;
    letter-spacing: 1px;
  }
}

@media (max-width: 700px) {
  .hero {
    min-height: 0;
  }
  .hero-scene {
    background: #819c89;
  }
  .hero-background {
    position: absolute;
    top: 0;
    width: 100%;
    height: auto;
    object-fit: contain;
  }
  .hero-scene::after {
    position: absolute;
    inset: 33.333vw 0 0;
    background: linear-gradient(to bottom, transparent, #819c89 38.462vw);
    content: '';
  }
  .hero-copy {
    margin: 0 20px;
    padding-top: 61.538vw;
  }
  .hero-copy h1 {
    font-size: clamp(29px, 8.4vw, 43px);
    line-height: 1.35;
    letter-spacing: 0;
    white-space: normal;
  }
  .title-ending {
    display: block;
  }
  .title-rule {
    width: 36px;
    height: 3px;
    margin: 15px 0 17px;
  }
  .hero-description,
  .hero-description span + span {
    font-size: 15px;
  }
  .hero-description {
    margin-left: 0;
    color: #071721;
    line-height: 1.85;
  }
  .hero-actions {
    gap: 12px;
    margin: 23px 0 0;
  }
  .hero-actions button {
    flex: 1 1 0;
    width: auto;
    height: 49px;
    font-size: 18px;
    border-radius: 12px;
  }
  .service-panel {
    gap: 12px;
    margin: 35px 16px 0;
    padding: 14px 12px 18px;
    border-radius: 19px;
  }
  .query-block {
    height: 84px;
    padding-inline: 12px;
    border-radius: 13px;
  }
  .query-field {
    gap: 7px;
    height: 51px;
    padding-left: 9px;
    border-radius: 12px;
  }
  .search-icon {
    flex-basis: 23px;
    width: 23px;
    height: 23px;
  }
  .query-field input {
    font-size: 12px;
    letter-spacing: 0;
  }
  .query-button {
    flex-basis: 64px;
    height: 41px;
    font-size: 14px;
    border-radius: 9px;
  }
  .service-links {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: 25px;
  }
  .service-art {
    width: 108px;
    height: 88px;
  }
  .service-item strong {
    font-size: 17px;
  }
  .service-item > span {
    font-size: 11px;
  }
  .service-item:nth-child(3)::before {
    display: none;
  }
  .service-item + .service-item::before {
    top: 7px;
    bottom: 0;
  }
  .hero-tagline {
    gap: 12px;
    margin: 28px 0 26px;
    font-size: 13px;
    line-height: 22px;
    letter-spacing: 0.8px;
  }
  .tagline-ornament {
    width: 23px;
  }
  .tagline-ornament::after {
    top: -2px;
    width: 5px;
    height: 5px;
  }
}

@media (max-width: 370px) {
  .hero-copy {
    padding-top: 222px;
  }
  .query-field input {
    font-size: 11px;
  }
}
</style>
