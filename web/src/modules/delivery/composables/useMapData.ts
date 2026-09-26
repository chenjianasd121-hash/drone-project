import { computed, onScopeDispose, ref, watch } from 'vue'
import { deliveryApi, type Mission } from '../api/delivery'
import { locationScene, missionRoute, missionScene, validTrack, type Locations } from '../maps/scene'
import { missionLabels, terminal } from '../types/delivery'
import { useDeliveryQuery } from './useDeliveryQuery'

function useMapClock() {
  const now = ref(Date.now())
  const timer = setInterval(() => {
    now.value = Date.now()
  }, 1000)
  onScopeDispose(() => clearInterval(timer))
  return now
}

export function useMissionTrack(mission: () => Mission | undefined) {
  const now = useMapClock()
  const query = useDeliveryQuery(
    () => mission()?.mission_id || '',
    (s) => deliveryApi.track(mission()!, s),
    1500,
  )
  // Fetch the associated position promptly when a new mission event arrives.
  watch(
    () => [mission()?.mission_id, mission()?.last_event_sequence, mission()?.status] as const,
    ([id, sequence, status], [previousId, previousSequence, previousStatus]) => {
      if (id && id === previousId && (sequence !== previousSequence || status !== previousStatus))
        void query.refresh()
    },
  )
  const points = computed(() =>
    mission() && !query.error.value ? validTrack(mission()!, query.value.value || []) : [],
  )
  const latest = computed(() => points.value.at(-1))
  const ageSeconds = computed(() =>
    latest.value
      ? Math.max(0, Math.floor((now.value - Date.parse(latest.value.captured_at)) / 1000))
      : undefined,
  )
  const status = computed(() => {
    if (query.error.value) return '位置回传加载失败'
    const current = mission()
    if (!current) return '直线预览'
    if (terminal(current.status))
      return `${missionLabels[current.status]} · ${latest.value ? (latest.value.is_simulated ? '模拟轨迹' : '历史轨迹') : '无位置回传'}`
    if (!query.automatic.value) return '位置刷新已暂停'
    if (!latest.value) return '待位置回传'
    const stale = ageSeconds.value! > 15
    return `${latest.value.is_simulated ? '模拟回传' : '位置回传'}${stale ? ' · 已过期' : ''}`
  })
  return { query, points, latest, ageSeconds, status, now }
}

export function useMissionMap(mission: () => Mission | undefined) {
  const locations = useDeliveryQuery(
    () => 'locations',
    (s) => deliveryApi.locations(s),
    30000,
  )
  const order = useDeliveryQuery(
    () => mission()?.order_id || '',
    (s) => deliveryApi.order(mission()!.order_id, s),
    15000,
  )
  const track = useMissionTrack(mission)
  const scene = computed(() =>
    missionScene(
      missionRoute(order.value.value, locations.value.value, mission()),
      mission(),
      track.points.value,
      track.now.value,
    ),
  )
  const status = computed(() =>
    order.error.value || locations.error.value ? '任务点位加载失败' : track.status.value,
  )
  return { locations, order, track, scene, status }
}

export function useOpsOverviewMap(sharedLocations?: ReturnType<typeof useDeliveryQuery<Locations>>) {
  const now = useMapClock()
  const locations =
    sharedLocations ||
    useDeliveryQuery(
      () => 'locations',
      (s) => deliveryApi.locations(s),
      30000,
    )
  const devices = useDeliveryQuery(
    () => 'devices',
    (s) => deliveryApi.devices(s),
    5000,
  )
  const ids = computed(() =>
    [
      ...new Set(
        (devices.value.value?.drones || []).flatMap((d) =>
          d.active_mission_id ? [d.active_mission_id] : [],
        ),
      ),
    ].sort(),
  )
  const missions = useDeliveryQuery(
    () => ids.value.join(':') || 'no-active-missions',
    async (s) => {
      const items = []
      for (const id of ids.value) {
        const mission = await deliveryApi.mission(id, s)
        const order = await deliveryApi.order(mission.order_id, s)
        const track = await deliveryApi.track(mission, s)
        items.push({ mission, order, track })
      }
      return items
    },
    5000,
  )
  const scene = computed(() => {
    const result = locationScene(locations.value.value)
    const points = new Map(result.markers.map((m) => [`${m.kind}:${m.id}:${m.longitude}:${m.latitude}`, m]))
    for (const item of missions.error.value ? [] : missions.value.value || []) {
      const current = missionScene(
        missionRoute(item.order, locations.value.value, item.mission),
        item.mission,
        item.track,
        now.value,
      )
      current.markers.forEach((m) => points.set(`${m.kind}:${m.id}:${m.longitude}:${m.latitude}`, m))
      result.paths.push(...current.paths.map((p) => ({ ...p, id: `${item.mission.mission_id}:${p.id}` })))
    }
    result.markers = [...points.values()]
    result.key = ids.value.join(':')
    return result
  })
  const status = computed(() =>
    locations.error.value || devices.error.value || missions.error.value
      ? '地图数据加载失败'
      : ids.value.length
        ? '任务路线与位置回传'
        : '服务点位 · 暂无执行任务',
  )
  return { locations, devices, missions, scene, status }
}
