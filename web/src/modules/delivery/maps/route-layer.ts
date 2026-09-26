import type * as L from 'leaflet'
import type { AmapApi, AmapMap } from './amap'
import type {} from '@amap/amap-jsapi-types'
import { displayCoordinate, markerContent, validPoint, type RouteIcons, type RoutePoint } from './route'
import type { DeliveryMapScene, MapMarker } from './scene'

export type RoutePadding = [number, number, number, number]
export interface RouteLayer {
  clear(): void
  render(scene: DeliveryMapScene, icons: RouteIcons, select?: (marker: MapMarker) => void): void
  fit(padding?: RoutePadding, all?: boolean): void
}

type TimedPoint = Pick<RoutePoint, 'longitude' | 'latitude'> & { capturedAt?: string }

function markerKey(point: MapMarker) {
  return `${point.kind}:${point.id}`
}

function reducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

function movementDuration(from: TimedPoint, to: TimedPoint) {
  if (
    reducedMotion() ||
    (from.longitude === to.longitude && from.latitude === to.latitude) ||
    !from.capturedAt ||
    !to.capturedAt
  )
    return 0
  const elapsed = Date.parse(to.capturedAt) - Date.parse(from.capturedAt)
  return elapsed > 0 && elapsed <= 15000 ? Math.min(2200, Math.max(450, elapsed)) : 0
}

function motionStart(point: MapMarker): RoutePoint {
  return point.motionFrom
    ? { ...point, longitude: point.motionFrom.longitude, latitude: point.motionFrom.latitude }
    : point
}

export function amapRouteLayer(api: AmapApi, map: AmapMap): RouteLayer {
  const markers = new Map<string, { marker: AMap.Marker; point: MapMarker }>()
  let lines: AMap.Polyline[] = []
  let focus: AMap.Marker[] = []
  let sceneKey: string | undefined
  const clear = () => {
    const overlays = [...markers.values()].map((record) => record.marker)
    if (overlays.length || lines.length) map.remove([...overlays, ...lines])
    markers.clear()
    lines = []
    focus = []
    sceneKey = undefined
  }
  return {
    clear,
    render(scene, icons, select) {
      const nextSceneKey = scene.key || ''
      if (sceneKey !== undefined && sceneKey !== nextSceneKey) clear()
      sceneKey = nextSceneKey
      if (lines.length) map.remove(lines)
      lines = []
      const active = new Set<string>()
      const additions: (AMap.Marker | AMap.Polyline)[] = []
      const startAnimations: (() => void)[] = []
      for (const point of scene.markers) {
        const key = markerKey(point)
        active.add(key)
        const target = displayCoordinate(point)
        const content = markerContent(point, point.kind, icons, select ? () => select(point) : undefined)
        const existing = markers.get(key)
        if (existing) {
          existing.marker.setContent(content)
          existing.marker.setTitle(point.name)
          const duration = point.kind === 'drone' ? movementDuration(existing.point, point) : 0
          existing.marker.stopMove?.()
          if (duration && existing.marker.moveTo)
            existing.marker.moveTo(target, { duration, autoRotation: false })
          else existing.marker.setPosition(target)
          existing.point = point
          continue
        }
        const duration =
          point.kind === 'drone' && point.motionFrom ? movementDuration(point.motionFrom, point) : 0
        const marker = new api.Marker({
          position: displayCoordinate(duration ? motionStart(point) : point),
          anchor: point.kind === 'drone' ? 'center' : 'bottom-center',
          content,
          title: point.name,
          zIndex: point.kind === 'drone' ? 150 : point.selected ? 140 : 120,
          bubble: true,
        })
        markers.set(key, { marker, point })
        additions.push(marker)
        if (duration) startAnimations.push(() => marker.moveTo(target, { duration, autoRotation: false }))
      }
      for (const [key, record] of markers) {
        if (active.has(key)) continue
        record.marker.stopMove?.()
        map.remove(record.marker)
        markers.delete(key)
      }
      for (const path of scene.paths) {
        if (path.points.length < 2) continue
        const preview = path.kind === 'preview'
        const line = new api.Polyline({
          path: path.points.map(displayCoordinate),
          strokeColor: preview ? '#ff4b14' : '#1679ff',
          strokeWeight: preview ? 4 : 5,
          strokeStyle: preview ? 'dashed' : 'solid',
          strokeDasharray: [8, 6],
          showDir: true,
          isOutline: true,
          outlineColor: '#ffffff',
          borderWeight: 1,
          zIndex: preview ? 60 : 70,
          bubble: true,
        })
        lines.push(line)
        additions.push(line)
      }
      focus = (scene.focus || []).map((p) => new api.Marker({ position: displayCoordinate(p) }))
      if (additions.length) map.add(additions)
      startAnimations.forEach((start) => start())
    },
    fit(padding = [105, 120, 105, 110], all = false) {
      const points = !all && focus.length ? focus : [...markers.values()].map((record) => record.marker)
      if (points.length) map.setFitView(points, true, padding, 18)
    },
  }
}

export function leafletRouteLayer(api: typeof L, map: L.Map): RouteLayer {
  const group = api.layerGroup().addTo(map)
  const markers = new Map<
    string,
    { marker: L.Marker; point: MapMarker; sizeKey: string; timer?: ReturnType<typeof setTimeout> }
  >()
  let paths: L.Layer[] = []
  let positions: L.LatLngTuple[] = []
  let allPositions: L.LatLngTuple[] = []
  let sceneKey: string | undefined
  const clear = () => {
    markers.forEach((record) => clearTimeout(record.timer))
    group.clearLayers()
    markers.clear()
    paths = []
    positions = []
    allPositions = []
    sceneKey = undefined
  }
  const coordinate = (point: RoutePoint): L.LatLngTuple => {
    if (!validPoint(point)) throw new Error('地图坐标无效')
    return [point.latitude, point.longitude]
  }
  const markerSize = (point: MapMarker, icons: RouteIcons) =>
    point.kind === 'drone'
      ? icons.droneSize || ([48, 40] as [number, number])
      : icons[point.kind === 'station' ? 'stationSize' : 'nodeSize']
  const markerIcon = (point: MapMarker, icons: RouteIcons, select?: (marker: MapMarker) => void) => {
    const [width, height] = markerSize(point, icons)
    return api.divIcon({
      html: markerContent(point, point.kind, icons, select ? () => select(point) : undefined),
      className: 'geo-route-pin',
      iconSize: [width, height],
      iconAnchor: [width / 2, point.kind === 'drone' ? height / 2 : height],
    })
  }
  const moveMarker = (
    record: { marker: L.Marker; timer?: ReturnType<typeof setTimeout> },
    target: L.LatLngTuple,
    duration: number,
  ) => {
    clearTimeout(record.timer)
    const element = record.marker.getElement()
    if (element) {
      element.style.transitionProperty = duration ? 'transform' : ''
      element.style.transitionDuration = duration ? `${duration}ms` : ''
      element.style.transitionTimingFunction = duration ? 'linear' : ''
      if (duration) void element.getBoundingClientRect()
    }
    record.marker.setLatLng(target)
    if (duration)
      record.timer = setTimeout(() => {
        const current = record.marker.getElement()
        if (!current) return
        current.style.transitionProperty = ''
        current.style.transitionDuration = ''
        current.style.transitionTimingFunction = ''
      }, duration)
  }
  return {
    clear,
    render(scene, icons, select) {
      const nextSceneKey = scene.key || ''
      if (sceneKey !== undefined && sceneKey !== nextSceneKey) clear()
      sceneKey = nextSceneKey
      paths.forEach((path) => group.removeLayer(path))
      paths = []
      const active = new Set<string>()
      for (const point of scene.markers) {
        const key = markerKey(point)
        active.add(key)
        const [width, height] = markerSize(point, icons)
        const sizeKey = `${width}:${height}`
        const existing = markers.get(key)
        if (existing) {
          if (existing.sizeKey !== sizeKey) {
            existing.marker.setIcon(markerIcon(point, icons, select))
            existing.sizeKey = sizeKey
          } else
            existing.marker
              .getElement()
              ?.replaceChildren(
                markerContent(point, point.kind, icons, select ? () => select(point) : undefined),
              )
          const duration = point.kind === 'drone' ? movementDuration(existing.point, point) : 0
          moveMarker(existing, coordinate(point), duration)
          existing.point = point
          continue
        }
        const duration =
          point.kind === 'drone' && point.motionFrom ? movementDuration(point.motionFrom, point) : 0
        const marker = api
          .marker(coordinate(duration ? motionStart(point) : point), {
            title: point.name,
            keyboard: false,
            zIndexOffset: point.kind === 'drone' ? 150 : point.selected ? 140 : 120,
            icon: markerIcon(point, icons, select),
          })
          .addTo(group)
        const record = { marker, point, sizeKey }
        markers.set(key, record)
        if (duration) moveMarker(record, coordinate(point), duration)
      }
      for (const [key, record] of markers) {
        if (active.has(key)) continue
        clearTimeout(record.timer)
        group.removeLayer(record.marker)
        markers.delete(key)
      }
      for (const path of scene.paths) {
        if (path.points.length < 2) continue
        const points = path.points.map(coordinate)
        paths.push(api.polyline(points, { color: '#ffffff', weight: 7, interactive: false }).addTo(group))
        paths.push(
          api
            .polyline(points, {
              color: path.kind === 'preview' ? '#ff4b14' : '#1679ff',
              weight: 4,
              dashArray: path.kind === 'preview' ? '8 6' : undefined,
              interactive: false,
              className: 'geo-path-' + path.kind,
            })
            .addTo(group),
        )
      }
      positions = (scene.focus?.length ? scene.focus : scene.markers).map(coordinate)
      allPositions = scene.markers.map(coordinate)
    },
    fit(padding = [105, 120, 105, 110], all = false) {
      const points = all ? allPositions : positions
      if (points.length)
        map.fitBounds(api.latLngBounds(points), {
          animate: false,
          maxZoom: 18,
          paddingTopLeft: [padding[3], padding[0]],
          paddingBottomRight: [padding[1], padding[2]],
        })
    },
  }
}
