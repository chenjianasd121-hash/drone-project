import { describe, expect, it } from 'vitest'
import campus from '../../../../server/fixtures/campus-locations.json'
import {
  deliveryRoute,
  displayCoordinate,
  markerContent,
  routeIcons,
  routeKey,
  validPoint,
  type RoutePoint,
} from '@/modules/delivery/maps/route'

describe('geographic route markers', () => {
  const station: RoutePoint = {
    id: campus.station.station_id,
    name: campus.station.station_name,
    longitude: campus.station.longitude_deg,
    latitude: campus.station.latitude_deg,
  }
  it('converts database WGS84 back to the independently verified AMap building location', () => {
    const [lng, lat] = displayCoordinate(station)
    expect(lng).toBeCloseTo(campus.station.source_longitude, 6)
    expect(lat).toBeCloseTo(campus.station.source_latitude, 6)
    const target = displayCoordinate({
      id: campus.node.node_id,
      name: campus.node.node_name,
      longitude: campus.node.longitude_deg,
      latitude: campus.node.latitude_deg,
    })
    expect(target[0]).toBeCloseTo(campus.node.source_longitude, 6)
    expect(target[1]).toBeCloseTo(campus.node.source_latitude, 6)
  })
  it('does not infer coordinates from a missing choice or change a source record', () => {
    expect(deliveryRoute()).toEqual({ station: undefined, node: undefined })
    const before = JSON.stringify(station)
    displayCoordinate(station)
    expect(JSON.stringify(station)).toBe(before)
    expect(routeKey({ station })).toBe(routeKey({ station: { ...station } }))
  })
  it('rejects invalid positions rather than rendering a plausible fallback location', () => {
    expect(validPoint({ ...station, latitude: 91 })).toBe(false)
    expect(validPoint({ ...station, longitude: NaN })).toBe(false)
    expect(() => displayCoordinate({ ...station, latitude: Infinity })).toThrow()
  })
  it('uses original icon assets and text-only labels', () => {
    const content = markerContent({ ...station, name: '<img src=x onerror=alert(1)>' }, 'station', routeIcons)
    expect(content.querySelectorAll('img')).toHaveLength(1)
    expect(content.querySelector('.geo-route-label')?.textContent).toBe('<img src=x onerror=alert(1)>')
    expect(content.dataset.pointId).toBe(station.id)
    expect(content.querySelector('img')?.getAttribute('src')).toBe(
      '/delivery-assets/user-send/origin-station.svg',
    )
  })
})
