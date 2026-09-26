// gcoord 1.x exposes coordinate systems through its default ESM export.
import gcoord from 'gcoord'
import type { Schema } from '../api/delivery'

export interface RoutePoint {
  id: string
  name: string
  longitude: number
  latitude: number
  detail?: string
  stale?: boolean
  selected?: boolean
}
export type MarkerKind = 'station' | 'node' | 'drone'
export interface DeliveryMapRoute {
  station?: RoutePoint
  node?: RoutePoint
}
export interface RouteIcons {
  station: string
  node: string
  stationSize: [number, number]
  nodeSize: [number, number]
  drone?: string
  droneSize?: [number, number]
  stationFrame?: boolean
}
export const routeIcons: RouteIcons = {
  station: '/delivery-assets/user-send/origin-station.svg',
  node: '/delivery-assets/user-send/destination-pad.svg',
  stationSize: [84, 75],
  nodeSize: [66, 46],
}

export function deliveryRoute(
  station?: Schema['DeliveryStation'],
  node?: Schema['DeliveryNode'],
): DeliveryMapRoute {
  return {
    station: station
      ? {
          id: station.station_id,
          name: station.station_name,
          longitude: station.longitude_deg,
          latitude: station.latitude_deg,
        }
      : undefined,
    node: node
      ? { id: node.node_id, name: node.node_name, longitude: node.longitude_deg, latitude: node.latitude_deg }
      : undefined,
  }
}
export function validPoint(point: RoutePoint) {
  return (
    Number.isFinite(point.longitude) &&
    Number.isFinite(point.latitude) &&
    Math.abs(point.longitude) <= 180 &&
    Math.abs(point.latitude) <= 90
  )
}
export function displayCoordinate(point: RoutePoint): [number, number] {
  if (!validPoint(point)) throw new Error('站点或节点坐标无效')
  return gcoord.transform([point.longitude, point.latitude], gcoord.WGS84, gcoord.GCJ02) as [number, number]
}
export function routeKey(route?: DeliveryMapRoute) {
  return route ? JSON.stringify([route.station, route.node]) : ''
}
export function markerContent(point: RoutePoint, kind: MarkerKind, icons: RouteIcons, select?: () => void) {
  const element = document.createElement(select ? 'button' : 'div')
  element.className = `geo-route-marker geo-route-${kind}`
  element.classList.toggle('geo-route-selected', !!point.selected)
  element.classList.toggle('geo-route-stale', !!point.stale)
  element.classList.toggle('geo-route-station-frame', kind === 'station' && !!icons.stationFrame)
  if (element instanceof HTMLButtonElement) {
    element.type = 'button'
    element.setAttribute('aria-label', point.name)
    element.setAttribute('aria-pressed', String(!!point.selected))
    element.addEventListener('click', (event) => {
      event.stopPropagation()
      select?.()
    })
  }
  element.dataset.pointId = point.id
  element.dataset.longitude = String(point.longitude)
  element.dataset.latitude = String(point.latitude)
  const [width, height] =
    kind === 'drone' ? icons.droneSize || [48, 40] : icons[kind === 'station' ? 'stationSize' : 'nodeSize']
  element.style.width = `${width}px`
  element.style.height = `${height}px`
  const image = document.createElement('img')
  image.src = icons[kind] || '/delivery-assets/ops-workbench/map-drone.svg'
  image.alt = kind === 'station' ? '起飞配送站' : kind === 'node' ? '收货节点' : '无人机最后回传位置'
  image.width = width
  image.height = height
  const label = document.createElement('span')
  label.className = 'geo-route-label'
  label.textContent = point.name
  label.title = `${point.name} (${point.id})`
  if (point.detail) {
    const detail = document.createElement('small')
    detail.textContent = point.detail
    label.append(detail)
  }
  element.append(image, label)
  return element
}
