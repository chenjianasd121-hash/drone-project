<script setup lang="ts">
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import { useUserOrders } from '@/modules/delivery/composables/useUserPages'
import { formatOrderNumber } from '@/modules/delivery/utils/order-number'
const live = useUserOrders()
</script>
<template>
  <div class="fidelity-page fidelity-user-orders" data-fidelity="user-orders">
    <WorkspaceHeader role="USER" />
    <main>
      <section class="page-banner" aria-labelledby="page-title">
        <div class="banner-scene" aria-hidden="true"></div>
        <div class="banner-copy">
          <h1 id="page-title">我的配送订单</h1>
          <p>查看订单状态、配送进度与历史记录</p>
        </div>
        <button type="button" class="send-button appearance-only" @click="live.router.push('/user/send')">
          我要寄件
        </button>
      </section>
      <section class="filter-bar" aria-label="配送订单筛选">
        <div class="filter-tabs" role="group" aria-label="订单状态">
          <button
            class="filter-tab appearance-only"
            type="button"
            @click="live.select('全部订单')"
            :class="{ current: live.filter.value === '全部订单' }"
          >
            <img src="/delivery-assets/user-orders/tab-orders.svg" alt="" /><span>全部订单</span></button
          ><button
            class="filter-tab appearance-only"
            type="button"
            @click="live.select('待确认')"
            :class="{ current: live.filter.value === '待确认' }"
          >
            <img src="/delivery-assets/user-orders/tab-clock.svg" alt="" /><span>待确认</span></button
          ><button
            class="filter-tab appearance-only"
            type="button"
            @click="live.select('待调度')"
            :class="{ current: live.filter.value === '待调度' }"
          >
            <img src="/delivery-assets/user-orders/tab-dispatch.svg" alt="" /><span>待调度</span></button
          ><button
            class="filter-tab appearance-only"
            type="button"
            @click="live.select('配送中')"
            :class="{ current: live.filter.value === '配送中' }"
          >
            <img class="delivery-tab-icon" src="/delivery-assets/user-orders/tab-delivery.svg" alt="" /><span
              >配送中</span
            ></button
          ><button
            class="filter-tab appearance-only"
            type="button"
            @click="live.select('已投件')"
            :class="{ current: live.filter.value === '已投件' }"
          >
            <img src="/delivery-assets/user-orders/tab-picked.svg" alt="" /><span>已投件</span></button
          ><button
            class="filter-tab appearance-only"
            type="button"
            @click="live.select('已完成')"
            :class="{ current: live.filter.value === '已完成' }"
          >
            <img src="/delivery-assets/user-orders/tab-complete.svg" alt="" /><span>已完成</span></button
          ><button
            class="filter-tab appearance-only"
            type="button"
            @click="live.select('异常 / 已取消')"
            :class="{ current: live.filter.value === '异常 / 已取消' }"
          >
            <img src="/delivery-assets/user-orders/tab-alert.svg" alt="" /><span>异常 / 已取消</span>
          </button>
        </div>
        <div class="query-controls">
          <label class="search-field"
            ><input
              type="text"
              aria-label="搜索订单号或收货节点"
              placeholder="搜索订单号或收货节点"
              v-model="live.keyword.value"
              @keydown.enter="live.search"
              data-field="field-0" /><img src="/delivery-assets/user-orders/search.svg" alt=""
          /></label>
          <div class="date-range">
            <input
              type="text"
              aria-label="开始日期"
              placeholder="开始日期"
              v-model="live.from.value"
              data-field="field-1"
            /><img class="date-arrow" src="/delivery-assets/user-orders/date-arrow.svg" alt="至" /><input
              type="text"
              aria-label="结束日期"
              placeholder="结束日期"
              v-model="live.to.value"
              data-field="field-2"
            /><img class="calendar" src="/delivery-assets/user-orders/calendar.svg" alt="" />
          </div>
          <button
            class="query-button appearance-only"
            type="button"
            aria-label="查询订单"
            @click="live.search"
          >
            <img src="/delivery-assets/user-orders/search.svg" alt="" />
          </button>
        </div>
      </section>
      <p v-if="live.validation.value || live.orders.error.value" class="restore-feedback" role="alert">
        {{ live.validation.value || live.orders.error.value }}
      </p>
      <section class="orders" aria-label="配送订单列表">
        <p v-if="!live.orders.value.value?.items.length" class="restore-empty">
          {{
            live.orders.loading.value
              ? '订单加载中...'
              : live.orders.error.value
                ? '订单暂不可用'
                : '暂无符合条件的订单'
          }}
        </p>
        <article
          v-for="item in live.orders.value.value?.items"
          :key="item.order.order_id"
          class="order-card"
          :class="live.cardClass(item.order.status)"
        >
          <div class="order-main">
            <div class="order-summary">
              <div class="order-identity">
                <p class="meta-label">{{ '订单号' }}</p>
                <h2 :id="'order-' + item.order.order_id" :title="item.order.order_no">
                  {{ formatOrderNumber(item.order.order_no, item.order.created_at) }}
                </h2>
                <p class="meta-small">
                  {{ '下单时间：' }}<time>{{ live.userTime(item.order.created_at) }}</time>
                </p>
              </div>
              <div class="order-route">
                <p class="meta-label">{{ '配送路线' }}</p>
                <p class="route-title">
                  {{ live.station(item.order.station_id) }}<span class="route-arrow">{{ '→' }}</span
                  >{{ live.node(item.order.node_id) }}
                </p>
                <p class="parcel-meta">
                  <img src="/delivery-assets/user-orders/package.svg" alt="" /><span>{{
                    '包裹名称：' + item.order.package_name
                  }}</span
                  ><span class="weight">{{ '重量：' + item.order.package_weight_kg + ' kg' }}</span>
                </p>
              </div>
              <div class="order-stage">
                <p class="meta-label">{{ '当前阶段' }}</p>
                <p class="stage-name">
                  {{
                    item.mission
                      ? live.missionLabels[item.mission.status]
                      : live.orderLabels[item.order.status]
                  }}
                </p>
                <p class="meta-small">
                  {{ '最后更新：'
                  }}<time>{{ live.userTime(item.mission?.updated_at || item.order.updated_at) }}</time>
                </p>
              </div>
            </div>
            <div
              class="timeline-scroll"
              tabindex="0"
              role="group"
              :aria-label="formatOrderNumber(item.order.order_no, item.order.created_at) + ' 配送进度'"
            >
              <ol class="timeline">
                <li
                  v-for="step in item.steps"
                  :key="step.key"
                  class="timeline-step"
                  :class="{
                    done: step.reached,
                    active: step.key === (item.mission?.status || item.order.status),
                    future: !step.reached,
                  }"
                >
                  <span class="step-circle"
                    ><img :src="'/delivery-assets/user-orders/' + step.icon" alt="" /></span
                  ><span class="step-label">{{ step.label }}</span>
                </li>
              </ol>
            </div>
          </div>
          <div class="order-actions">
            <span class="status-badge"
              ><span class="badge-circle"
                ><img src="/delivery-assets/user-orders/step-created.svg" alt="" /></span
              >{{ live.orderLabels[item.order.status] }}</span
            ><button
              type="button"
              class="detail-button appearance-only"
              @click="live.router.push({ path: '/user/orders', query: { order: item.order.order_id } })"
            >
              查看配送详情
            </button>
          </div>
        </article>
        <button
          v-if="
            (live.orders.value.value?.items.length || 0) > 0 &&
            (live.orders.value.value?.items.length || 0) < (live.orders.value.value?.total || 0)
          "
          class="load-more appearance-only"
          type="button"
          :disabled="live.orders.loading.value"
          @click="live.count.value += 5"
        >
          加载更多订单<img src="/delivery-assets/user-send-success/chevron-down.svg" alt="" />
        </button>
      </section>
    </main>
  </div>
</template>
<style scoped src="./user-orders.css"></style>
<style scoped>
.restore-feedback {
  color: #b52d2d;
  padding: 10px var(--workspace-gutter);
}
.restore-empty {
  color: #8b94a0;
  min-height: 150px;
  display: grid;
  place-items: center;
}
.order-identity {
  min-width: 0;
}
.order-identity h2 {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.route-title,
.stage-name {
  overflow-wrap: anywhere;
}
.order-card .timeline-step:nth-child(n) {
  flex: 1 1 0;
}
.order-card .timeline-step:last-child {
  flex: 0 0 0;
}
button.appearance-only {
  cursor: pointer;
}
button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
