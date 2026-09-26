import type { Mission, Order, Schema } from '../api/delivery'
import { deliveryRoute, validPoint, type DeliveryMapRoute, type MarkerKind, type RoutePoint } from './route'

export interface MapMarker extends RoutePoint {
  kind: MarkerKind
  capturedAt?: string
  motionFrom?: {
    longitude: number
    latitude: number
    capturedAt: string
  }
}
export interface MapPath {
  id: string
  kind: 'preview' | 'track'
  points: RoutePoint[]
}
export interface DeliveryMapScene {
  markers: MapMarker[]
  paths: MapPath[]
  focus?: RoutePoint[]
  key?: string
  emptyLabel?: string
}
export type Locations = { stations: Schema['DeliveryStation'][]; nodes: Schema['DeliveryNode'][] }

export function routeScene(route: DeliveryMapRoute): DeliveryMapScene {
  const markers: MapMarker[] = []
  if (route.station) markers.push({ ...route.station, kind: 'station' })
  if (route.node) markers.push({ ...route.node, kind: 'node' })
  return { markers, paths: markers.length === 2 ? [{ id: 'preview', kind: 'preview', points: markers }] : [] }
}

export function locationScene(locations?: Locations): DeliveryMapScene {
  return {
    markers: [
      ...(locations?.stations || []).flatMap((station) => routeScene(deliveryRoute(station)).markers),
      ...(locations?.nodes || []).flatMap((node) => routeScene(deliveryRoute(undefined, node)).markers),
    ].filter(validPoint),
    paths: [],
    emptyLabel: '暂无可用点位',
  }
}

export function missionRoute(
  order: Order | undefined,
  locations: Locations | undefined,
  mission?: Mission,
): DeliveryMapRoute {
  if (mission && order?.order_id !== mission.order_id) order = undefined
  const route = deliveryRoute(
    locations?.stations.find((s) => s.station_id === order?.station_id),
    locations?.nodes.find((n) => n.node_id === order?.node_id),
  )
  // The dispatch target is frozen even if the node is later edited or disabled.
  if (mission)
    route.node = {
      id: order?.node_id || `target:${mission.mission_id}`,
      name: route.node?.name || order?.node_id || '任务收货节点',
      longitude: mission.target_longitude_deg,
      latitude: mission.target_latitude_deg,
    }
  return route
}

export function validTrack(mission: Mission, track: Schema['TrackPoint'][]): Schema['TrackPoint'][] {
  return track
    .filter(
      (p) =>
        p.mission_id === mission.mission_id &&
        p.drone_id === mission.drone_id &&
        validPoint({
          id: p.track_point_id,
          name: '',
          longitude: p.longitude_deg,
          latitude: p.latitude_deg,
        }) &&
        Number.isFinite(Date.parse(p.captured_at)),
    )
    .sort(
      (a, b) =>
        a.captured_at.localeCompare(b.captured_at) || a.track_point_id.localeCompare(b.track_point_id),
    )
}

export function missionScene(
  route: DeliveryMapRoute,
  mission?: Mission,
  track: Schema['TrackPoint'][] = [],
  now = Date.now(),
): DeliveryMapScene {
  const scene = routeScene(route)
  scene.key = mission?.mission_id || ''
  scene.emptyLabel = '暂无配送任务'
  if (!mission) return scene
  const points = validTrack(mission, track)
  const last = points.at(-1)
  if (last) {
    const stale = now - Date.parse(last.captured_at) > 15000
    const previous = points
      .slice(0, -1)
      .reverse()
      .find((point) => point.longitude_deg !== last.longitude_deg || point.latitude_deg !== last.latitude_deg)
    const previousAt = previous ? Date.parse(previous.captured_at) : NaN
    const lastAt = Date.parse(last.captured_at)
    const motionFrom =
      previous && lastAt - previousAt > 0 && lastAt - previousAt <= 15000
        ? {
            longitude: previous.longitude_deg,
            latitude: previous.latitude_deg,
            capturedAt: previous.captured_at,
          }
        : undefined
    scene.markers.push({
      kind: 'drone',
      id: mission.drone_id,
      name: mission.drone_id,
      longitude: last.longitude_deg,
      latitude: last.latitude_deg,
      capturedAt: last.captured_at,
      motionFrom,
      stale,
      detail: `${last.is_simulated ? '模拟回传' : '位置回传'}${stale ? ' · 已过期' : ''} · ${new Date(last.captured_at).toLocaleTimeString('zh-CN', { hour12: false })}`,
    })
  }
  // Do not bridge telemetry outages with a made-up continuous flight segment.
  let segment: RoutePoint[] = []
  points.forEach((point, index) => {
    if (index && Date.parse(point.captured_at) - Date.parse(points[index - 1]!.captured_at) > 15000)
      segment = []
    if (!segment.length)
      scene.paths.push({ id: `track:${point.track_point_id}`, kind: 'track', points: segment })
    segment.push({
      id: point.track_point_id,
      name: '',
      longitude: point.longitude_deg,
      latitude: point.latitude_deg,
    })
  })
  scene.paths = scene.paths.filter((path) => path.points.length > 1)
  return scene
}

export function sceneViewportKey(scene: DeliveryMapScene): string {
  return JSON.stringify([
    scene.key,
    scene.markers.map((m) => [m.kind, m.id, m.kind === 'drone' ? undefined : [m.longitude, m.latitude]]),
    scene.focus,
  ])
}
