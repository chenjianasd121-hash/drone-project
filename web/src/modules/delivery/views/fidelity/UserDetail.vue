<script setup lang="ts">
import { Back } from '@element-plus/icons-vue'

import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import ComputerMap from '@/modules/delivery/components/ComputerMap.vue'
import { useFidelityPage } from '@/modules/delivery/composables/useFidelityPage'
import { useUserOrder } from '@/modules/delivery/composables/useUserPages'
import { formatOrderNumber } from '@/modules/delivery/utils/order-number'
import { SCREENSHOT_MODE } from '@/config/presentation'
const page = useFidelityPage('user-detail')
const live = useUserOrder()
</script>
<template>
  <div class="fidelity-page fidelity-user-detail" data-fidelity="user-detail">
    <WorkspaceHeader role="USER" />
    <main>
      <div class="detail-toolbar">
        <button type="button" class="back-to-orders" @click="live.router.push('/user/orders')">
          <Back aria-hidden="true" />
          <span>返回订单列表</span>
        </button>
      </div>
      <p v-if="live.result.error.value" class="restore-feedback" role="alert">
        {{ live.result.error.value }}
      </p>
      <section class="summary card" aria-labelledby="order-title">
        <div class="order-intro">
          <h1 id="order-title">
            <span class="order-label">订单</span>
            <span class="order-number" :title="live.order.value?.order_no">{{
              formatOrderNumber(live.order.value?.order_no, live.order.value?.created_at)
            }}</span>
          </h1>
          <span class="delivery-badge" data-testid="order-status"
            ><img
              class="icon"
              src="/delivery-assets/user-order-detail/delivery-badge.svg"
              alt=""
              aria-hidden="true"
            />{{ live.order.value ? live.orderLabels[live.order.value.status] : '暂无订单' }}</span
          >
        </div>
        <div class="summary-field stage">
          <span class="field-label">当前阶段</span
          ><strong
            ><img
              class="icon"
              src="/delivery-assets/user-order-detail/stage-pin.svg"
              alt=""
              aria-hidden="true"
            /><span data-testid="mission-status">{{
              live.mission.value
                ? live.missionLabels[live.mission.value.status]
                : live.order.value
                  ? live.orderLabels[live.order.value.status]
                  : '--'
            }}</span></strong
          >
        </div>
        <div class="summary-field">
          <span class="field-label">下单时间</span
          ><time>{{ live.userTime(live.order.value?.created_at) }}</time>
        </div>
        <div class="summary-field"><span class="field-label">预计到达时间</span><time>--</time></div>
        <div class="summary-field updated">
          <span class="field-label">最后数据更新时间</span
          ><time>{{ live.userTime(live.mission.value?.updated_at || live.order.value?.updated_at) }}</time>
        </div>
        <div class="order-actions">
          <button type="button" @click="page.act('联系服务中心', undefined, '')">
            <img
              class="icon"
              src="/delivery-assets/user-order-detail/headset.svg"
              alt=""
              aria-hidden="true"
            />联系服务中心</button
          ><button
            type="button"
            :disabled="!live.cancelAllowed.value || live.busy.value"
            @click="live.cancel"
          >
            <img
              class="icon"
              src="/delivery-assets/user-order-detail/cancel.svg"
              alt=""
              aria-hidden="true"
            />申请取消
          </button>
          <p>仅配送开始前可取消订单。</p>
        </div>
      </section>
      <div class="tracking-layout">
        <section class="progress card" aria-labelledby="progress-title">
          <h2 id="progress-title">配送进度</h2>
          <ol>
            <li
              v-for="step in live.steps.value"
              :key="step.key"
              :class="{
                done: step.reached,
                current: step.key === (live.mission.value?.status || live.order.value?.status),
                pending: !step.reached,
              }"
            >
              <span class="step-symbol"
                ><img
                  class="icon"
                  :src="
                    '/delivery-assets/user-order-detail/' +
                    (step.reached ? 'progress-done.svg' : 'progress-pending.svg')
                  "
                  alt="" /></span
              ><span class="step-label">{{ step.label }}</span
              ><time>{{ live.userTime(step.at) }}</time>
            </li>
          </ol>
        </section>
        <section class="map-card card" aria-label="配送地图与电脑定位">
          <div class="map-stage" role="group" aria-label="按订单起终点坐标展示的配送路线">
            <ComputerMap
              :scene="live.mapScene.value"
              :route-padding="[50, 110, 65, 190]"
              :status-text="live.mapTrack.status.value"
              :icons="{
                station: '/delivery-assets/user-order-detail/map-origin.svg',
                node: '/delivery-assets/user-order-detail/map-destination.svg',
                drone: '/delivery-assets/user-order-detail/legend-drone.svg',
                droneSize: [36, 30],
                stationSize: [48, 52],
                nodeSize: [38, 45],
              }"
            />
          </div>
          <div class="map-status">
            <span>真实地图底图</span><span class="telemetry">直线预览 · 非实飞航线</span>
          </div>
          <ul class="map-legend" aria-label="地图图例">
            <li>
              <img
                class="icon"
                src="/delivery-assets/user-order-detail/legend-station.svg"
                alt=""
                aria-hidden="true"
              /><span
                >{{ live.station.value?.station_name || live.order.value?.station_id || '配送站'
                }}<br />（起点）</span
              >
            </li>
            <li>
              <img
                class="icon"
                src="/delivery-assets/user-order-detail/map-destination.svg"
                alt=""
                aria-hidden="true"
              /><span
                >{{ live.node.value?.node_name || live.order.value?.node_id || '收货节点'
                }}<br />（终点）</span
              >
            </li>
            <li><span class="line-sample planned" aria-hidden="true"></span><span>计划航线</span></li>
            <li><span class="line-sample actual" aria-hidden="true"></span><span>回传轨迹</span></li>
            <li>
              <img
                class="icon"
                src="/delivery-assets/user-order-detail/legend-drone.svg"
                alt=""
                aria-hidden="true"
              /><span>无人机位置<br />{{ live.mapTrack.status.value }}</span>
            </li>
          </ul>
        </section>
        <section class="recipient card" aria-labelledby="recipient-title">
          <div class="recipient-heading">
            <h2 id="recipient-title">订单与收件信息</h2>
          </div>
          <dl class="recipient-grid">
            <div class="name">
              <dt>收件人姓名</dt>
              <dd>{{ live.order.value?.recipient_name || '--' }}</dd>
            </div>
            <div class="phone">
              <dt>联系电话</dt>
              <dd>{{ live.order.value?.recipient_phone || '--' }}</dd>
            </div>
            <div class="package">
              <dt>包裹类型</dt>
              <dd>
                {{ live.order.value?.package_name || '--'
                }}<small v-if="live.order.value">
                  · {{ live.order.value.package_type }} · {{ live.order.value.package_quantity }} 件</small
                >
              </dd>
            </div>
            <div class="weight">
              <dt>重量</dt>
              <dd>{{ live.order.value?.package_weight_kg ?? '--' }} kg</dd>
            </div>
            <div class="note">
              <dt>备注</dt>
              <dd>{{ live.order.value?.remark || (live.order.value ? '无' : '--') }}</dd>
            </div>
            <div class="node">
              <dt>固定收货节点</dt>
              <dd>{{ live.node.value?.node_name || live.order.value?.node_id || '--' }}</dd>
            </div>
          </dl>
        </section>
      </div>
      <section class="events card" aria-labelledby="events-title">
        <h2 id="events-title">配送事件记录</h2>
        <div class="table-scroll" role="region" aria-label="配送事件记录表，可在窄屏横向滚动" tabindex="0">
          <table>
            <colgroup>
              <col class="col-time" />
              <col class="col-event" />
              <col class="col-description" />
              <col class="col-result" />
              <col class="col-code" />
            </colgroup>
            <thead>
              <tr>
                <th scope="col">时间</th>
                <th scope="col">事件</th>
                <th scope="col">说明</th>
                <th scope="col">结果</th>
                <th scope="col">状态码</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="event in live.result.value.value?.events" :key="event.event_id">
                <td>
                  <time>{{ live.userTime(event.occurred_at) }}</time>
                </td>
                <td>
                  {{
                    live.missionLabels[event.to_state as keyof typeof live.missionLabels] || event.event_type
                  }}
                </td>
                <td>{{ event.reason || '--' }}</td>
                <td>
                  <span class="event-result"
                    ><img
                      class="icon"
                      :src="
                        '/delivery-assets/user-order-detail/' +
                        (['FAILED', 'ABORTED'].includes(event.to_state || '')
                          ? 'event-pending.svg'
                          : 'event-success.svg')
                      "
                      alt=""
                    />{{ !SCREENSHOT_MODE && event.is_simulated ? '模拟记录' : '已记录' }}</span
                  >
                </td>
                <td>{{ event.to_state || event.event_type }}</td>
              </tr>
              <tr v-if="!live.result.value.value?.events.length">
                <td colspan="5" class="restore-empty">
                  {{ live.result.loading.value ? '记录加载中...' : '暂无 Agent 配送事件' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  </div>
</template>
<style scoped src="./user-detail.css"></style>
<style scoped>
.line-sample.planned {
  border-color: #ff4b14;
}
.line-sample.actual {
  border-color: #1679ff;
  border-top-style: solid;
}
.restore-feedback {
  color: #b52d2d;
  padding: 10px 0;
}
.restore-empty {
  text-align: center;
  height: 72px;
  color: #8b94a0;
}
.order-intro h1,
.recipient-grid dd,
.events td {
  overflow-wrap: anywhere;
}
.order-intro h1 {
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
  max-width: 100%;
}
.order-intro h1 .order-label {
  flex-shrink: 0;
  font: inherit;
}
.order-intro h1 .order-number {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 18px;
}
.recipient-grid small {
  display: block;
  color: #8b94a0;
  font-size: 12px;
}
.order-actions button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.map-stage > .flight-routes,
.map-stage > .map-graphic,
.map-stage > .map-marker,
.map-card > .map-status,
.map-card > .map-legend {
  pointer-events: none;
}
.map-legend li > span:last-child {
  min-width: 0;
  white-space: normal;
  overflow-wrap: anywhere;
}
</style>
