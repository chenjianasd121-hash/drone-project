import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useSessionStore } from '@/stores/session'
import { deliveryApi, type Order, type Mission, type Schema, type OrderQuery } from '../api/delivery'
import { canCancel, missionLabels, orderLabels, time } from '../types/delivery'
import { createSubmission, useDeliveryQuery } from './useDeliveryQuery'
import { deliveryRoute } from '../maps/route'
import { locationScene, missionRoute, missionScene, routeScene, type MapMarker } from '../maps/scene'
import { useMissionTrack } from './useMapData'

export const userTime = (value?: string | null) => (value ? time(value) : '--')

export function userSteps(order?: Order, mission?: Mission, events: Schema['MissionEvent'][] = []) {
  const event = (state: string) => events.find((e) => e.to_state === state)
  const confirmed =
    !!mission ||
    (!!order && ['CONFIRMED', 'DISPATCHING', 'DELIVERING', 'DELIVERED', 'COMPLETED'].includes(order.status))
  return [
    {
      key: 'CREATED',
      label: '订单已创建',
      reached: !!order,
      at: order?.created_at,
      icon: 'step-created.svg',
    },
    { key: 'CONFIRMED', label: '运营已确认', reached: confirmed, at: undefined, icon: 'step-check.svg' },
    {
      key: 'ASSIGNED',
      label: '任务已分配',
      reached: !!mission,
      at: mission?.created_at,
      icon: 'step-check.svg',
    },
    {
      key: 'EN_ROUTE',
      label: '运输中',
      reached: !!event('EN_ROUTE'),
      at: event('EN_ROUTE')?.occurred_at,
      icon: 'step-target.svg',
    },
    {
      key: 'VISION_ALIGN',
      label: '视觉对准',
      reached: !!event('VISION_ALIGN'),
      at: event('VISION_ALIGN')?.occurred_at,
      icon: 'step-wait.svg',
    },
    {
      key: 'DELIVERED',
      label: '已投件',
      reached: !!event('DELIVERED'),
      at: event('DELIVERED')?.occurred_at,
      icon: 'step-drop.svg',
    },
    {
      key: 'RETURN_HOME',
      label: '返航中',
      reached: !!event('RETURN_HOME'),
      at: event('RETURN_HOME')?.occurred_at,
      icon: 'step-flight.svg',
    },
    {
      key: 'COMPLETED',
      label: '已完成',
      reached: order?.status === 'COMPLETED',
      at: event('COMPLETED')?.occurred_at,
      icon: 'step-return.svg',
    },
  ]
}

export function useUserOrders() {
  const router = useRouter()
  const filter = ref('全部订单')
  const keyword = ref('')
  const from = ref('')
  const to = ref('')
  const applied = ref<Pick<OrderQuery, 'keyword' | 'created_from' | 'created_to'>>({})
  const count = ref(5)
  const validation = ref('')
  const groups: Record<string, Schema['OrderStatus'][]> = {
    待确认: ['CREATED'],
    待调度: ['CONFIRMED', 'DISPATCHING'],
    配送中: ['DELIVERING'],
    已投件: ['DELIVERED'],
    已完成: ['COMPLETED'],
    '异常 / 已取消': ['FAILED', 'CANCELLED'],
  }
  const locations = useDeliveryQuery(
    () => 'locations',
    (s) => deliveryApi.locations(s),
    30000,
  )
  const orders = useDeliveryQuery(
    () => JSON.stringify([filter.value, count.value, applied.value]),
    async (s) => {
      const states: (Schema['OrderStatus'] | undefined)[] = groups[filter.value] || [undefined]
      const sets = await Promise.all(
        states.map(async (status) => {
          const first = await deliveryApi.orders({ ...applied.value, status, page_size: 100 }, s)
          const items = [...first.items]
          for (let p = 2; p <= Math.min(first.total_pages, Math.ceil(count.value / 100)); p++)
            items.push(
              ...(await deliveryApi.orders({ ...applied.value, status, page_no: p, page_size: 100 }, s))
                .items,
            )
          return { items, total: first.total }
        }),
      )
      const selected = sets
        .flatMap((p) => p.items)
        .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.order_id.localeCompare(a.order_id))
        .slice(0, count.value)
      const items = await Promise.all(
        selected.map(async (summary) => {
          const order = await deliveryApi.order(summary.order_id, s)
          const mission = order.active_mission_id
            ? await deliveryApi.mission(order.active_mission_id, s)
            : undefined
          const events = mission ? await deliveryApi.events(mission.mission_id, 0, s) : []
          return { order, mission, steps: userSteps(order, mission, events) }
        }),
      )
      return { items, total: sets.reduce((n, p) => n + p.total, 0) }
    },
    5000,
  )
  function select(label: string) {
    filter.value = label
    count.value = 5
  }
  function search() {
    validation.value = ''
    const validDate = (value: string) =>
      !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)))
    if (!validDate(from.value) || !validDate(to.value)) {
      validation.value = '日期格式应为 YYYY-MM-DD'
      return
    }
    if (from.value && to.value && from.value > to.value) {
      validation.value = '开始日期不能晚于结束日期'
      return
    }
    const until = to.value ? new Date(to.value + 'T00:00:00') : undefined
    until?.setDate(until.getDate() + 1)
    applied.value = {
      keyword: keyword.value.trim() || undefined,
      created_from: from.value ? new Date(from.value + 'T00:00:00').toISOString() : undefined,
      created_to: until?.toISOString(),
    }
    count.value = 5
    void orders.refresh()
  }
  function station(id: string) {
    return locations.value.value?.stations.find((x) => x.station_id === id)?.station_name || id
  }
  function node(id: string) {
    return locations.value.value?.nodes.find((x) => x.node_id === id)?.node_name || id
  }
  function cardClass(status: Schema['OrderStatus']) {
    return status === 'COMPLETED'
      ? 'complete'
      : ['CANCELLED', 'FAILED'].includes(status)
        ? 'exception'
        : status === 'CREATED'
          ? 'pending'
          : ['CONFIRMED', 'DISPATCHING'].includes(status)
            ? 'scheduled'
            : 'delivery'
  }
  return {
    router,
    filter,
    keyword,
    from,
    to,
    count,
    validation,
    select,
    search,
    orders,
    locations,
    station,
    node,
    cardClass,
    orderLabels,
    missionLabels,
    userTime,
  }
}

export function useUserOrder() {
  const router = useRouter()
  const route = useRoute()
  const session = useSessionStore()
  const id = computed(() => String(route.params.orderId || route.query.order || ''))
  const locations = useDeliveryQuery(
    () => 'locations',
    (s) => deliveryApi.locations(s),
    30000,
  )
  let cacheKey = ''
  let events: Schema['MissionEvent'][] = []
  const result = useDeliveryQuery(
    () => id.value,
    async (s) => {
      const order = await deliveryApi.order(id.value, s)
      const mission = order.active_mission_id
        ? await deliveryApi.mission(order.active_mission_id, s)
        : undefined
      const key = `${session.identity?.user_id}:${order.order_id}:${mission?.mission_id}`
      if (key !== cacheKey) {
        cacheKey = key
        events = []
      }
      const next = [...events]
      if (mission)
        for (let p = 0; p < 10; p++) {
          const batch = await deliveryApi.events(mission.mission_id, next.at(-1)?.sequence ?? 0, s)
          next.push(...batch)
          if (batch.length < 100) break
        }
      if (!s.aborted && cacheKey === key) events = next.slice(-1000)
      return { order, mission, events: next.slice(-1000) }
    },
    2500,
  )
  const order = computed(() => result.value.value?.order)
  const mission = computed(() => result.value.value?.mission)
  const steps = computed(() => userSteps(order.value, mission.value, result.value.value?.events))
  const station = computed(() =>
    locations.value.value?.stations.find((s) => s.station_id === order.value?.station_id),
  )
  const node = computed(() => locations.value.value?.nodes.find((n) => n.node_id === order.value?.node_id))
  const mapRoute = computed(() => missionRoute(order.value, locations.value.value, mission.value))
  const mapTrack = useMissionTrack(() => mission.value)
  const mapScene = computed(() =>
    missionScene(mapRoute.value, mission.value, mapTrack.points.value, mapTrack.now.value),
  )
  const cancelAllowed = computed(
    () => !!order.value && !result.error.value && canCancel(order.value, mission.value),
  )
  const busy = ref(false)
  const submission = createSubmission()
  async function cancel() {
    if (!order.value || busy.value || !cancelAllowed.value) return
    const current = order.value
    busy.value = true
    try {
      const { value } = await ElMessageBox.prompt('请填写取消原因', '取消订单', {
        confirmButtonText: '确认取消',
        cancelButtonText: '返回',
        inputValidator: (value) => (!!value?.trim() && value.length <= 500) || '请填写 1-500 字的取消原因',
      })
      busy.value = true
      const body = { reason: value.trim(), expected_version: current.version }
      await deliveryApi.cancel(current.order_id, body, submission.key({ id: current.order_id, body }))
      submission.reset()
      ElMessage.success('订单已取消')
      await result.refresh()
    } catch (e) {
      if (e !== 'cancel' && e !== 'close') ElMessage.error(e instanceof Error ? e.message : '取消失败')
    } finally {
      busy.value = false
    }
  }
  return {
    router,
    id,
    mapRoute,
    mapScene,
    mapTrack,
    result,
    order,
    mission,
    steps,
    locations,
    station,
    node,
    cancelAllowed,
    cancel,
    busy,
    orderLabels,
    missionLabels,
    userTime,
  }
}

export function useUserLocations() {
  const route = useRoute()
  const router = useRouter()
  const locations = useDeliveryQuery(
    () => 'locations',
    (s) => deliveryApi.locations(s),
    30000,
  )
  const keyword = ref('')
  const mode = ref('全部')
  const stationId = ref(String(route.query.station || ''))
  const nodeId = ref('')
  const stations = computed(() =>
    (locations.value.value?.stations || []).filter((s) =>
      `${s.station_name} ${s.station_id}`.toLowerCase().includes(keyword.value.toLowerCase()),
    ),
  )
  const nodes = computed(() =>
    (locations.value.value?.nodes || []).filter((n) =>
      `${n.node_name} ${n.node_id}`.toLowerCase().includes(keyword.value.toLowerCase()),
    ),
  )
  const station = computed(
    () => stations.value.find((s) => s.station_id === stationId.value) || stations.value[0],
  )
  const node = computed(() => {
    const requested = route.query.node || route.query.target
    if (requested) return locations.value.value?.nodes.find((n) => n.node_id === requested)
    return nodes.value.find((n) => n.node_id === nodeId.value) || nodes.value[0]
  })
  const mapScene = computed(() => {
    const scene = locationScene({
      stations: mode.value === '收货节点' ? [] : stations.value,
      nodes: mode.value === '配送站' ? [] : nodes.value,
    })
    scene.markers.forEach((m) => {
      m.selected =
        m.kind === 'station'
          ? m.id === stationId.value
          : m.id === (route.query.node || route.query.target || nodeId.value)
    })
    const selected = scene.markers.filter((m) => m.selected)
    if (selected.length) scene.focus = selected
    if (route.query.preview === '1' && route.query.station && route.query.target) {
      const preview = routeScene(
        deliveryRoute(
          locations.value.value?.stations.find((s) => s.station_id === route.query.station),
          locations.value.value?.nodes.find((n) => n.node_id === route.query.target),
        ),
      )
      if (
        preview.markers.length === 2 &&
        preview.markers.every((m) =>
          scene.markers.some((visible) => visible.kind === m.kind && visible.id === m.id),
        )
      ) {
        scene.paths = preview.paths
        scene.focus = preview.markers
      }
    }
    return scene
  })
  function selectMarker(marker: MapMarker) {
    if (marker.kind === 'station') {
      stationId.value = marker.id
      if (route.query.preview === '1') void router.replace({ query: { ...route.query, station: marker.id } })
    } else if (marker.kind === 'node') openNode(marker.id)
  }
  watch(keyword, () => {
    stationId.value = ''
    nodeId.value = ''
  })
  function openNode(id: string) {
    void router.push({ path: '/user/stations', query: { node: id, station: stationId.value || undefined } })
  }
  function send() {
    if (node.value && !locations.error.value)
      void router.push({
        path: '/user/send',
        query: { node: node.value.node_id, station: node.value.station_id || station.value?.station_id },
      })
  }
  return {
    router,
    locations,
    keyword,
    mode,
    stations,
    nodes,
    stationId,
    nodeId,
    station,
    node,
    mapScene,
    selectMarker,
    openNode,
    send,
  }
}
