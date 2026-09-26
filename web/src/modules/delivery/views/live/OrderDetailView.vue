<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Back, Refresh } from '@element-plus/icons-vue'
import WorkspaceHeader from '../../components/WorkspaceHeader.vue'
import MissionProgress from '../../components/MissionProgress.vue'
import { deliveryApi } from '../../api/delivery'
import { createSubmission, useDeliveryQuery } from '../../composables/useDeliveryQuery'
import { canAssign, canCancel, orderLabels, time } from '../../types/delivery'
import { ORDER_CONFIRM_REASON, ORDER_CONFIRM_REASON_OPTIONS } from '../../constants/operation-reasons'
import { formatOrderNumber } from '../../utils/order-number'
import { SCREENSHOT_MODE } from '@/config/presentation'
import '../../styles/live-delivery.css'

const props = defineProps<{ operator?: boolean }>()
const route = useRoute()
const router = useRouter()
const id = computed(() => String(route.params.orderId || route.query.order || ''))
const result = useDeliveryQuery(
  () => id.value,
  async (signal) => {
    const order = await deliveryApi.order(id.value, signal)
    const mission = order.active_mission_id
      ? await deliveryApi.mission(order.active_mission_id, signal)
      : undefined
    return { order, mission }
  },
)
const locations = useDeliveryQuery(
  () => 'locations',
  (signal) => deliveryApi.locations(signal),
  30000,
)
const devices = useDeliveryQuery(
  () => (props.operator ? id.value : ''),
  (signal) => deliveryApi.devices(signal),
  5000,
)
const order = computed(() => result.value.value?.order)
const selected = ref('')
const deviceSearch = ref('')
const devicePage = ref(1)
const availableOnly = ref(true)
const filteredDevices = computed(() =>
  (devices.value.value?.drones || [])
    .filter(
      (d) =>
        (!availableOnly.value || available(d.drone_id)) &&
        `${d.drone_name} ${d.drone_id} ${d.agent_id}`
          .toLowerCase()
          .includes(deviceSearch.value.toLowerCase()),
    )
    .sort(
      (a, b) =>
        Number(available(b.drone_id)) - Number(available(a.drone_id)) || a.drone_id.localeCompare(b.drone_id),
    ),
)
const visibleDevices = computed(() =>
  filteredDevices.value.slice((devicePage.value - 1) * 10, devicePage.value * 10),
)
const drone = computed(() => devices.value.value?.drones.find((d) => d.drone_id === selected.value))
const agent = computed(() => devices.value.value?.agents.find((a) => a.agent_id === drone.value?.agent_id))
const station = computed(() =>
  locations.value.value?.stations.find((s) => s.station_id === order.value?.station_id),
)
const node = computed(() => locations.value.value?.nodes.find((n) => n.node_id === order.value?.node_id))
const assignable = computed(
  () =>
    !!drone.value &&
    canAssign(drone.value, agent.value) &&
    !!station.value &&
    !!node.value &&
    !devices.error.value &&
    !locations.error.value,
)
const dialog = ref<'confirm' | 'assign' | 'cancel' | ''>('')
const busy = ref(false)
const reason = ref('')
const checked = ref(false)
const actionError = ref('')
const submission = createSubmission()
const cancelAllowed = computed(() => !!order.value && canCancel(order.value, result.value.value?.mission))
const actionAllowed = computed(
  () =>
    !!order.value &&
    !result.error.value &&
    (dialog.value === 'confirm'
      ? order.value.status === 'CREATED'
      : dialog.value === 'assign'
        ? order.value.status === 'CONFIRMED' && assignable.value
        : cancelAllowed.value),
)
function open(action: typeof dialog.value) {
  dialog.value = action
  reason.value = action === 'confirm' ? ORDER_CONFIRM_REASON : ''
  checked.value = false
  actionError.value = ''
}
function available(droneId: string) {
  const d = devices.value.value?.drones.find((item) => item.drone_id === droneId)
  return (
    !!d &&
    canAssign(
      d,
      devices.value.value?.agents.find((a) => a.agent_id === d.agent_id),
    )
  )
}
async function execute() {
  if (
    !order.value ||
    busy.value ||
    !actionAllowed.value ||
    !checked.value ||
    (dialog.value !== 'assign' && !reason.value.trim())
  )
    return
  busy.value = true
  actionError.value = ''
  const action = dialog.value
  const current = order.value
  try {
    if (action === 'assign' && drone.value && agent.value) {
      const body = {
        order_id: current.order_id,
        drone_id: drone.value.drone_id,
        agent_id: agent.value.agent_id,
        expected_order_version: current.version,
      }
      const mission = await deliveryApi.assign(body, submission.key({ action, body }))
      submission.reset()
      dialog.value = ''
      ElMessage.success('任务已分配，尚未开始配送')
      await router.push(`/ops/missions/${mission.mission_id}`)
    } else {
      const body = { reason: reason.value.trim(), expected_version: current.version }
      const key = submission.key({ action, id: current.order_id, body })
      if (action === 'confirm') await deliveryApi.confirm(current.order_id, body, key)
      else await deliveryApi.cancel(current.order_id, body, key)
      submission.reset()
      dialog.value = ''
      ElMessage.success(action === 'confirm' ? '订单已确认，可以分配设备' : '订单已取消')
    }
  } catch (e) {
    actionError.value = e instanceof Error ? e.message : '操作失败'
  } finally {
    busy.value = false
    await result.refresh()
  }
}
</script>
<template>
  <div class="live-delivery" data-live="order-detail">
    <WorkspaceHeader :role="operator ? 'OPERATOR' : 'USER'" />
    <main class="live-main">
      <header class="live-heading">
        <div class="live-tools">
          <button
            class="live-button icon"
            title="返回订单列表"
            aria-label="返回订单列表"
            @click="router.push(operator ? '/ops/orders' : '/user/orders')"
          >
            <Back />
          </button>
          <h1>{{ operator ? '订单确认与调度' : '订单详情' }}</h1>
        </div>
        <button
          class="live-button icon"
          title="刷新订单详情"
          aria-label="刷新订单详情"
          :disabled="result.loading.value"
          @click="result.refresh"
        >
          <Refresh />
        </button>
      </header>
      <p v-if="route.name === 'order-success' && order" class="live-notice success" role="status">
        订单已提交，可在此查看后续配送进度。
      </p>
      <p v-if="result.error.value" class="live-notice error" role="alert">
        {{ result.error.value }}，操作暂不可用。
      </p>
      <p v-if="result.loading.value && !order" class="live-empty" role="status">订单详情加载中...</p>
      <template v-if="order">
        <div class="live-detail-grid">
          <section class="live-section">
            <div class="live-section-heading">
              <h2>订单信息</h2>
              <span class="live-status" :data-status="order.status" data-testid="order-status">{{
                orderLabels[order.status]
              }}</span>
            </div>
            <dl class="live-facts">
              <div>
                <dt>订单号</dt>
                <dd data-testid="order-number" :title="order.order_no">
                  {{ formatOrderNumber(order.order_no, order.created_at) }}
                </dd>
              </div>
              <div>
                <dt>配送站</dt>
                <dd>{{ station?.station_name || order.station_id }}</dd>
              </div>
              <div>
                <dt>收货节点</dt>
                <dd>{{ node?.node_name || order.node_id }}</dd>
              </div>
              <div>
                <dt>收件人</dt>
                <dd>{{ order.recipient_name }}</dd>
              </div>
              <div>
                <dt>联系电话</dt>
                <dd>{{ order.recipient_phone }}</dd>
              </div>
              <div>
                <dt>包裹名称</dt>
                <dd>{{ order.package_name }}</dd>
              </div>
              <div>
                <dt>包裹类型</dt>
                <dd>{{ order.package_type }}</dd>
              </div>
              <div>
                <dt>数量 / 重量</dt>
                <dd>{{ order.package_quantity }} 件 / {{ order.package_weight_kg }} kg</dd>
              </div>
              <div>
                <dt>备注</dt>
                <dd>{{ order.remark || '无' }}</dd>
              </div>
              <div>
                <dt>创建时间</dt>
                <dd>{{ time(order.created_at) }}</dd>
              </div>
              <div>
                <dt>更新时间</dt>
                <dd>{{ time(order.updated_at) }}</dd>
              </div>
            </dl>
            <div class="live-tools">
              <button
                v-if="operator && order.status === 'CREATED'"
                class="live-button primary"
                :disabled="busy || !!result.error.value"
                @click="open('confirm')"
              >
                确认订单</button
              ><button
                v-if="cancelAllowed"
                class="live-button danger"
                :disabled="busy || !!result.error.value"
                @click="open('cancel')"
              >
                取消订单
              </button>
            </div>
          </section>
          <section v-if="operator && ['CREATED', 'CONFIRMED'].includes(order.status)" class="live-section">
            <div class="live-section-heading">
              <h2>选择执行设备</h2>
              <button
                class="live-button icon"
                title="刷新设备"
                aria-label="刷新设备"
                :disabled="devices.loading.value"
                @click="devices.refresh"
              >
                <Refresh />
              </button>
            </div>
            <div class="live-filters">
              <input
                v-model="deviceSearch"
                class="live-input"
                type="search"
                aria-label="搜索执行设备"
                placeholder="设备名称或编号"
                @input="devicePage = 1"
              />
              <label
                ><input
                  v-model="availableOnly"
                  type="checkbox"
                  @change="devicePage = 1"
                />仅显示可分配设备</label
              >
            </div>
            <p v-if="order.status === 'CREATED'" class="live-notice">订单尚未确认。</p>
            <p v-if="devices.error.value || locations.error.value" class="live-notice error" role="alert">
              {{ devices.error.value || locations.error.value }}
            </p>
            <p v-if="locations.value.value && (!station || !node)" class="live-notice error">
              订单关联的配送站或节点已停用，不能创建新任务。
            </p>
            <p v-if="devices.value.value && !filteredDevices.length" class="live-empty">
              暂无符合条件的执行设备
            </p>
            <label
              v-for="device in visibleDevices"
              :key="device.drone_id"
              class="live-device"
              :class="{ selected: selected === device.drone_id, unavailable: !available(device.drone_id) }"
            >
              <input
                v-model="selected"
                type="radio"
                name="execution-device"
                :value="device.drone_id"
                :disabled="!available(device.drone_id) || !!devices.error.value"
                :aria-label="`选择 ${device.drone_name}`"
              />
              <img
                src="/delivery-assets/ops-workbench-notifications/drone-device.png"
                alt="配送无人机"
              />
              <div>
                <h3>{{ device.drone_name }}</h3>
                <p class="live-muted">{{ device.drone_id }} / {{ device.agent_id || '未绑定 Agent' }}</p>
                <p>
                  {{
                    available(device.drone_id)
                      ? '在线空闲'
                      : device.is_reconciliation_required
                        ? '待核对，暂不可分配'
                        : !device.is_online
                          ? '离线，暂不可分配'
                          : '设备忙碌、停用或暂不可调度'
                  }}
                </p>
              </div>
            </label>
            <div class="live-pagination">
              <el-pagination
                v-model:current-page="devicePage"
                :page-size="10"
                :total="filteredDevices.length"
                layout="prev, pager, next, total"
                :pager-count="5"
              />
            </div>
            <dl v-if="agent" class="live-facts">
              <div>
                <dt>Agent 版本</dt>
                <dd>{{ agent.agent_version || '未知' }}</dd>
              </div>
              <div>
                <dt>最近心跳</dt>
                <dd>{{ time(agent.last_heartbeat_at) }}</dd>
              </div>
            </dl>
            <button
              class="live-button primary"
              :disabled="order.status !== 'CONFIRMED' || !assignable || busy || !!result.error.value"
              @click="open('assign')"
            >
              分配设备并创建任务
            </button>
          </section>
          <section v-else-if="!order.active_mission_id" class="live-section">
            <h2>配送进度</h2>
            <p class="live-empty">
              {{
                ['CANCELLED', 'FAILED'].includes(order.status)
                  ? orderLabels[order.status]
                  : '等待运营确认并分配配送任务'
              }}
            </p>
          </section>
          <MissionProgress
            v-else
            :key="order.active_mission_id"
            :mission-id="order.active_mission_id"
            :operator="operator"
          />
        </div>
      </template>
      <el-dialog
        :model-value="!!dialog"
        :title="dialog === 'confirm' ? '确认订单' : dialog === 'assign' ? '确认分配配送任务' : '取消订单'"
        width="min(560px, 92vw)"
        :close-on-click-modal="!busy"
        :close-on-press-escape="!busy"
        :show-close="!busy"
        @close="dialog = ''"
      >
        <div class="live-dialog-copy">
          <p :title="order?.order_no">{{ formatOrderNumber(order?.order_no, order?.created_at) }}</p>
          <p v-if="dialog === 'assign'">
            {{ drone?.drone_name }} / {{ agent?.agent_id }}。本次只分配任务，开始配送需另行确认。
          </p>
          <template v-else>
            <el-select
              v-if="dialog === 'confirm'"
              v-model="reason"
              class="live-input"
              aria-label="选择常用原因"
            >
              <el-option
                v-for="option in ORDER_CONFIRM_REASON_OPTIONS"
                :key="option"
                :label="option"
                :value="option"
              />
            </el-select>
            <label class="live-form-field"
              >操作原因<textarea v-model="reason" class="live-input" maxlength="500" aria-label="操作原因" />
            </label>
          </template>
          <label
            ><input v-model="checked" type="checkbox" /> 我已核对当前订单{{
              dialog === 'assign' && !SCREENSHOT_MODE ? '和模拟设备' : ''
            }}</label
          >
          <p v-if="actionError" role="alert" class="live-notice error">{{ actionError }}</p>
          <p v-if="!actionAllowed" class="live-notice">订单或设备状态已变化，请关闭弹窗后刷新确认。</p>
        </div>
        <template #footer
          ><el-button :disabled="busy" @click="dialog = ''">返回</el-button
          ><el-button
            type="primary"
            :loading="busy"
            :disabled="!checked || !actionAllowed || (dialog !== 'assign' && !reason.trim())"
            @click="execute"
            >{{
              dialog === 'assign' ? '确认分配' : dialog === 'confirm' ? '确认通过' : '确认取消'
            }}</el-button
          ></template
        >
      </el-dialog>
    </main>
  </div>
</template>
