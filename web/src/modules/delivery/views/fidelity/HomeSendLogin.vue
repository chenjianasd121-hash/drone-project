<script setup lang="ts">
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import { useFidelityPage } from '@/modules/delivery/composables/useFidelityPage'
const page = useFidelityPage('home-send-login')
</script>
<template>
  <div class="fidelity-page fidelity-home-send-login modal-open" data-fidelity="home-send-login">
    <WorkspaceHeader role="USER" />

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
        <div class="title-rule" aria-hidden="true"></div>
        <p class="hero-description">
          <span>云翼乡递，以无人机连接配送站与固定收货节点，</span
          ><span>让偏远地区的轻小件配送更快捷、更安心。</span>
        </p>
        <div class="hero-actions">
          <button
            class="action-primary"
            type="button"
            data-open-login=""
            @click="page.act('立即寄件', undefined, 'action-primary')"
          >
            立即寄件
          </button>
          <button
            class="action-secondary"
            type="button"
            id="focus-query"
            @click="page.act('查询订单', undefined, 'action-secondary')"
          >
            查询订单
          </button>
        </div>
      </section>

      <section class="service-panel" aria-label="订单查询与服务入口">
        <div class="query-block">
          <div class="query-field" role="search" aria-label="订单查询">
            <img
              class="search-icon"
              src="/delivery-assets/user-stations/search.svg"
              alt=""
              width="27"
              height="27"
            />
            <input
              id="order-number"
              name="order-number"
              type="text"
              placeholder="请输入订单号或运单号"
              aria-label="订单号或运单号"
              autocomplete="off"
              spellcheck="false"
              v-model="page.form['order-number']"
              data-field="order-number"
            />
            <button class="query-button" type="button" @click="page.act('查订单', undefined, 'query-button')">
              查订单
            </button>
          </div>
        </div>
        <div class="service-links">
          <button
            class="service-item"
            type="button"
            data-open-login=""
            @click="page.act('我要寄件快捷下单，轻松寄件', undefined, 'service-item')"
          >
            <img
              class="service-art"
              src="/delivery-assets/home/service-parcel.svg"
              alt=""
              width="108"
              height="88"
            /><strong>我要寄件</strong><span>快捷下单，轻松寄件</span>
          </button>
          <button
            class="service-item"
            type="button"
            @click="page.act('配送追踪实时追踪，尽在掌握', undefined, 'service-item')"
          >
            <img
              class="service-art"
              src="/delivery-assets/home/service-tracking.svg"
              alt=""
              width="108"
              height="88"
            /><strong>配送追踪</strong><span>实时追踪，尽在掌握</span>
          </button>
          <button
            class="service-item"
            type="button"
            @click="page.act('服务站点覆盖乡村，便捷收发', undefined, 'service-item')"
          >
            <img
              class="service-art"
              src="/delivery-assets/user-send/service-station.svg"
              alt=""
              width="108"
              height="88"
            /><strong>服务站点</strong><span>覆盖乡村，便捷收发</span>
          </button>
          <button
            class="service-item"
            type="button"
            @click="page.act('安全须知安全运输，放心可靠', undefined, 'service-item')"
          >
            <img
              class="service-art"
              src="/delivery-assets/home/service-safety.svg"
              alt=""
              width="108"
              height="88"
            /><strong>安全须知</strong><span>安全运输，放心可靠</span>
          </button>
        </div>
      </section>
      <p class="hero-tagline">
        <span class="tagline-ornament" aria-hidden="true"></span><span>为乡村而生的智慧配送服务</span
        ><span class="tagline-ornament end" aria-hidden="true"></span>
      </p>
    </main>
    <dialog
      class="login-dialog"
      id="login-dialog"
      aria-labelledby="login-title"
      aria-describedby="login-description login-note"
      tabindex="-1"
      :ref="page.dialogRef"
      @cancel.prevent="page.close()"
    >
      <img
        class="login-illustration"
        src="/delivery-assets/fidelity/e1f679f72a89dd792843.svg"
        alt=""
        width="150"
        height="150"
      />
      <h2 id="login-title">登录后即可寄件</h2>
      <p class="login-description" id="login-description">
        登录后可创建配送订单、填写收件信息并选择固定收货节点。
      </p>
      <div class="login-actions">
        <button
          class="login-cancel"
          id="login-cancel"
          type="button"
          @click="page.act('暂不登录', undefined, 'login-cancel')"
        >
          暂不登录
        </button>
        <button class="login-confirm" type="button" @click="page.act('去登录', undefined, 'login-confirm')">
          去登录
        </button>
      </div>
      <p class="login-note" id="login-note">登录成功后将先进入用户首页。</p>
    </dialog>
  </div>
</template>
<style scoped src="./home-send-login.css"></style>
