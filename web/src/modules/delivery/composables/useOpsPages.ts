import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useSessionStore } from '@/stores/session'
import { deliveryApi, type Schema } from '../api/delivery'
import {
  canAssign,
  canCancel,
  commandLabels,
  missionLabels,
  orderLabels,
  terminal,
  time,
} from '../types/delivery'
import { createSubmission, useDeliveryQuery } from './useDeliveryQuery'
import { missionRoute, missionScene } from '../maps/scene'
import { useMissionMap, useMissionTrack, useOpsOverviewMap } from './useMapData'
import { formatOrderNumber } from '../utils/order-number'

export const shownTime = (value?: string | null) => (value ? time(value) : '--')

export function useOpsWorkbench() {
  const route = useRoute()
  const router = useRouter()
  const pageNo = ref(1)
  const keyword = ref('')
  const expanded = computed(() => route.query.orders === 'all')
  const mapData = useOpsOverviewMap()
  const { locations, devices } = mapData
  const counts = useDeliveryQuery(
    () => 'counts',
    async (s) => {
      const [created, confirmed, all, assigned, completed, failed, aborted] = await Promise.all([
        deliveryApi.orders({ status: 'CREATED', page_size: 1 }, s),
        deliveryApi.orders({ status: 'CONFIRMED', page_size: 1 }, s),
        deliveryApi.missions({ page_size: 1 }, s),
        ...(['ASSIGNED', 'COMPLETED', 'FAILED', 'ABORTED'] as const).map((status) =>
          deliveryApi.missions({ status, page_size: 1 }, s),
        ),
      ])
      return {
        pending: created.total + confirmed.total,
        active: Math.max(0, all.total - assigned.total - completed.total - failed.total - aborted.total),
      }
    },
    8000,
  )
  const orders = useDeliveryQuery(
    () => `${expanded.value}:${pageNo.value}:${keyword.value}`,
    async (s) => {
      const result = expanded.value
        ? await deliveryApi.orders(
            { page_no: pageNo.value, page_size: 5, keyword: keyword.value || undefined },
            s,
          )
        : await Promise.all(
            (['CREATED', 'CONFIRMED'] as const).map((status) =>
              deliveryApi.orders({ status, page_size: 5 }, s),
            ),
          ).then((pages) => ({
            items: pages
              .flatMap((p) => p.items)
              .sort((a, b) => b.created_at.localeCompare(a.created_at))
              .slice(0, 5),
            total: pages.reduce((n, p) => n + p.total, 0),
          }))
      return {
        ...result,
        items: await Promise.all(result.items.map((o) => deliveryApi.order(o.order_id, s))),
      }
    },
    5000,
  )
  const events = useDeliveryQuery(
    () => 'events',
    async (s) => {
      const missions = await deliveryApi.missions({ page_size: 5 }, s)
      const batches = await Promise.all(
        missions.items.map(async (m) =>
          (await deliveryApi.events(m.mission_id, 0, s)).map((e) => ({ ...e, drone_id: m.drone_id })),
        ),
      )
      return batches
        .flat()
        .sort((a, b) => b.occurred_at.localeCompare(a.occurred_at))
        .slice(0, 5)
    },
    5000,
  )
  const automatic = ref(true)
  watch(automatic, (value) => {
    for (const query of [counts, orders, devices, events, mapData.missions]) query.automatic.value = value
  })
  function refresh() {
    for (const query of [counts, orders, devices, events, locations, mapData.missions]) void query.refresh()
  }
  function station(id: string) {
    return locations.value.value?.stations.find((s) => s.station_id === id)?.station_name || id
  }
  function node(id: string) {
    return locations.value.value?.nodes.find((n) => n.node_id === id)?.node_name || id
  }
  function assignable(d: Schema['DroneSummary']) {
    return canAssign(
      d,
      devices.value.value?.agents.find((a) => a.agent_id === d.agent_id),
    )
  }
  const online = computed(() => devices.value.value?.drones.filter((d) => d.is_online).length ?? 0)
  return {
    router,
    locations,
    devices,
    counts,
    orders,
    events,
    automatic,
    refresh,
    expanded,
    pageNo,
    keyword,
    station,
    node,
    assignable,
    online,
    mapData,
    orderLabels,
    missionLabels,
    shownTime,
  }
}

export function useOpsDispatch() {
  const route = useRoute()
  const router = useRouter()
  const pageNo = ref(1)
  const keyword = ref('')
  const choices = useDeliveryQuery(
    () => `${pageNo.value}:${keyword.value}`,
    (s) =>
      deliveryApi.orders({ page_no: pageNo.value, page_size: 20, keyword: keyword.value || undefined }, s),
    8000,
  )
  const id = computed(() => String(route.params.orderId || choices.value.value?.items[0]?.order_id || ''))
  const selectedOrder = computed({
    get: () => id.value,
    set: (value) => {
      void router.push(`/ops/orders/${value}`)
    },
  })
  const result = useDeliveryQuery(
    () => id.value,
    async (s) => {
      const order = await deliveryApi.order(id.value, s)
      return {
        order,
        mission: order.active_mission_id ? await deliveryApi.mission(order.active_mission_id, s) : undefined,
      }
    },
  )
  const order = computed(() => result.value.value?.order)
  const locations = useDeliveryQuery(
    () => 'locations',
    (s) => deliveryApi.locations(s),
    30000,
  )
  const devices = useDeliveryQuery(
    () => 'devices',
    (s) => deliveryApi.devices(s),
    5000,
  )
  const selected = ref('')
  const deviceSearch = ref('')
  const devicePage = ref(1)
  const drone = computed(() => devices.value.value?.drones.find((d) => d.drone_id === selected.value))
  const agent = computed(() => devices.value.value?.agents.find((a) => a.agent_id === drone.value?.agent_id))
  const station = computed(() =>
    locations.value.value?.stations.find((s) => s.station_id === order.value?.station_id),
  )
  const node = computed(() => locations.value.value?.nodes.find((n) => n.node_id === order.value?.node_id))
  const mapRoute = computed(() =>
    missionRoute(order.value, locations.value.value, result.value.value?.mission),
  )
  const mapTrack = useMissionTrack(() => result.value.value?.mission)
  const mapScene = computed(() =>
    missionScene(mapRoute.value, result.value.value?.mission, mapTrack.points.value, mapTrack.now.value),
  )
  function available(d: Schema['DroneSummary']) {
    return canAssign(
      d,
      devices.value.value?.agents.find((a) => a.agent_id === d.agent_id),
    )
  }
  const filteredDevices = computed(() =>
    [...(devices.value.value?.drones || [])]
      .filter((d) => `${d.drone_id} ${d.drone_name}`.toLowerCase().includes(deviceSearch.value.toLowerCase()))
      .sort((a, b) => Number(available(b)) - Number(available(a)) || a.drone_id.localeCompare(b.drone_id)),
  )
  const visibleDevices = computed(() =>
    filteredDevices.value.slice((devicePage.value - 1) * 2, devicePage.value * 2),
  )
  const assignable = computed(
    () =>
      !!order.value &&
      order.value.status === 'CONFIRMED' &&
      !!drone.value &&
      available(drone.value) &&
      !!station.value &&
      !!node.value &&
      !devices.error.value &&
      !locations.error.value &&
      !result.error.value,
  )
  const cancelAllowed = computed(
    () => !!order.value && !result.error.value && canCancel(order.value, result.value.value?.mission),
  )
  const dialog = ref<'confirm' | 'assign' | 'cancel' | ''>('')
  const busy = ref(false)
  const actionError = ref('')
  const submission = createSubmission()
  watch(id, () => {
    selected.value = ''
    dialog.value = ''
    actionError.value = ''
    submission.reset()
  })
  watch(deviceSearch, () => {
    devicePage.value = 1
  })
  const checks = computed(() => [
    { label: '订单信息完整', pass: !!order.value },
    { label: '配送站已启用', pass: !!station.value },
    { label: '收货节点已启用', pass: !!node.value },
    { label: '重量数据有效', pass: !!order.value && order.value.package_weight_kg > 0 },
    { label: '无人机在线且空闲', pass: !!drone.value && available(drone.value) },
    { label: '无人机电量', pass: null },
    { label: 'Agent 在线', pass: !!agent.value?.is_online },
    { label: '绑定关系正确', pass: !!agent.value && agent.value.drone_id === drone.value?.drone_id },
    { label: 'AprilTag 已配置', pass: !!node.value && node.value.april_tag_id >= 0 },
    {
      label: '设备无需对账',
      pass:
        !!agent.value && !agent.value.is_reconciliation_required && !drone.value?.is_reconciliation_required,
    },
  ])
  function open(action: typeof dialog.value) {
    dialog.value = action
    actionError.value = ''
  }
  async function execute(reason: string) {
    const current = order.value,
      action = dialog.value
    if (
      !current ||
      busy.value ||
      result.error.value ||
      (action === 'assign'
        ? !assignable.value
        : action === 'confirm'
          ? current.status !== 'CREATED'
          : !cancelAllowed.value)
    )
      return
    busy.value = true
    actionError.value = ''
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
        const body = { reason, expected_version: current.version }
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
      await choices.refresh()
    }
  }
  function refresh() {
    void choices.refresh()
    void result.refresh()
    void devices.refresh()
  }
  function optionLabel(item: Schema['OrderSummary']) {
    const current = order.value
    return (
      formatOrderNumber(item.order_no, item.created_at) +
      ' · ' +
      orderLabels[current?.order_id === item.order_id ? current.status : item.status]
    )
  }
  return {
    optionLabel,
    refresh,
    choices,
    mapRoute,
    mapScene,
    mapTrack,
    id,
    selectedOrder,
    order,
    result,
    locations,
    devices,
    selected,
    drone,
    agent,
    station,
    node,
    available,
    filteredDevices,
    visibleDevices,
    deviceSearch,
    devicePage,
    assignable,
    cancelAllowed,
    checks,
    dialog,
    busy,
    actionError,
    open,
    execute,
    router,
    pageNo,
    keyword,
    orderLabels,
    shownTime,
  }
}

export function useOpsMission() {
  const route = useRoute()
  const router = useRouter()
  const session = useSessionStore()
  const pageNo = ref(1)
  const choices = useDeliveryQuery(
    () => String(pageNo.value),
    (s) => deliveryApi.missions({ page_no: pageNo.value, page_size: 20 }, s),
    8000,
  )
  const id = computed(() => String(route.params.missionId || choices.value.value?.items[0]?.mission_id || ''))
  const selectedMission = computed({
    get: () => id.value,
    set: (value) => {
      void router.push({ path: `/ops/missions/${value}`, query: route.query })
    },
  })
  const devices = useDeliveryQuery(
    () => 'devices',
    (s) => deliveryApi.devices(s),
    5000,
  )
  let cacheKey = ''
  let events: Schema['MissionEvent'][] = []
  const latestCommand = ref('')
  const progress = useDeliveryQuery(
    () => id.value,
    async (s) => {
      const missionId = id.value,
        key = `${session.identity?.user_id}:${missionId}`
      if (key !== cacheKey) {
        cacheKey = key
        events = []
        latestCommand.value = ''
      }
      const mission = await deliveryApi.mission(missionId, s)
      const next = [...events]
      for (let p = 0; p < 10; p++) {
        const batch = await deliveryApi.events(missionId, next.at(-1)?.sequence ?? 0, s)
        next.push(...batch)
        if (batch.length < 100) break
      }
      const commandId = latestCommand.value || mission.start_command_id
      const command = commandId ? await deliveryApi.command(commandId, s) : undefined
      if (!s.aborted && cacheKey === key) events = next.slice(-1000)
      return { mission, events: next.slice(-1000), command }
    },
    2000,
  )
  const mission = computed(() => progress.value.value?.mission)
  const mapData = useMissionMap(() => mission.value)
  watch(progress.automatic, (value) => {
    mapData.track.query.automatic.value = value
  })
  const agent = computed(() =>
    devices.value.value?.agents.find((a) => a.agent_id === mission.value?.agent_id),
  )
  const drone = computed(() =>
    devices.value.value?.drones.find((d) => d.drone_id === mission.value?.drone_id),
  )
  const ready = computed(
    () =>
      !devices.error.value &&
      !!agent.value?.is_online &&
      !!drone.value?.is_online &&
      drone.value.flight_controller_type === 'SimulatedFlightController' &&
      !['DISABLED', 'MAINTENANCE'].includes(drone.value.status) &&
      !agent.value.is_reconciliation_required &&
      !drone.value.is_reconciliation_required &&
      agent.value.active_mission_id === id.value &&
      drone.value.active_mission_id === id.value,
  )
  const safe = computed(
    () =>
      !!mission.value &&
      !progress.error.value &&
      !mission.value.has_event_gap &&
      !mission.value.is_reconciliation_required,
  )
  const startable = computed(
    () =>
      safe.value && ready.value && mission.value?.status === 'ASSIGNED' && !mission.value.start_command_id,
  )
  const abortable = computed(
    () =>
      safe.value &&
      ready.value &&
      !!mission.value?.start_command_id &&
      !terminal(mission.value.status) &&
      !(
        progress.value.value?.command?.command_type === 'MISSION_ABORT' &&
        !['SUCCEEDED', 'FAILED', 'TIMED_OUT', 'REJECTED'].includes(progress.value.value.command.status)
      ),
  )
  const busy = ref(false)
  const dialog = ref<'start' | 'abort' | ''>('')
  const reason = ref('')
  const actionError = ref('')
  const submission = createSubmission()
  watch(id, () => {
    dialog.value = ''
    reason.value = ''
    actionError.value = ''
    submission.reset()
  })
  function open(action: typeof dialog.value) {
    dialog.value = action
    reason.value = ''
    actionError.value = ''
  }
  async function execute(text: string) {
    const current = mission.value,
      action = dialog.value
    if (!current || busy.value || !text.trim() || (action === 'start' ? !startable.value : !abortable.value))
      return
    const body = { reason: text.trim(), expected_version: current.version }
    const key = submission.key({ action, id: current.mission_id, body })
    busy.value = true
    actionError.value = ''
    try {
      const command =
        action === 'start'
          ? await deliveryApi.start(current.mission_id, body, key)
          : await deliveryApi.abort(current.mission_id, body, key)
      latestCommand.value = command.command_id
      submission.reset()
      dialog.value = ''
      ElMessage.success('命令已受理，等待 Agent 回传执行结果')
    } catch (e) {
      actionError.value = e instanceof Error ? e.message : '命令提交失败'
    } finally {
      busy.value = false
      await progress.refresh()
    }
  }
  function reached(state: string) {
    return !!progress.value.value?.events.some((e) => e.to_state === state)
  }
  function refresh() {
    void choices.refresh()
    void progress.refresh()
    void devices.refresh()
    void mapData.track.query.refresh()
    void mapData.order.refresh()
  }
  function optionLabel(item: Schema['MissionSummary']) {
    const current = mission.value
    return (
      item.mission_id +
      ' · ' +
      missionLabels[current?.mission_id === item.mission_id ? current.status : item.status]
    )
  }
  return {
    optionLabel,
    refresh,
    router,
    choices,
    pageNo,
    id,
    selectedMission,
    progress,
    mission,
    mapData,
    agent,
    devices,
    startable,
    abortable,
    ready,
    dialog,
    reason,
    busy,
    actionError,
    open,
    execute,
    reached,
    missionLabels,
    commandLabels,
    shownTime,
  }
}
