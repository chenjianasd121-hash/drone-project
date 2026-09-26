import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useSessionStore } from '@/stores/session'
import {
  exceptionsApi,
  type ExceptionDetail,
  type ExceptionMethod,
  type ExceptionQuery,
  type ExceptionSummary,
} from '../api/exceptions'
import { deliveryApi, type Schema } from '../api/delivery'
import { createSubmission, useDeliveryQuery } from './useDeliveryQuery'
import { useMissionMap } from './useMapData'
import { commandLabels, missionLabels, terminal, time } from '../types/delivery'

export const exceptionStatuses = { PENDING: '待处理', PROCESSING: '处理中', CLOSED: '已关闭' } as const
export const exceptionSeverities = { HIGH: '高优先级', MEDIUM: '中优先级', LOW: '低优先级' } as const
export const exceptionTypes = {
  LOW_BATTERY: '低电量告警',
  HEARTBEAT_TIMEOUT: '心跳超时',
  VISION_FAILURE: '视觉识别失败',
  MISSION_FAILURE: '任务执行失败',
  DEVICE_HEALTH: '设备健康异常',
  RECONCILIATION: '任务状态待核对',
} as const
export const exceptionMethods: Record<ExceptionMethod | 'REQUEST_ABORT', string> = {
  MONITOR: '继续观察',
  CONTACT_SAFETY: '联系现场安全员',
  RESOLVED: '已核实恢复，关闭异常',
  FALSE_POSITIVE: '已核实误报，关闭异常',
  REQUEST_ABORT: '申请人工中止',
}

export function useOpsExceptions() {
  const session = useSessionStore()
  const router = useRouter()
  const route = useRoute()
  const selected = ref(typeof route.query.exception === 'string' ? route.query.exception : '')
  const filter = reactive({
    status: 'PENDING' as ExceptionQuery['status'] | '',
    severity: '' as ExceptionQuery['severity'] | '',
    type: '' as ExceptionQuery['type'] | '',
    keyword: '',
    page: 1,
  })
  const filtersOpen = ref(false)
  const automatic = ref(true)
  const busy = ref(false)
  const feedback = ref('')
  const sourceOpen = ref(false)
  const historyOpen = ref(false)
  const form = reactive({ method: '' as ExceptionMethod | '', note: '', confirmed: false })
  const baseline = ref(JSON.stringify(['', '']))
  const version = ref(0)
  const draftVersion = ref(0)
  let formId = ''
  let disposed = false
  const now = ref(Date.now())
  const clock = setInterval(() => {
    now.value = Date.now()
  }, 1000)
  const recordSubmission = createSubmission()
  const draftSubmission = createSubmission()
  const abortSubmission = createSubmission()
  const dirty = computed(() => JSON.stringify([form.method, form.note]) !== baseline.value)
  const query = computed<ExceptionQuery>(() => ({
    page_no: filter.page,
    page_size: 5,
    status: filter.status || undefined,
    severity: filter.severity || undefined,
    type: filter.type || undefined,
    keyword: filter.keyword.trim() || undefined,
  }))
  const list = useDeliveryQuery(
    () => JSON.stringify(query.value),
    (signal) => exceptionsApi.list(query.value, signal),
    5000,
  )
  const stats = useDeliveryQuery(() => 'exception-stats', exceptionsApi.stats, 5000)
  const activity = useDeliveryQuery(() => 'exception-activity', exceptionsApi.activity, 5000)
  const detail = useDeliveryQuery(
    () => selected.value,
    (signal) => exceptionsApi.detail(selected.value, signal),
    5000,
  )
  const current = computed(() => detail.value.value?.exception)
  const contextStale = computed(
    () => !detail.updatedAt.value || now.value - Date.parse(detail.updatedAt.value) > 15000,
  )
  const context = computed(() => {
    const value = detail.value.value?.context
    if (!value || !value.captured_at || now.value - Date.parse(value.captured_at) <= 15000) return value
    return {
      ...value,
      telemetry_current: false,
      battery_remaining_pct: null,
      ground_speed_m_s: null,
      relative_altitude_m: null,
      latitude_deg: null,
      longitude_deg: null,
    }
  })
  const mission = useDeliveryQuery(
    () => current.value?.mission_id || '',
    (signal) => deliveryApi.mission(current.value!.mission_id, signal),
    5000,
  )
  const map = useMissionMap(() => mission.value.value)
  const commandId = computed(() => detail.value.value?.records.find((r) => r.command_id)?.command_id || '')
  const command = useDeliveryQuery(
    () => commandId.value,
    (signal) => deliveryApi.command(commandId.value, signal),
    2500,
  )
  const dialogOpen = computed(() => route.query.dialog === 'handle')
  const abortForm = reactive({ reason: '', confirmed: false })
  const abortTarget = ref<{
    exceptionId: string
    exceptionVersion: number
    missionId: string
    missionVersion: number
  }>()
  const ready = computed(() => current.value?.exception_id === selected.value && !detail.error.value)
  const changed = computed(() => !!current.value && current.value.version !== version.value)
  const editable = computed(() => ready.value && current.value?.status !== 'CLOSED' && !busy.value)
  const pendingCommand = computed(
    () =>
      !!commandId.value &&
      (!command.value.value ||
        !['SUCCEEDED', 'REJECTED', 'FAILED', 'TIMED_OUT'].includes(command.value.value.status)),
  )
  const canAbort = computed(
    () =>
      !!editable.value &&
      !contextStale.value &&
      !!mission.value.value?.start_command_id &&
      !mission.error.value &&
      !terminal(mission.value.value.status) &&
      !mission.value.value.has_event_gap &&
      !mission.value.value.is_reconciliation_required &&
      !!context.value?.agent_online &&
      !pendingCommand.value,
  )
  const abortChanged = computed(
    () =>
      !abortTarget.value ||
      abortTarget.value.exceptionId !== current.value?.exception_id ||
      abortTarget.value.exceptionVersion !== current.value?.version ||
      abortTarget.value.missionVersion !== mission.value.value?.version,
  )

  function loadForm(value: ExceptionDetail) {
    formId = value.exception.exception_id
    form.method = (value.draft.method || '') as ExceptionMethod | ''
    form.note = value.draft.note
    form.confirmed = false
    version.value = value.exception.version
    draftVersion.value = value.draft.version
    baseline.value = JSON.stringify([form.method, form.note])
  }
  watch(detail.value, (value) => {
    if (!value) return
    if (formId !== value.exception.exception_id || (!dirty.value && !form.confirmed && !busy.value))
      loadForm(value)
  })
  watch(list.value, (value) => {
    if (!selected.value && value?.items[0]) void select(value.items[0].exception_id, false)
  })
  watch(
    () => route.query.exception,
    (value) => {
      selected.value = typeof value === 'string' ? value : ''
    },
  )
  watch(
    [dialogOpen, current, mission.value],
    () => {
      if (!dialogOpen.value) {
        abortTarget.value = undefined
        return
      }
      if (!abortTarget.value && current.value && mission.value.value)
        abortTarget.value = {
          exceptionId: current.value.exception_id,
          exceptionVersion: current.value.version,
          missionId: mission.value.value.mission_id,
          missionVersion: mission.value.value.version,
        }
    },
    { immediate: true },
  )
  watch(automatic, (enabled) => {
    for (const q of [
      list,
      stats,
      activity,
      detail,
      mission,
      command,
      map.locations,
      map.order,
      map.track.query,
    ])
      q.automatic.value = enabled
  })
  async function discard() {
    if (!dirty.value) return true
    try {
      await ElMessageBox.confirm('当前处置说明尚未保存，确认离开？', '未保存的处置记录', {
        confirmButtonText: '离开',
        cancelButtonText: '继续编辑',
        type: 'warning',
      })
      return true
    } catch {
      return false
    }
  }
  async function select(id: string, confirm = true) {
    if (busy.value || (dialogOpen.value && selected.value)) return
    if (confirm && !(await discard())) return
    feedback.value = ''
    selected.value = id
    await router.replace({ query: { ...route.query, exception: id || undefined } })
  }
  async function filterStatus(status: ExceptionQuery['status'] | '') {
    if (busy.value || !(await discard())) return
    filter.status = status
    filter.page = 1
    selected.value = ''
    formId = ''
    baseline.value = JSON.stringify([form.method, form.note])
    await router.replace({ query: { ...route.query, exception: undefined } })
  }
  async function applyFilters() {
    await filterStatus(filter.status)
    filtersOpen.value = false
    await list.refresh()
  }
  async function changePage(page: number) {
    if (busy.value || !(await discard())) return
    filter.page = page
    selected.value = ''
    formId = ''
    baseline.value = JSON.stringify([form.method, form.note])
    await router.replace({ query: { ...route.query, exception: undefined } })
  }
  async function refresh() {
    await Promise.all([
      list.refresh(),
      stats.refresh(),
      activity.refresh(),
      detail.refresh(),
      mission.refresh(),
    ])
  }
  async function reloadForm() {
    if (!(await discard())) return
    await detail.refresh()
    if (detail.value.value && !detail.error.value) loadForm(detail.value.value)
  }
  async function save(draft = false) {
    if (!editable.value || !current.value) return
    if (!draft && (!form.method || !form.note.trim() || !form.confirmed || changed.value)) {
      feedback.value = changed.value
        ? '异常已更新，请重新载入后核对提交'
        : '请选择处置方式，填写说明并勾选核对确认'
      return
    }
    const id = current.value.exception_id
    busy.value = true
    feedback.value = ''
    try {
      if (draft) {
        const body = { method: form.method || null, note: form.note, expected_version: draftVersion.value }
        const value = await exceptionsApi.draft(id, body, draftSubmission.key({ id, body }))
        if (disposed || selected.value !== id) return
        draftVersion.value = value.version
        baseline.value = JSON.stringify([form.method, form.note])
        draftSubmission.reset()
        ElMessage.success('草稿已保存')
      } else {
        const body = {
          method: form.method as ExceptionMethod,
          note: form.note.trim(),
          confirmed: form.confirmed,
          expected_version: version.value,
        }
        await exceptionsApi.record(id, body, recordSubmission.key({ id, body }))
        if (disposed || selected.value !== id) return
        form.method = ''
        form.note = ''
        form.confirmed = false
        baseline.value = JSON.stringify(['', ''])
        formId = ''
        recordSubmission.reset()
        ElMessage.success('处置记录已保存')
      }
      await refresh()
    } catch (e) {
      if (!disposed) feedback.value = e instanceof Error ? e.message : '保存失败，请重试'
    } finally {
      if (!disposed) busy.value = false
    }
  }
  async function openAbort() {
    if (!canAbort.value) return
    abortForm.reason = ''
    abortForm.confirmed = false
    abortTarget.value = undefined
    await router.replace({ query: { ...route.query, dialog: 'handle' } })
  }
  async function closeAbort() {
    if (busy.value) return
    await router.replace({ query: { ...route.query, dialog: undefined } })
  }
  async function abort() {
    if (
      !canAbort.value ||
      abortChanged.value ||
      !abortTarget.value ||
      !abortForm.confirmed ||
      !abortForm.reason.trim()
    )
      return
    const target = { ...abortTarget.value }
    const body = {
      reason: abortForm.reason.trim(),
      confirmed: true,
      expected_version: target.exceptionVersion,
      expected_mission_version: target.missionVersion,
    }
    busy.value = true
    feedback.value = ''
    try {
      await exceptionsApi.abort(
        target.exceptionId,
        body,
        abortSubmission.key({ id: target.exceptionId, body }),
      )
      if (disposed) return
      abortSubmission.reset()
      await router.replace({ query: { ...route.query, dialog: undefined } })
      await refresh()
      ElMessage.success('中止申请已受理，等待 Agent 回执')
    } catch (e) {
      if (!disposed) feedback.value = e instanceof Error ? e.message : '中止申请失败，请重试'
    } finally {
      if (!disposed) busy.value = false
    }
  }
  function monitor() {
    if (current.value) void router.push('/ops/missions/' + encodeURIComponent(current.value.mission_id))
  }
  function order() {
    if (current.value) void router.push({ path: '/ops/orders', query: { order: current.value.order_id } })
  }
  const stages: Schema['MissionStatus'][] = [
    'ASSIGNED',
    'PREPARING',
    'TAKEOFF',
    'EN_ROUTE',
    'TARGET_APPROACH',
    'VISION_SEARCH',
    'VISION_ALIGN',
    'HOVER',
    'DROP',
    'DELIVERED',
    'RETURN_HOME',
    'COMPLETED',
  ]
  const progress = computed(() => {
    const index = mission.value.value ? stages.indexOf(mission.value.value.status) : -1
    return index < 0 ? undefined : Math.round((index * 100) / (stages.length - 1))
  })
  const mapScene = computed(() =>
    current.value ? map.scene.value : { markers: [], paths: [], emptyLabel: '未关联真实任务' },
  )
  const positionText = computed(() => {
    const c = context.value
    return c?.latitude_deg != null && c.longitude_deg != null
      ? `${c.longitude_deg.toFixed(5)}, ${c.latitude_deg.toFixed(5)}`
      : '--'
  })
  function icon(row: ExceptionSummary) {
    return (
      '/delivery-assets/ops-exceptions/' +
      (row.status === 'CLOSED'
        ? 'success-check.svg'
        : row.severity === 'HIGH'
          ? 'warning-red.svg'
          : row.severity === 'MEDIUM'
            ? 'warning-orange.svg'
            : 'information-blue.svg')
    )
  }
  function numeric(value: number | null | undefined, unit: string) {
    return value == null ? '--' : `${Number(value.toFixed(1))}${unit}`
  }
  onBeforeUnmount(() => {
    disposed = true
    clearInterval(clock)
  })
  return {
    session,
    selected,
    filter,
    filtersOpen,
    automatic,
    busy,
    feedback,
    sourceOpen,
    historyOpen,
    form,
    dirty,
    list,
    stats,
    activity,
    detail,
    current,
    context,
    contextStale,
    mission,
    map,
    mapScene,
    command,
    ready,
    changed,
    editable,
    canAbort,
    dialogOpen,
    abortForm,
    abortChanged,
    select,
    filterStatus,
    applyFilters,
    changePage,
    refresh,
    reloadForm,
    save,
    openAbort,
    closeAbort,
    abort,
    monitor,
    order,
    progress,
    positionText,
    icon,
    numeric,
    statuses: exceptionStatuses,
    severities: exceptionSeverities,
    types: exceptionTypes,
    methods: exceptionMethods,
    missionLabels,
    commandLabels,
    time,
  }
}
