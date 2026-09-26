<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Refresh, Search } from '@element-plus/icons-vue'
import WorkspaceHeader from '../../components/WorkspaceHeader.vue'
import { deliveryApi, type OrderQuery, type Schema } from '../../api/delivery'
import { useDeliveryQuery } from '../../composables/useDeliveryQuery'
import { orderLabels, time } from '../../types/delivery'
import { formatOrderNumber } from '../../utils/order-number'
import '../../styles/live-delivery.css'

const props = defineProps<{ operator?: boolean }>()
const route = useRoute()
const router = useRouter()
const pageNo = ref(1)
const status = ref<Schema['OrderStatus'] | ''>('')
const search = reactive({ keyword: '', from: '', to: '' })
const applied = ref<Pick<OrderQuery, 'keyword' | 'created_from' | 'created_to'>>({})
const validation = ref('')
const query = computed<OrderQuery>(() => ({
  page_no: pageNo.value,
  status: status.value || undefined,
  ...applied.value,
}))
const orders = useDeliveryQuery(
  () => JSON.stringify(query.value),
  (signal) => deliveryApi.orders(query.value, signal),
)
const locations = useDeliveryQuery(
  () => 'locations',
  (signal) => deliveryApi.locations(signal),
  30000,
)
const dashboard = computed(() => props.operator && ['ops-home', 'ops-workbench'].includes(String(route.name)))
const counts = useDeliveryQuery(
  () => (dashboard.value ? 'counts' : ''),
  async (signal) => {
    const states = ['CREATED', 'CONFIRMED', 'DELIVERING', 'COMPLETED'] as const
    return Promise.all(
      states.map(async (state) => ({
        state,
        total: (await deliveryApi.orders({ status: state, page_size: 1 }, signal)).total,
      })),
    )
  },
  8000,
)
const title = computed(() =>
  props.operator
    ? route.name === 'ops-home'
      ? '运营首页'
      : route.name === 'ops-workbench'
        ? '运营工作台'
        : '订单调度'
    : '我的配送订单',
)
function station(id: string) {
  return locations.value.value?.stations.find((s) => s.station_id === id)?.station_name || id
}
function node(id: string) {
  return locations.value.value?.nodes.find((n) => n.node_id === id)?.node_name || id
}
function filter(value: typeof status.value) {
  status.value = value
  pageNo.value = 1
}
function apply() {
  validation.value = ''
  if (search.from && search.to && search.from > search.to) {
    validation.value = '开始日期不能晚于结束日期'
    return
  }
  const until = search.to ? new Date(`${search.to}T00:00:00`) : undefined
  until?.setDate(until.getDate() + 1)
  applied.value = {
    keyword: search.keyword.trim() || undefined,
    created_from: search.from ? new Date(`${search.from}T00:00:00`).toISOString() : undefined,
    created_to: until?.toISOString(),
  }
  pageNo.value = 1
}
function detail(id: string) {
  return router.push(props.operator ? `/ops/orders/${id}` : { path: '/user/orders', query: { order: id } })
}
</script>

<template>
  <div class="live-delivery" :data-live="operator ? 'ops-orders' : 'user-orders'">
    <WorkspaceHeader :role="operator ? 'OPERATOR' : 'USER'" />
    <main class="live-main">
      <header class="live-heading">
        <h1>{{ title }}</h1>
        <div class="live-tools">
          <span v-if="orders.updatedAt.value" class="live-muted"
            >更新于 {{ time(orders.updatedAt.value) }}</span
          >
          <label><input v-model="orders.automatic.value" type="checkbox" />自动刷新</label>
          <button
            class="live-button icon"
            aria-label="刷新订单"
            title="刷新订单"
            :disabled="orders.loading.value"
            @click="orders.refresh"
          >
            <Refresh />
          </button>
          <button v-if="!operator" class="live-button primary" @click="router.push('/user/send')">
            我要寄件
          </button>
          <button v-else class="live-button" @click="router.push('/ops/missions')">任务监控</button>
        </div>
      </header>
      <div v-if="dashboard && counts.value.value" class="live-metrics">
        <div v-for="(item, index) in counts.value.value" :key="item.state" class="live-metric">
          <img
            :src="
              index < 2
                ? '/delivery-assets/ops-home/pending-parcel.png'
                : '/delivery-assets/ops-home/entry-monitor.png'
            "
            alt=""
          />
          <div>
            <span class="live-muted">{{ orderLabels[item.state] }}</span
            ><strong>{{ item.total }}</strong>
          </div>
        </div>
      </div>
      <p v-if="counts.error.value && dashboard" role="alert" class="live-notice error">
        统计加载失败：{{ counts.error.value }}
      </p>
      <div class="live-tabs" role="group" aria-label="订单状态">
        <button :class="{ active: !status }" :aria-pressed="!status" @click="filter('')">全部订单</button>
        <button
          v-for="(label, value) in orderLabels"
          :key="value"
          :class="{ active: status === value }"
          :aria-pressed="status === value"
          @click="filter(value)"
        >
          {{ label }}
        </button>
      </div>
      <form class="live-filters" @submit.prevent="apply">
        <input
          v-model="search.keyword"
          class="live-input"
          type="search"
          maxlength="100"
          placeholder="订单号、配送站或节点编号"
          aria-label="搜索订单号或节点编号"
        />
        <input v-model="search.from" class="live-input" type="date" aria-label="开始日期" />
        <span class="live-muted">至</span
        ><input v-model="search.to" class="live-input" type="date" aria-label="结束日期" />
        <button class="live-button icon" type="submit" aria-label="查询订单" title="查询订单">
          <Search />
        </button>
      </form>
      <p v-if="validation" role="alert" class="live-notice error">{{ validation }}</p>
      <p v-if="orders.error.value" role="alert" class="live-notice error">
        {{ orders.error.value }}{{ orders.value.value ? '，当前保留上次查询结果。' : '' }}
      </p>
      <p v-if="locations.error.value" role="alert" class="live-notice">
        站点名称暂不可用，当前显示资源编号。
      </p>
      <div v-if="!orders.value.value && orders.loading.value" class="live-empty" role="status">
        订单加载中...
      </div>
      <div v-else-if="orders.value.value?.items.length === 0" class="live-empty">暂无符合条件的订单</div>
      <div v-else-if="operator && orders.value.value" class="live-table-scroll">
        <table class="live-table" aria-label="运营订单列表">
          <thead>
            <tr>
              <th>订单号</th>
              <th>配送路线</th>
              <th>状态</th>
              <th>创建时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="order in orders.value.value.items" :key="order.order_id">
              <td class="id" :title="order.order_no">
                {{ formatOrderNumber(order.order_no, order.created_at) }}
              </td>
              <td class="route">
                {{ station(order.station_id) }}<br /><span class="live-muted"
                  >至 {{ node(order.node_id) }}</span
                >
              </td>
              <td>
                <span class="live-status" :data-status="order.status">{{ orderLabels[order.status] }}</span>
              </td>
              <td>
                <time>{{ time(order.created_at) }}</time>
              </td>
              <td class="actions">
                <button class="live-button" @click="detail(order.order_id)">
                  {{ ['CREATED', 'CONFIRMED'].includes(order.status) ? '处理订单' : '查看详情' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <section v-else-if="orders.value.value" class="live-order-list" aria-label="配送订单列表">
        <article v-for="order in orders.value.value.items" :key="order.order_id" class="live-order-card">
          <div>
            <p class="live-muted">订单号</p>
            <h2 :title="order.order_no">{{ formatOrderNumber(order.order_no, order.created_at) }}</h2>
            <time class="live-muted">{{ time(order.created_at) }}</time>
          </div>
          <div>
            <p>{{ station(order.station_id) }}</p>
            <p class="live-muted">送至</p>
            <p>{{ node(order.node_id) }}</p>
          </div>
          <div class="live-tools">
            <span class="live-status" :data-status="order.status">{{ orderLabels[order.status] }}</span
            ><button class="live-button" @click="detail(order.order_id)">查看配送详情</button>
          </div>
        </article>
      </section>
      <div v-if="orders.value.value" class="live-pagination">
        <el-pagination
          v-model:current-page="pageNo"
          :page-size="10"
          :total="orders.value.value.total"
          layout="prev, pager, next, total"
          :pager-count="5"
        />
      </div>
    </main>
  </div>
</template>
