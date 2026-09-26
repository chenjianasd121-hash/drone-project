<script setup lang="ts">
import { ref } from 'vue'
import ComputerMap from '@/modules/delivery/components/ComputerMap.vue'
import WorkspaceHeader from '@/modules/delivery/components/WorkspaceHeader.vue'
import OpsActionDialog from '@/modules/delivery/components/OpsActionDialog.vue'
import { useOpsDispatch } from '@/modules/delivery/composables/useOpsPages'
import {
  ORDER_CONFIRM_REASON,
  ORDER_CONFIRM_REASON_OPTIONS,
} from '@/modules/delivery/constants/operation-reasons'
import { formatOrderNumber } from '@/modules/delivery/utils/order-number'
const live = useOpsDispatch()
const computerMap = ref<InstanceType<typeof ComputerMap>>()
</script>
<template>
  <div class="fidelity-page fidelity-ops-orders" data-fidelity="ops-orders">
    <WorkspaceHeader role="OPERATOR" />
    <main>
      <div class="page-heading">
        <h1>订单调度</h1>
        <p>确认待处理订单，分配可用无人机与 Agent，并创建配送 Mission。</p>
      </div>
      <div class="prototype-order-picker">
        <label>配送订单</label
        ><el-select
          v-model="live.selectedOrder.value"
          @change="computerMap?.fitRoute()"
          filterable
          remote
          :remote-method="
            (value: string) => {
              live.keyword.value = value
              live.pageNo.value = 1
            }
          "
          placeholder="暂无订单"
          aria-label="选择配送订单"
          :loading="live.choices.loading.value"
        >
          <el-option
            v-for="item in live.choices.value.value?.items"
            :key="item.order_id"
            :value="item.order_id"
            :label="live.optionLabel(item)"
          />
        </el-select>
        <el-pagination
          v-model:current-page="live.pageNo.value"
          :page-size="20"
          :total="live.choices.value.value?.total || 0"
          layout="prev, next"
        />
        <button class="prototype-refresh" title="刷新订单" aria-label="刷新订单" @click="live.refresh">
          <img src="/delivery-assets/ops-workbench/refresh.svg" alt="" width="21" height="21" />
        </button>
      </div>
      <p v-if="live.result.error.value || live.choices.error.value" class="prototype-feedback" role="alert">
        {{ live.result.error.value || live.choices.error.value }}
      </p>
      <div class="workspace">
        <section class="panel order-panel" aria-labelledby="order-title">
          <h2 id="order-title" class="section-heading">订单信息</h2>
          <dl class="order-facts">
            <div class="fact-row">
              <dt>
                <span class="fact-icon"
                  ><img src="/delivery-assets/ops-orders/order-number.svg" alt="" /></span
                ><span>订单号</span>
              </dt>
              <dd>
                <span class="order-id" :title="live.order.value?.order_no || ''">{{
                  formatOrderNumber(live.order.value?.order_no, live.order.value?.created_at)
                }}</span
                ><span class="pending-badge" data-testid="order-status">{{
                  live.order.value ? live.orderLabels[live.order.value.status] : '暂无订单'
                }}</span>
              </dd>
            </div>
            <div class="fact-row">
              <dt>
                <span class="fact-icon"
                  ><img src="/delivery-assets/ops-orders/delivery-route.svg" alt="" /></span
                ><span>配送路线</span>
              </dt>
              <dd class="delivery-value">
                <span>{{ live.station.value?.station_name || live.order.value?.station_id || '--' }} →</span
                ><span>{{ live.node.value?.node_name || live.order.value?.node_id || '--' }}</span>
              </dd>
            </div>
            <div class="fact-row">
              <dt>
                <span class="fact-icon"><img src="/delivery-assets/ops-orders/recipient.svg" alt="" /></span
                ><span>收件人</span>
              </dt>
              <dd>
                <span>{{ live.order.value?.recipient_name || '--' }}</span
                ><span class="recipient-phone">{{ live.order.value?.recipient_phone || '--' }}</span>
              </dd>
            </div>
            <div class="fact-row">
              <dt>
                <span class="fact-icon"><img src="/delivery-assets/ops-orders/parcel.svg" alt="" /></span
                ><span>包裹类型</span>
              </dt>
              <dd>
                {{ live.order.value?.package_type || '--'
                }}<small v-if="live.order.value" class="parcel-description"
                  >{{ live.order.value.package_name }} · {{ live.order.value.package_quantity }} 件</small
                >
              </dd>
            </div>
            <div class="fact-row">
              <dt>
                <span class="fact-icon"><img src="/delivery-assets/ops-orders/weight.svg" alt="" /></span
                ><span>重量</span>
              </dt>
              <dd>{{ live.order.value?.package_weight_kg ?? '--' }} kg</dd>
            </div>
            <div class="fact-row">
              <dt>
                <span class="fact-icon"><img src="/delivery-assets/ops-orders/remark.svg" alt="" /></span
                ><span>备注</span>
              </dt>
              <dd>{{ live.order.value?.remark || (live.order.value ? '无' : '--') }}</dd>
            </div>
            <div class="fact-row">
              <dt>
                <span class="fact-icon"><img src="/delivery-assets/ops-orders/time.svg" alt="" /></span
                ><span>创建时间</span>
              </dt>
              <dd>
                <time>{{ live.shownTime(live.order.value?.created_at) }}</time>
              </dd>
            </div>
          </dl>
          <figure class="route-card">
            <h3>配送路线示意</h3>
            <div class="map-stage" role="group" aria-label="按订单起终点坐标展示的配送路线">
              <ComputerMap
                ref="computerMap"
                toolbar-top
                :scene="live.mapScene.value"
                :status-text="live.mapTrack.status.value"
                :icons="{
                  station: '/delivery-assets/ops-orders/origin-pin.svg',
                  node: '/delivery-assets/ops-orders/destination-pin.svg',
                  stationSize: [34, 42],
                  nodeSize: [34, 42],
                }"
              />
            </div>
            <figcaption class="map-legend">
              <span><img src="/delivery-assets/ops-orders/legend-route.svg" alt="" />推荐航线</span
              ><span><img src="/delivery-assets/ops-orders/landing-point.svg" alt="" />智能起降点</span
              ><span><img src="/delivery-assets/ops-orders/wifi.svg" alt="" />推荐覆盖路段</span>
            </figcaption>
          </figure>
        </section>
        <section class="panel device-panel" aria-labelledby="device-title">
          <h2 id="device-title" class="section-heading">选择执行设备</h2>
          <div class="device-options">
            <label
              v-for="device in live.visibleDevices.value"
              :key="device.drone_id"
              class="device-card"
              :class="{
                selected: live.selected.value === device.drone_id,
                unavailable: !live.available(device),
              }"
            >
              <img
                class="drone-picture"
                src="/delivery-assets/ops-workbench-notifications/drone-device.png"
                alt="配送无人机"
              />
              <div class="device-info">
                <div class="device-heading">
                  <h3>{{ device.drone_name }}</h3>
                  <span class="online-badge">{{ device.is_online ? '在线' : '离线' }}</span>
                </div>
                <dl class="device-stats">
                  <dt>电量</dt>
                  <dd><img src="/delivery-assets/ops-orders/battery.svg" alt="" /><span>--</span></dd>
                  <dt>Agent 连接</dt>
                  <dd :class="{ connected: device.is_online }">
                    <img src="/delivery-assets/ops-orders/wifi.svg" alt="" /><span>{{
                      device.is_online ? '已连接' : '未连接'
                    }}</span>
                  </dd>
                  <dt>当前 Mission</dt>
                  <dd>{{ device.active_mission_id || '--' }}</dd>
                  <dt>绑定 Agent</dt>
                  <dd>{{ device.agent_id || '--' }}</dd>
                </dl>
              </div>
              <input
                v-model="live.selected.value"
                class="device-selector prototype-device-radio"
                type="radio"
                name="execution-device"
                :value="device.drone_id"
                :aria-label="'选择 ' + device.drone_name"
                :disabled="!live.available(device) || !!live.devices.error.value"
              />
            </label>
            <article v-if="!live.filteredDevices.value.length" class="device-card">
              <img
                class="drone-picture"
                src="/delivery-assets/ops-workbench-notifications/drone-device.png"
                alt="无人机示意图"
              />
              <p>{{ live.devices.loading.value ? '设备加载中...' : '暂无符合条件的执行设备' }}</p>
            </article>
          </div>
          <div class="prototype-device-filter">
            <el-input
              v-model="live.deviceSearch.value"
              placeholder="搜索设备"
              aria-label="搜索执行设备"
              clearable
            /><el-pagination
              v-model:current-page="live.devicePage.value"
              :page-size="2"
              :total="live.filteredDevices.value.length"
              layout="prev, next, total"
            />
          </div>
          <p
            v-if="live.devices.error.value || live.locations.error.value"
            class="prototype-feedback"
            role="alert"
          >
            {{ live.devices.error.value || live.locations.error.value }}
          </p>
          <section class="agent-panel" aria-labelledby="agent-title">
            <h3 id="agent-title">当前绑定 Agent 详情</h3>
            <div class="agent-content">
              <div class="agent-picture">
                <img src="/delivery-assets/ops-orders/agent-device.png" alt="黑色 Agent 设备" />
              </div>
              <dl class="agent-facts">
                <div>
                  <dt>Agent 名称</dt>
                  <dd>{{ live.agent.value?.agent_id || '--' }}</dd>
                </div>
                <div>
                  <dt>版本号</dt>
                  <dd>{{ live.agent.value?.agent_version || '--' }}</dd>
                </div>
                <div>
                  <dt>最后心跳时间</dt>
                  <dd>
                    <time>{{ live.shownTime(live.agent.value?.last_heartbeat_at) }}</time>
                  </dd>
                </div>
                <div>
                  <dt>在线状态</dt>
                  <dd class="connected">
                    <img src="/delivery-assets/ops-orders/check-pass.svg" alt="" /><span>{{
                      live.agent.value ? (live.agent.value.is_online ? '在线' : '离线') : '--'
                    }}</span>
                  </dd>
                </div>
              </dl>
            </div>
          </section>
        </section>
        <section class="panel check-panel" aria-labelledby="check-title">
          <h2 id="check-title" class="section-heading">起飞前检查</h2>
          <ul class="check-list">
            <li v-for="check in live.checks.value" :key="check.label">
              <img
                src="/delivery-assets/ops-orders/check-pass.svg"
                alt=""
                :class="{ 'check-inactive': !check.pass }"
              /><span class="check-description">{{ check.label }}</span
              ><span class="pass-label" :class="{ 'check-inactive': !check.pass }">{{
                check.pass === null ? '暂无遥测' : check.pass ? '通过' : '未就绪'
              }}</span>
            </li>
          </ul>
        </section>
      </div>
      <footer class="action-bar">
        <button class="back-button" type="button" @click="live.router.push('/ops/workbench?orders=all')">
          返回订单列表
        </button>
        <div class="primary-actions">
          <button
            v-if="live.cancelAllowed.value"
            class="back-button"
            :disabled="live.busy.value"
            @click="live.open('cancel')"
          >
            取消订单
          </button>
          <button
            v-if="live.order.value?.status === 'CREATED'"
            class="save-button"
            :disabled="live.busy.value || !!live.result.error.value"
            @click="live.open('confirm')"
          >
            确认订单
          </button>
          <button
            v-if="live.order.value?.active_mission_id"
            class="create-button"
            @click="live.router.push('/ops/missions/' + live.order.value.active_mission_id)"
          >
            进入任务监控
          </button>
          <button
            v-else
            class="create-button"
            :disabled="!live.assignable.value || live.busy.value"
            @click="live.open('assign')"
          >
            创建 Mission 并进入确认
          </button>
        </div>
      </footer>
    </main>
    <OpsActionDialog
      :open="!!live.dialog.value"
      :title="
        live.dialog.value === 'assign'
          ? '确认创建 Mission'
          : live.dialog.value === 'confirm'
            ? '确认订单'
            : '取消订单'
      "
      :confirm-text="
        live.dialog.value === 'assign'
          ? '确认创建 Mission'
          : live.dialog.value === 'confirm'
            ? '确认通过'
            : '确认取消'
      "
      :facts="[
        {
          label: '订单号',
          value: formatOrderNumber(live.order.value?.order_no, live.order.value?.created_at),
        },
        { label: '无人机', value: live.drone.value?.drone_id || '--' },
        { label: 'Agent', value: live.agent.value?.agent_id || '--' },
        { label: '收货节点', value: live.node.value?.node_name || live.order.value?.node_id || '--' },
      ]"
      :warning="
        live.dialog.value === 'assign'
          ? '本次只分配设备并创建任务，不会立即起飞；开始配送需在任务监控中再次确认。'
          : '请核对当前订单信息后提交。'
      "
      :require-reason="live.dialog.value !== 'assign'"
      :default-reason="live.dialog.value === 'confirm' ? ORDER_CONFIRM_REASON : ''"
      :reason-options="live.dialog.value === 'confirm' ? ORDER_CONFIRM_REASON_OPTIONS : []"
      :busy="live.busy.value"
      :error="live.actionError.value"
      :disabled="
        !!live.result.error.value ||
        (live.dialog.value === 'assign'
          ? !live.assignable.value
          : live.dialog.value === 'confirm'
            ? live.order.value?.status !== 'CREATED'
            : !live.cancelAllowed.value)
      "
      @close="live.dialog.value = ''"
      @confirm="live.execute"
    />
  </div>
</template>
<style scoped src="./ops-orders.css"></style>
<style scoped>
.prototype-order-picker,
.prototype-device-filter {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin: 0 0 16px;
}
.prototype-order-picker .el-select {
  width: min(520px, 100%);
}
.prototype-device-filter {
  margin-top: 12px;
}
.prototype-device-filter .el-input {
  width: 180px;
}
.prototype-feedback {
  color: #b72f2f;
  padding: 8px 0;
}
.prototype-refresh {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  cursor: pointer;
}
.order-id,
.order-facts dd,
.device-heading h3,
.device-stats dd,
.agent-facts dd {
  overflow-wrap: anywhere;
  white-space: normal;
}
.parcel-description {
  display: block;
  color: #7c8491;
  font-size: 12px;
}
.prototype-device-radio {
  appearance: none;
  border: 0;
  margin: 0;
  background: url('/delivery-assets/ops-orders/unselected.svg') center / contain no-repeat;
  cursor: pointer;
}
.prototype-device-radio:checked {
  background-image: url('/delivery-assets/ops-orders/selected.svg');
}
.device-card {
  cursor: pointer;
}
.device-card.unavailable {
  opacity: 0.65;
}
.check-inactive {
  filter: grayscale(1);
  color: #9b9fa6 !important;
  opacity: 0.6;
}
button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
<style scoped>
.map-stage > .flight-route,
.map-stage > .map-point,
.map-stage > .waypoint,
.map-stage > .route-estimate {
  pointer-events: none;
}
</style>
