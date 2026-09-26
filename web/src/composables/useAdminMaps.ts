import { computed, ref, watch } from 'vue'
import { loadAdminMapInventory, type AdminMapInventory } from '@/api/admin-maps'
import { useWorkspaceStore } from '@/stores/workspace'
import { useDeliveryQuery } from '@/modules/delivery/composables/useDeliveryQuery'
import { useOpsOverviewMap } from '@/modules/delivery/composables/useMapData'
import { locationScene, type DeliveryMapScene, type MapMarker } from '@/modules/delivery/maps/scene'
import { missionLabels } from '@/modules/delivery/types/delivery'

export type AdminMapMode = 'overview' | 'stations' | 'nodes'
export const markerKey = (marker: MapMarker) => `${marker.kind}:${marker.id}`

export function adminLocationScene(inventory?: AdminMapInventory, selection = ''): DeliveryMapScene {
  const scene = locationScene(inventory)
  scene.key = 'admin-locations'
  for (const marker of scene.markers) {
    const item =
      marker.kind === 'station'
        ? inventory?.stations.find((s) => s.station_id === marker.id)
        : inventory?.nodes.find((n) => n.node_id === marker.id)
    marker.stale = item?.status === 'DISABLED'
    marker.detail = marker.stale ? '已停用' : '已启用'
    marker.selected = markerKey(marker) === selection
  }
  for (const node of inventory?.nodes || []) {
    const start = scene.markers.find((m) => m.kind === 'station' && m.id === node.station_id)
    const end = scene.markers.find((m) => m.kind === 'node' && m.id === node.node_id)
    if (start && end)
      scene.paths.push({ id: `association:${node.node_id}`, kind: 'preview', points: [start, end] })
  }
  const selected = scene.markers.find((m) => markerKey(m) === selection)
  if (selected)
    scene.focus = [
      selected,
      ...scene.paths.filter((p) => p.points.includes(selected)).flatMap((p) => p.points),
    ]
  return scene
}

export function useAdminMaps(mode: AdminMapMode) {
  const workspace = useWorkspaceStore()
  const inventory = useDeliveryQuery(() => 'admin-map-inventory', loadAdminMapInventory, 30000)
  const live = mode === 'overview' ? useOpsOverviewMap(inventory) : undefined
  const selection = ref('')
  const station = computed(() => {
    const data = inventory.value.value
    const chosenNode = data?.nodes.find((n) => `node:${n.node_id}` === selection.value)
    return (
      data?.stations.find(
        (s) => `station:${s.station_id}` === selection.value || s.station_id === chosenNode?.station_id,
      ) || data?.stations[0]
    )
  })
  const node = computed(
    () =>
      inventory.value.value?.nodes.find((n) => `node:${n.node_id}` === selection.value) ||
      (selection.value.startsWith('station:')
        ? inventory.value.value?.nodes.find((n) => n.station_id === station.value?.station_id)
        : inventory.value.value?.nodes[0]),
  )
  const relatedNodes = computed(
    () => inventory.value.value?.nodes.filter((n) => n.station_id === station.value?.station_id) || [],
  )
  const relatedDrones = computed(
    () => inventory.value.value?.drones.filter((d) => d.station_id === station.value?.station_id) || [],
  )
  const relatedAgents = computed(
    () =>
      inventory.value.value?.agents.filter((a) =>
        relatedDrones.value.some((d) => d.drone_id === a.drone_id),
      ) || [],
  )
  const activeMission = computed(() => {
    if (live?.missions.error.value) return undefined
    const missions = live?.missions.value.value || []
    return missions.find((m) => `drone:${m.mission.drone_id}` === selection.value) || missions[0]
  })
  const activeMissions = computed(() => (live?.missions.error.value ? [] : live?.missions.value.value || []))
  const scene = computed(() => {
    if (inventory.error.value)
      return { markers: [], paths: [], emptyLabel: '地图数据加载失败' } satisfies DeliveryMapScene
    const locations = adminLocationScene(inventory.value.value, selection.value)
    if (!live) return locations
    const active = live.scene.value
    // Overview lines describe mission evidence, not every possible station association.
    return {
      ...active,
      markers: active.markers.map((m) => {
        const point = locations.markers.find(
          (p) =>
            p.kind === m.kind && p.id === m.id && p.longitude === m.longitude && p.latitude === m.latitude,
        )
        return {
          ...m,
          stale: m.stale || point?.stale,
          detail: m.detail || point?.detail,
          selected: markerKey(m) === selection.value,
        }
      }),
      focus: selection.value ? active.markers.filter((m) => markerKey(m) === selection.value) : undefined,
    }
  })
  const options = computed(() => [
    ...new Map(
      scene.value.markers.map((m) => [markerKey(m), { value: markerKey(m), label: `${m.name} (${m.id})` }]),
    ).values(),
  ])
  watch(options, (items) => {
    if (selection.value && !items.some((item) => item.value === selection.value)) selection.value = ''
  })
  const status = computed(() =>
    inventory.error.value
      ? '地图数据加载失败'
      : live
        ? live.status.value
        : `${mode === 'stations' ? '配送站' : '收货节点'}分布`,
  )
  function select(marker: MapMarker | string) {
    selection.value = typeof marker === 'string' ? marker : markerKey(marker)
  }
  function refresh() {
    void inventory.refresh()
    void live?.devices.refresh()
    void live?.missions.refresh()
  }
  watch(() => workspace.revision, refresh)
  return {
    inventory,
    scene,
    options,
    selection,
    select,
    status,
    refresh,
    station,
    node,
    relatedNodes,
    relatedDrones,
    relatedAgents,
    activeMission,
    activeMissions,
    missionLabels,
  }
}
