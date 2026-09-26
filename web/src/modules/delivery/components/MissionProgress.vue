<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { deliveryApi, type Schema } from '../api/delivery'
import { createSubmission, useDeliveryQuery } from '../composables/useDeliveryQuery'
import { commandLabels, missionLabels, terminal, time } from '../types/delivery'
import { useSessionStore } from '@/stores/session'
import { MISSION_START_REASON, MISSION_START_REASON_OPTIONS } from '../constants/operation-reasons'

const props = defineProps<{ missionId: string; operator?: boolean }>()
const session = useSessionStore()
let cacheKey = ''
let events: Schema['MissionEvent'][] = []
const latestCommand = ref('')
const progress = useDeliveryQuery(
  () => props.missionId,
  async (signal) => {
    const id = props.missionId
    const key = `${session.identity?.user_id}:${id}`
    if (key !== cacheKey) {
      cacheKey = key
      events = []
      latestCommand.value = ''
    }
    const mission = await deliveryApi.mission(id, signal)
    const nextEvents = [...events]
    for (let page = 0; page < 10; page++) {
      const batch = await deliveryApi.events(id, nextEvents.at(-1)?.sequence ?? 0, signal)
      nextEvents.push(...batch)
      if (batch.length < 100) break
    }
    const commandId = latestCommand.value || mission.start_command_id
    const command = props.operator && commandId ? await deliveryApi.command(commandId, signal) : undefined
    if (!signal.aborted && cacheKey === key) events = nextEvents.slice(-1000)
    return { mission, events: nextEvents.slice(-1000), command }
  },
  2000,
)
const devices = useDeliveryQuery(
  () => (props.operator ? props.missionId : ''),
  (signal) => deliveryApi.devices(signal),
  5000,
)
const mission = computed(() => progress.value.value?.mission)
const agent = computed(() => devices.value.value?.agents.find((a) => a.agent_id === mission.value?.agent_id))
const drone = computed(() => devices.value.value?.drones.find((d) => d.drone_id === mission.value?.drone_id))
const ready = computed(
  () =>
    !devices.error.value &&
    !!agent.value?.is_online &&
    !!drone.value?.is_online &&
    drone.value.flight_controller_type === 'SimulatedFlightController' &&
    !['DISABLED', 'MAINTENANCE'].includes(drone.value.status) &&
    !agent.value.is_reconciliation_required &&
    !drone.value.is_reconciliation_required &&
    agent.value.active_mission_id === props.missionId &&
    drone.value.active_mission_id === props.missionId,
)
const commandPending = computed(
  () =>
    !!progress.value.value?.command &&
    !['SUCCEEDED', 'REJECTED', 'FAILED', 'TIMED_OUT'].includes(progress.value.value.command.status),
)
const safe = computed(
  () =>
    !!mission.value &&
    !progress.error.value &&
    !mission.value.has_event_gap &&
    !mission.value.is_reconciliation_required,
)
const startable = computed(
  () => safe.value && ready.value && mission.value?.status === 'ASSIGNED' && !mission.value.start_command_id,
)
const abortable = computed(
  () =>
    safe.value &&
    ready.value &&
    !!mission.value?.start_command_id &&
    !terminal(mission.value.status) &&
    !(progress.value.value?.command?.command_type === 'MISSION_ABORT' && commandPending.value),
)
const dialog = ref<'start' | 'abort' | ''>('')
const agreed = ref(false)
const reason = ref('')
const busy = ref(false)
const actionError = ref('')
const submission = createSubmission()
function open(action: 'start' | 'abort') {
  dialog.value = action
  agreed.value = false
  reason.value = action === 'start' ? MISSION_START_REASON : ''
  actionError.value = ''
}
async function execute() {
  if (busy.value || !agreed.value || !reason.value.trim() || !mission.value) return
  const action = dialog.value
  if (action === 'start' ? !startable.value : !abortable.value) return
  busy.value = true
  actionError.value = ''
  const id = props.missionId
  const body = { reason: reason.value.trim(), expected_version: mission.value.version }
  const key = submission.key({ id, action, body })
  try {
    const command =
      action === 'start' ? await deliveryApi.start(id, body, key) : await deliveryApi.abort(id, body, key)
    latestCommand.value = command.command_id
    submission.reset()
    dialog.value = ''
    ElMessage.success('命令已受理，等待 Agent 回传执行结果')
  } catch (e) {
    actionError.value = e instanceof Error ? e.message : '命令提交失败'
  } finally {
    busy.value = false
    await progress.refresh()
    await devices.refresh()
  }
}
</script>
<template>
  <section class="live-section" aria-label="配送任务进度">
    <div class="live-section-heading">
      <h2>配送进度</h2>
      <div class="live-tools">
        <label><input v-model="progress.automatic.value" type="checkbox" />自动刷新</label>
        <button
          class="live-button icon"
          aria-label="刷新配送进度"
          title="刷新配送进度"
          :disabled="progress.loading.value"
          @click="progress.refresh"
        >
          <Refresh />
        </button>
      </div>
    </div>
    <p v-if="progress.error.value" class="live-notice error" role="alert">
      {{ progress.error.value }}，进度暂未更新。
    </p>
    <p v-if="!mission && progress.loading.value" class="live-empty" role="status">配送进度加载中...</p>
    <template v-if="mission">
      <div class="live-tools">
        <span class="live-status" :data-status="mission.status" data-testid="mission-status">{{
          missionLabels[mission.status]
        }}</span
        ><span class="live-muted">{{ time(mission.updated_at) }}</span>
      </div>
      <dl class="live-facts">
        <div>
          <dt>任务编号</dt>
          <dd>{{ mission.mission_id }}</dd>
        </div>
        <div>
          <dt>执行设备</dt>
          <dd>{{ mission.drone_id }} / {{ mission.agent_id }}</dd>
        </div>
      </dl>
      <p
        v-if="mission.is_reconciliation_required || mission.has_event_gap"
        class="live-notice error"
        role="alert"
      >
        任务状态需要核对{{
          mission.has_event_gap ? '，回传事件存在缺口' : ''
        }}。操作已锁定，当前状态不能作为完整执行结果。
      </p>
      <p v-if="operator && devices.error.value" class="live-notice error" role="alert">
        设备状态查询失败：{{ devices.error.value }}
      </p>
      <p v-else-if="operator && !ready && !terminal(mission.status)" class="live-notice">
        模拟设备未就绪、已离线或正在等待心跳，暂不可发送执行命令。
      </p>
      <div
        v-if="progress.value.value?.command"
        class="live-notice"
        :class="{ error: ['REJECTED', 'FAILED', 'TIMED_OUT'].includes(progress.value.value.command.status) }"
      >
        {{
          progress.value.value.command.command_type === 'MISSION_ABORT' ? '中止命令' : '启动命令'
        }}：<strong>{{ commandLabels[progress.value.value.command.status] }}</strong>
        <span v-if="progress.value.value.command.error_code">
          · {{ progress.value.value.command.error_code }}</span
        >
      </div>
      <p v-else-if="mission.start_command_id && mission.status === 'ASSIGNED'" class="live-notice">
        启动命令已受理，等待 Agent 回传。
      </p>
      <div v-if="operator" class="live-tools">
        <button
          v-if="mission.status === 'ASSIGNED' && !mission.start_command_id"
          class="live-button primary"
          :disabled="busy || !startable"
          @click="open('start')"
        >
          开始模拟配送
        </button>
        <button
          v-if="mission.start_command_id && !terminal(mission.status)"
          class="live-button danger"
          :disabled="busy || !abortable"
          @click="open('abort')"
        >
          人工中止
        </button>
      </div>
      <ol v-if="progress.value.value?.events.length" class="live-event-list" aria-label="Agent 配送事件">
        <li v-for="event in progress.value.value.events" :key="event.event_id">
          <strong>{{ missionLabels[event.to_state as Schema['MissionStatus']] || event.event_type }}</strong>
          <span v-if="event.is_simulated" class="simulation">模拟</span
          ><time>{{ time(event.occurred_at) }}</time>
          <p>
            #{{ event.sequence }} · {{ event.source }}<span v-if="event.reason"> · {{ event.reason }}</span>
          </p>
        </li>
      </ol>
      <p v-else class="live-empty">
        {{ mission.start_command_id ? '等待 Agent 回传配送事件' : '任务已分配，尚未开始配送' }}
      </p>
      <p v-if="(progress.value.value?.events.length ?? 0) >= 1000" class="live-muted">
        显示最近 1000 条执行事件。
      </p>
    </template>
    <el-dialog
      :model-value="!!dialog"
      :title="dialog === 'start' ? '确认开始模拟配送' : '确认中止任务'"
      width="min(560px, 92vw)"
      :close-on-click-modal="!busy"
      :close-on-press-escape="!busy"
      :show-close="!busy"
      @close="dialog = ''"
    >
      <div class="live-dialog-copy">
        <p>
          {{
            dialog === 'start'
              ? '将向当前绑定的模拟 Agent 下发配送任务，不连接真实无人机。'
              : '将向 Agent 发送中止请求。请求受理不代表中止完成，已经发生的投件记录会保留。'
          }}
        </p>
        <dl>
          <div>
            <dt>无人机</dt>
            <dd>{{ mission?.drone_id }}</dd>
          </div>
          <div>
            <dt>Agent</dt>
            <dd>{{ mission?.agent_id }}</dd>
          </div>
        </dl>
        <el-select v-if="dialog === 'start'" v-model="reason" class="live-input" aria-label="选择常用原因">
          <el-option
            v-for="option in MISSION_START_REASON_OPTIONS"
            :key="option"
            :label="option"
            :value="option"
          />
        </el-select>
        <label class="live-form-field"
          >操作原因<textarea v-model="reason" class="live-input" maxlength="500" aria-label="操作原因" />
        </label>
        <label><input v-model="agreed" type="checkbox" /> 我已核对当前任务和模拟设备</label>
        <p v-if="actionError" role="alert" class="live-notice error">{{ actionError }}</p>
      </div>
      <template #footer
        ><el-button :disabled="busy" @click="dialog = ''">取消</el-button
        ><el-button
          type="primary"
          :loading="busy"
          :disabled="!agreed || !reason.trim() || (dialog === 'start' ? !startable : !abortable)"
          @click="execute"
          >{{ dialog === 'start' ? '确认开始' : '确认中止' }}</el-button
        ></template
      >
    </el-dialog>
  </section>
</template>
