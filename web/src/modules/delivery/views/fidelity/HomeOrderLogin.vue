<script setup lang="ts">
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import { useFidelityPage } from '@/modules/delivery/composables/useFidelityPage'
const page = useFidelityPage('home-order-login')
</script>
<template>
  <div class="fidelity-page fidelity-home-order-login" data-fidelity="home-order-login">
    <div class="home-surface">
      <WorkspaceHeader role="USER" />
      <main class="hero" aria-labelledby="hero-title">
        <div class="hero-scene" aria-hidden="true">
          <img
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
          <div class="title-rule" aria-hidden="true"></div>
          <p class="hero-description">
            <span>云翼乡递，以无人机连接配送站点与固定收货节点，</span
            ><span>让偏远地区的轻小件配送更快捷、更安心。</span>
          </p>
          <div class="hero-actions">
            <button
              class="action-primary"
              type="button"
              @click="page.act('立即寄件', undefined, 'action-primary')"
            >
              立即寄件
            </button>
            <button
              class="action-secondary"
              type="button"
              data-open-orders=""
              @click="page.act('查询订单', undefined, 'action-secondary')"
            >
              查询订单
            </button>
          </div>
        </section>
        <section class="service-panel" aria-label="订单查询与服务入口">
          <div class="query-block">
            <form class="query-field" role="search" aria-label="订单查询" @submit.prevent="page.submit()">
              <img
                src="/delivery-assets/user-stations/search.svg"
                alt=""
                class="search-icon"
                width="28"
                height="28"
              />
              <input
                type="text"
                name="order-number"
                aria-label="订单号或运单号"
                placeholder="请输入订单号或运单号"
                autocomplete="off"
                v-model="page.form['order-number']"
                data-field="order-number"
              />
              <button class="query-button" type="submit">查询订单</button>
            </form>
          </div>
          <div class="service-links">
            <button
              class="service-item"
              type="button"
              @click="page.act('我要寄件快捷下单，轻松寄件', undefined, 'service-item')"
            >
              <img src="/delivery-assets/home/service-parcel.svg" alt="" width="112" height="88" /><strong
                >我要寄件</strong
              ><span>快捷下单，轻松寄件</span>
            </button>
            <button
              class="service-item"
              type="button"
              data-open-orders=""
              @click="page.act('配送追踪实时追踪，尽在掌握', undefined, 'service-item')"
            >
              <img src="/delivery-assets/home/service-tracking.svg" alt="" width="112" height="88" /><strong
                >配送追踪</strong
              ><span>实时追踪，尽在掌握</span>
            </button>
            <button
              class="service-item"
              type="button"
              @click="page.act('服务站点覆盖乡村，便捷收发', undefined, 'service-item')"
            >
              <img
                src="/delivery-assets/user-send/service-station.svg"
                alt=""
                width="112"
                height="88"
              /><strong>服务站点</strong><span>覆盖乡村，便捷收发</span>
            </button>
            <button
              class="service-item"
              type="button"
              @click="page.act('安全须知安全运输，放心可靠', undefined, 'service-item')"
            >
              <img src="/delivery-assets/home/service-safety.svg" alt="" width="112" height="88" /><strong
                >安全须知</strong
              ><span>安全运输，放心可靠</span>
            </button>
          </div>
        </section>
        <p class="hero-tagline">
          <span class="tagline-ornament" aria-hidden="true"></span><span>为乡村而生的智慧配送服务</span
          ><span class="tagline-ornament end" aria-hidden="true"></span>
        </p>
      </main>
    </div>
    <dialog
      class="order-dialog"
      id="order-dialog"
      aria-labelledby="dialog-title"
      aria-describedby="dialog-description dialog-note"
      :ref="page.dialogRef"
      @cancel.prevent="page.close()"
    >
      <img
        class="dialog-art"
        src="/delivery-assets/fidelity/6c1e68c9f5d61b0044ed.svg"
        alt=""
        width="132"
        height="136"
      />
      <h2 id="dialog-title" tabindex="-1">登录后查看我的配送订单</h2>
      <p id="dialog-description" class="dialog-description">
        <span>为保护订单、收件信息和配送轨迹安全，</span><span>请登录后查看本人订单与实时配送进度。</span>
      </p>
      <div class="dialog-actions">
        <button
          class="back-button"
          type="button"
          id="return-home"
          @click="page.act('返回首页', undefined, 'back-button')"
        >
          返回首页
        </button>
        <button class="login-button" type="button" @click="page.act('去登录', undefined, 'login-button')">
          去登录
        </button>
      </div>
      <p id="dialog-note" class="dialog-note">登录成功后将先进入用户首页。</p>
    </dialog>
  </div>
</template>
<style scoped src="./home-order-login.css"></style>
