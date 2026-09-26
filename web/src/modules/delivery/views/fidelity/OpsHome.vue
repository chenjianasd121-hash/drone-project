<script setup lang="ts">
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import { useFidelityPage } from '@/modules/delivery/composables/useFidelityPage'
import { deliveryApi } from '@/modules/delivery/api/delivery'
import { useDeliveryQuery } from '@/modules/delivery/composables/useDeliveryQuery'
import { useRouter } from 'vue-router'
const page = useFidelityPage('ops-home')
const router = useRouter()
const totals = useDeliveryQuery(
  () => 'ops-home-totals',
  async (signal) => {
    const [created, confirmed, assigned] = await Promise.all([
      deliveryApi.orders({ status: 'CREATED', page_size: 1 }, signal),
      deliveryApi.orders({ status: 'CONFIRMED', page_size: 1 }, signal),
      deliveryApi.missions({ status: 'ASSIGNED', page_size: 1 }, signal),
    ])
    return { orders: created.total + confirmed.total, missions: assigned.total }
  },
  8000,
)
</script>
<template>
  <div class="fidelity-page fidelity-ops-home" data-fidelity="ops-home">
    <div class="home-page">
      <WorkspaceHeader role="OPERATOR" />

      <main class="home-main" aria-labelledby="hero-title">
        <div class="scene" aria-hidden="true">
          <div class="scene-picture">
            <img
              class="scene-background"
              src="/delivery-assets/ops-home/hero-background.png"
              alt=""
              width="1575"
              height="998"
              fetchpriority="high"
            />
            <img
              class="cargo-brand"
              src="/delivery-assets/ops-home/brand-cargo.svg"
              alt=""
              width="50"
              height="43"
            />
            <span class="station-sign">云翼乡递配送站</span>
          </div>
        </div>
        <section class="hero-copy">
          <h1 id="hero-title"><span>让每一次配送，</span><span class="accent">有序起航</span></h1>
          <p class="hero-description">
            <span>实时统筹订单、设备与任务状态，</span><span>让无人机配送安全、可控、可追溯。</span>
          </p>
          <div class="hero-actions">
            <button
              class="action-primary"
              type="button"
              @click="page.act('进入运营工作台', undefined, 'action-primary')"
            >
              进入运营工作台
            </button>
            <button
              class="action-secondary"
              type="button"
              @click="page.act('查看待处理事项', undefined, 'action-secondary')"
            >
              查看待处理事项
            </button>
          </div>
        </section>

        <section class="operations-panel" aria-label="今日待办与运营入口">
          <div class="pending-card">
            <h2>待办概览</h2>
            <p v-if="totals.error.value" role="alert">统计暂不可用</p>
            <dl class="pending-stats">
              <div class="pending-stat">
                <div class="stat-icon">
                  <img src="/delivery-assets/ops-home/pending-parcel.svg" alt="" width="48" height="48" />
                </div>
                <dt>待处理订单</dt>
                <dd>{{ totals.error.value ? '--' : (totals.value.value?.orders ?? '--') }}</dd>
              </div>
              <div class="pending-stat">
                <div class="stat-icon">
                  <img src="/delivery-assets/ops-home/pending-warning.svg" alt="" width="48" height="48" />
                </div>
                <dt>待开始任务</dt>
                <dd>{{ totals.error.value ? '--' : (totals.value.value?.missions ?? '--') }}</dd>
              </div>
            </dl>
            <button class="pending-action" type="button" @click="router.push('/ops/workbench')">
              立即处理
            </button>
          </div>
          <div class="operation-entries">
            <button
              class="operation-entry"
              type="button"
              @click="page.act('订单调度分配设备，创建 Mission', undefined, 'operation-entry')"
            >
              <img
                class="entry-art"
                src="/delivery-assets/ops-home/entry-order.svg"
                alt=""
                width="180"
                height="160"
              /><strong>订单调度</strong><span>分配设备，创建 Mission</span>
            </button>
            <button
              class="operation-entry"
              type="button"
              @click="page.act('任务监控实时掌握飞行状态', undefined, 'operation-entry')"
            >
              <img
                class="entry-art"
                src="/delivery-assets/ops-home/entry-monitor.svg"
                alt=""
                width="180"
                height="160"
              /><strong>任务监控</strong><span>实时掌握飞行状态</span>
            </button>
            <button
              class="operation-entry"
              type="button"
              @click="page.act('异常处置及时处理任务风险', undefined, 'operation-entry')"
            >
              <img
                class="entry-art"
                src="/delivery-assets/ops-home/entry-exception.svg"
                alt=""
                width="180"
                height="160"
              /><strong>异常处置</strong><span>及时处理任务风险</span>
            </button>
            <button
              class="operation-entry"
              type="button"
              @click="page.act('起飞前检查确认设备与任务条件', undefined, 'operation-entry')"
            >
              <img
                class="entry-art"
                src="/delivery-assets/ops-home/entry-preflight.svg"
                alt=""
                width="180"
                height="160"
              /><strong>起飞前检查</strong><span>确认设备与任务条件</span>
            </button>
          </div>
        </section>
        <p class="page-tagline">
          <span class="tagline-ornament" aria-hidden="true"></span><span>为安全配送而生的运营管理</span
          ><span class="tagline-ornament end" aria-hidden="true"></span>
        </p>
      </main>
    </div>
  </div>
</template>
<style scoped src="./ops-home.css"></style>
