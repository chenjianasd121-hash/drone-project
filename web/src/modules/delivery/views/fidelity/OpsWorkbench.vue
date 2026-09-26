<script setup lang="ts">
import { ref } from 'vue'
import ComputerMap from '@/modules/delivery/components/ComputerMap.vue'
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import { useOpsWorkbench } from '@/modules/delivery/composables/useOpsPages'
import { formatOrderNumber } from '@/modules/delivery/utils/order-number'
import { SCREENSHOT_MODE } from '@/config/presentation'
const live = useOpsWorkbench()
const computerMap = ref<InstanceType<typeof ComputerMap>>()
</script>
<template>
  <div class="fidelity-page fidelity-ops-workbench" data-fidelity="ops-workbench">
    <WorkspaceHeader role="OPERATOR" />

    <main class="workspace">
      <div class="page-heading">
        <div class="page-title">
          <h1>运营工作台</h1>
          <p>实时掌握订单、设备与配送任务运行情况</p>
        </div>
        <div class="refresh-control">
          <p>
            数据更新：<time>{{ live.shownTime(live.orders.updatedAt.value) }}</time>
          </p>
          <button
            class="refresh-button appearance-only"
            type="button"
            aria-label="刷新数据"
            @click="live.refresh"
          >
            <img src="/delivery-assets/ops-workbench/refresh.svg" alt="" width="21" height="21" /></button
          ><span class="refresh-label">自动刷新</span
          ><button
            class="refresh-switch appearance-only"
            type="button"
            role="switch"
            :aria-checked="live.automatic.value"
            aria-label="自动刷新"
            @click="live.automatic.value = !live.automatic.value"
          >
            <span aria-hidden="true"></span>
          </button>
        </div>
      </div>

      <section class="metrics" aria-label="运营数据概览">
        <article class="metric orange">
          <div class="metric-art">
            <img src="/delivery-assets/ops-workbench/stat-orders.svg" alt="" width="66" height="69" />
          </div>
          <div class="metric-info">
            <h2>待处理订单</h2>
            <p class="metric-value">{{ live.counts.value.value?.pending ?? '--' }}</p>
            <p class="metric-change">待确认 / 待分配</p>
          </div>
          <span class="metric-state">待处理</span>
        </article>
        <article class="metric blue">
          <div class="metric-art">
            <img src="/delivery-assets/ops-workbench/stat-delivery.svg" alt="" width="67" height="67" />
          </div>
          <div class="metric-info">
            <h2>配送中任务</h2>
            <p class="metric-value">{{ live.counts.value.value?.active ?? '--' }}</p>
            <p class="metric-change">执行中 / 返航中</p>
          </div>
          <span class="metric-state">进行中</span>
        </article>
        <article class="metric green">
          <div class="metric-art">
            <img src="/delivery-assets/ops-workbench/stat-online.svg" alt="" width="75" height="70" />
          </div>
          <div class="metric-info">
            <h2>在线无人机</h2>
            <p class="metric-value">
              {{ live.online.value }}
              <span class="metric-total">/ {{ live.devices.value.value?.drones.length ?? '--' }}</span>
            </p>
            <p class="metric-change">
              在线率
              <span>{{
                live.devices.value.value?.drones.length
                  ? ((live.online.value / live.devices.value.value.drones.length) * 100).toFixed(1) + '%'
                  : '--'
              }}</span>
            </p>
          </div>
          <span class="metric-state">正常</span>
        </article>
        <article class="metric red">
          <div class="metric-art">
            <img src="/delivery-assets/ops-workbench/stat-alert.svg" alt="" width="62" height="62" />
          </div>
          <div class="metric-info">
            <h2>待处理异常</h2>
            <p class="metric-value">--</p>
            <p class="metric-change">暂无告警统计</p>
          </div>
          <span class="metric-state">待接入</span>
        </article>
      </section>

      <p v-if="live.counts.error.value" class="prototype-feedback" role="alert">
        {{ live.counts.error.value }}
      </p>
      <div class="dashboard-grid">
        <section class="panel orders-panel" aria-labelledby="orders-title">
          <div class="panel-heading">
            <h2 id="orders-title">
              {{ live.expanded.value ? '全部订单' : '待调度订单' }}
              <span class="count-badge">{{ live.orders.value.value?.total ?? '--' }}</span>
            </h2>
            <button
              class="more-button appearance-only"
              type="button"
              @click="
                live.router.push({
                  path: '/ops/workbench',
                  query: live.expanded.value ? {} : { orders: 'all' },
                })
              "
            >
              查看全部<img
                src="/delivery-assets/ops-workbench/chevron-right.svg"
                alt=""
                width="15"
                height="15"
              />
            </button>
          </div>
          <div v-if="live.expanded.value" class="prototype-table-filter">
            <el-input
              v-model="live.keyword.value"
              type="search"
              placeholder="搜索订单号或节点编号"
              aria-label="搜索订单号或节点编号"
              clearable
              @input="live.pageNo.value = 1"
            />
          </div>
          <p v-if="live.orders.error.value" class="prototype-feedback" role="alert">
            {{ live.orders.error.value }}
          </p>
          <div class="table-scroll" tabindex="0" aria-label="待调度订单表格">
            <table class="orders-table">
              <colgroup>
                <col style="width: 17.1%" />
                <col style="width: 19.05%" />
                <col style="width: 23.35%" />
                <col style="width: 9.05%" />
                <col style="width: 11.4%" />
                <col style="width: 8.3%" />
                <col style="width: 11.75%" />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">订单号</th>
                  <th scope="col">起点（配送服务站）</th>
                  <th scope="col">终点（收货点）</th>
                  <th scope="col">包裹类型</th>
                  <th scope="col">下单时间</th>
                  <th scope="col">状态</th>
                  <th scope="col" class="center">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="order in live.orders.value.value?.items" :key="order.order_id">
                  <td class="actual-order-id" :title="order.order_no">
                    {{ formatOrderNumber(order.order_no, order.created_at) }}
                  </td>
                  <td class="route-location" :title="live.station(order.station_id)">
                    {{ live.station(order.station_id) }}
                  </td>
                  <td class="route-location" :title="live.node(order.node_id)">
                    {{ live.node(order.node_id) }}
                  </td>
                  <td>{{ order.package_type }}</td>
                  <td>
                    <time>{{ live.shownTime(order.created_at) }}</time>
                  </td>
                  <td>
                    <span class="status-tag pending">{{ live.orderLabels[order.status] }}</span>
                  </td>
                  <td class="center">
                    <button
                      class="dispatch-button"
                      :disabled="!!live.orders.error.value"
                      @click="live.router.push('/ops/orders/' + order.order_id)"
                    >
                      {{ ['CREATED', 'CONFIRMED'].includes(order.status) ? '立即调度' : '查看详情' }}
                    </button>
                  </td>
                </tr>
                <tr v-if="!live.orders.value.value?.items.length">
                  <td colspan="7" class="prototype-empty">
                    {{
                      live.orders.loading.value
                        ? '订单加载中...'
                        : live.orders.error.value
                          ? '订单暂不可用'
                          : '暂无待调度订单'
                    }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="panel fleet-panel" aria-labelledby="fleet-title">
          <div class="panel-heading">
            <h2 id="fleet-title">无人机运行概览</h2>
            <button
              class="more-button appearance-only"
              type="button"
              @click="live.router.push('/ops/orders')"
            >
              查看全部<img
                src="/delivery-assets/ops-workbench/chevron-right.svg"
                alt=""
                width="15"
                height="15"
              />
            </button>
          </div>
          <div class="table-scroll" tabindex="0" aria-label="无人机运行概览表格">
            <table class="fleet-table">
              <colgroup>
                <col style="width: 18%" />
                <col style="width: 11%" />
                <col style="width: 29%" />
                <col style="width: 15%" />
                <col style="width: 12%" />
                <col style="width: 15%" />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">无人机</th>
                  <th scope="col">状态</th>
                  <th scope="col">当前任务</th>
                  <th scope="col">电量</th>
                  <th scope="col">Agent 连接</th>
                  <th scope="col" class="center">可分配</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(drone, index) in live.devices.value.value?.drones.slice(0, 5)"
                  :key="drone.drone_id"
                >
                  <td>
                    <div class="drone-item">
                      <img
                        :src="'/delivery-assets/ops-workbench/uav-0' + ((index % 3) + 1) + '.svg'"
                        alt="无人机示意图"
                        width="88"
                        height="40"
                      /><span :title="drone.drone_name">{{ drone.drone_name }}</span>
                    </div>
                  </td>
                  <td>
                    <span class="status-tag" :class="drone.is_online ? 'online' : 'offline'"
                      ><i aria-hidden="true"></i>{{ drone.is_online ? '在线' : '离线' }}</span
                    >
                  </td>
                  <td class="task-cell">
                    <div class="task-content">
                      <p class="task-id">
                        <button
                          v-if="drone.active_mission_id"
                          class="task-link"
                          @click="live.router.push('/ops/missions/' + drone.active_mission_id)"
                        >
                          {{ drone.active_mission_id }}</button
                        ><span v-else>暂无任务</span>
                      </p>
                      <p class="task-route">
                        {{
                          drone.is_reconciliation_required
                            ? '待核对'
                            : drone.is_busy
                              ? '执行设备已占用'
                              : '空闲'
                        }}
                      </p>
                    </div>
                  </td>
                  <td>
                    <div class="battery-cell">
                      <span>--</span>
                      <div class="battery empty"></div>
                    </div>
                  </td>
                  <td>
                    <span class="connection" :class="drone.is_online ? 'connected' : 'disconnected'"
                      ><img
                        :src="
                          '/delivery-assets/ops-workbench/signal-' +
                          (drone.is_online ? 'connected' : 'disconnected') +
                          '.svg'
                        "
                        alt=""
                        width="21"
                        height="21"
                      />{{ drone.is_online ? '已连接' : '未连接' }}</span
                    >
                  </td>
                  <td class="center">
                    <span class="assignable" :class="{ yes: live.assignable(drone) }">{{
                      live.assignable(drone) ? '是' : '否'
                    }}</span>
                  </td>
                </tr>
                <tr v-if="!live.devices.value.value?.drones.length">
                  <td colspan="6" class="prototype-empty">
                    {{ live.devices.loading.value ? '设备加载中...' : '暂无已登记设备' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="panel map-panel" aria-labelledby="map-title">
          <div class="panel-heading map-heading">
            <h2 id="map-title">配送运行地图</h2>
            <div class="map-legend" aria-label="地图图例">
              <span
                ><img
                  src="/delivery-assets/ops-workbench/map-station.svg"
                  alt=""
                  width="26"
                  height="25"
                />配送服务站</span
              ><span
                ><img
                  src="/delivery-assets/ops-workbench/legend-pin.svg"
                  alt=""
                  width="20"
                  height="25"
                />收货点</span
              ><span
                ><img
                  src="/delivery-assets/ops-workbench/map-drone.svg"
                  alt=""
                  width="27"
                  height="25"
                />无人机位置</span
              ><span><i class="route-sample" aria-hidden="true"></i>飞行轨迹</span>
            </div>
          </div>
          <div class="map-viewport">
            <div class="map-canvas">
              <ComputerMap
                ref="computerMap"
                external-zoom
                :scene="live.mapData.scene.value"
                :status-text="live.mapData.status.value"
                :route-padding="[90, 120, 100, 110]"
                :icons="{
                  station: '/delivery-assets/ops-workbench/map-station.svg',
                  node: '/delivery-assets/ops-workbench/map-pin.svg',
                  drone: '/delivery-assets/ops-workbench/map-drone.svg',
                  stationSize: [57, 46],
                  nodeSize: [29, 37],
                  droneSize: [52, 44],
                }"
              />
            </div>
            <div class="map-controls">
              <div class="zoom-controls">
                <button
                  class="appearance-only"
                  type="button"
                  aria-label="放大地图"
                  @click="computerMap?.zoomIn()"
                >
                  +</button
                ><button
                  class="appearance-only"
                  type="button"
                  aria-label="缩小地图"
                  @click="computerMap?.zoomOut()"
                >
                  −
                </button>
              </div>
              <button
                class="locate-control appearance-only"
                type="button"
                aria-label="定位地图"
                @click="computerMap?.locate()"
                title="定位电脑位置"
              >
                <img src="/delivery-assets/ops-workbench/map-locate.svg" alt="" width="29" height="29" />
              </button>
            </div>
          </div>
        </section>

        <section class="panel events-panel" aria-labelledby="events-title">
          <div class="panel-heading">
            <h2 id="events-title">最新事件与告警</h2>
            <button
              class="more-button appearance-only"
              type="button"
              @click="live.router.push('/ops/missions')"
            >
              查看全部<img
                src="/delivery-assets/ops-workbench/chevron-right.svg"
                alt=""
                width="15"
                height="15"
              />
            </button>
          </div>
          <ol class="event-list">
            <li
              v-for="event in live.events.value.value"
              :key="event.event_id"
              class="event"
              :class="{ warning: ['FAILED', 'ABORTED'].includes(event.to_state || '') }"
            >
              <img
                class="event-icon"
                :src="
                  '/delivery-assets/ops-workbench/' +
                  (['FAILED', 'ABORTED'].includes(event.to_state || '')
                    ? 'event-alert.svg'
                    : event.to_state === 'TAKEOFF'
                      ? 'event-takeoff.svg'
                      : event.to_state === 'DELIVERED'
                        ? 'event-delivered.svg'
                        : 'event-info.svg')
                "
                alt=""
                width="34"
                height="34"
              />
              <time>{{ live.shownTime(event.occurred_at) }}</time>
              <div class="event-content">
                <h3>
                  {{
                    live.missionLabels[event.to_state as keyof typeof live.missionLabels] || event.event_type
                  }}{{ !SCREENSHOT_MODE && event.is_simulated ? '（模拟）' : '' }}
                </h3>
                <p>{{ event.drone_id }} · {{ event.reason || event.source }}</p>
              </div>
            </li>
            <li v-if="!live.events.value.value?.length" class="prototype-empty">
              {{ live.events.error.value || (live.events.loading.value ? '事件加载中...' : '暂无配送事件') }}
            </li>
          </ol>
        </section>
      </div>
      <div v-if="live.expanded.value" class="prototype-pagination">
        <el-pagination
          v-model:current-page="live.pageNo.value"
          :page-size="5"
          :total="live.orders.value.value?.total || 0"
          layout="prev, pager, next, total"
          :pager-count="5"
        />
      </div>
    </main>
  </div>
</template>
<style scoped src="./ops-workbench.css"></style>
<style scoped>
.prototype-feedback {
  color: #b72f2f;
  padding: 8px 16px;
}
.prototype-empty {
  height: 100px;
  text-align: center;
  color: #858b98;
  vertical-align: middle;
}
.prototype-table-filter {
  padding: 0 18px 12px;
  max-width: 340px;
}
.prototype-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
.actual-order-id,
.task-id,
.event-content p {
  overflow-wrap: anywhere;
  white-space: normal;
}
.orders-table td,
.fleet-table td {
  overflow-wrap: anywhere;
}
.orders-table td {
  white-space: normal;
  padding-block: 12px;
  vertical-align: middle;
}
.orders-table .route-location {
  padding-inline: 14px;
  line-height: 1.8;
}
.orders-table th:nth-child(2),
.orders-table th:nth-child(3) {
  padding-inline: 14px;
}
.fleet-table tbody td {
  vertical-align: middle;
}
.fleet-table tbody tr:last-child td {
  border-bottom: 1px solid #e5e9f0;
}
.drone-item {
  width: 100%;
  min-width: 0;
  height: 62px;
  gap: 4px;
  justify-content: center;
}
.drone-item img {
  flex-shrink: 0;
}
.drone-item > span {
  display: block;
  width: 100%;
  height: 18px;
  line-height: 18px;
  overflow: hidden;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.task-link {
  color: #177ac5;
  cursor: pointer;
  text-align: left;
}
.refresh-switch[aria-checked='false'] {
  background: #b4bec9;
  box-shadow: none;
}
.refresh-switch[aria-checked='false'] span {
  left: 2px;
  right: auto;
}
button.appearance-only,
.dispatch-button {
  cursor: pointer;
}
button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
<style scoped>
.map-canvas > .flight-routes,
.map-canvas > .map-marker {
  pointer-events: none;
}
</style>
