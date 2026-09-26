import { describe, expect, it } from 'vitest'
import type { Mission, Schema } from '@/modules/delivery/api/delivery'
import {
  locationScene,
  missionRoute,
  missionScene,
  sceneViewportKey,
  validTrack,
} from '@/modules/delivery/maps/scene'
import { markerContent, routeIcons } from '@/modules/delivery/maps/route'

const now = Date.parse('2026-09-10T04:00:00Z')
const mission: Mission = {
  mission_id: 'm1',
  drone_id: 'd1',
  agent_id: 'a1',
  order_id: 'o1',
  status: 'EN_ROUTE',
  target_latitude_deg: 23.757181,
  target_longitude_deg: 114.7313701,
  target_april_tag_id: 8,
  config_version: 'v1',
  last_event_sequence: 1,
  version: 1,
  created_at: new Date(now - 60000).toISOString(),
  updated_at: new Date(now).toISOString(),
  is_reconciliation_required: false,
  has_event_gap: false,
  start_command_id: 'c1',
}
const track = (id: string, age: number): Schema['TrackPoint'] => ({
  track_point_id: id,
  mission_id: 'm1',
  drone_id: 'd1',
  latitude_deg: 23.7545,
  longitude_deg: 114.7303,
  captured_at: new Date(now - age).toISOString(),
  is_simulated: true,
})
describe('geographic map scenes', () => {
  it('never infers a drone position or a route from a list of locations', () => {
    expect(missionScene({}, mission).markers).toEqual([])
    expect(locationScene().paths).toEqual([])
  })
  it('uses the dispatched target snapshot, including a disabled or renamed node', () => {
    const route = missionRoute(undefined, undefined, mission)
    expect(route.station).toBeUndefined()
    expect(route.node?.longitude).toBe(mission.target_longitude_deg)
  })
  it('accepts only the selected mission and drone, sorting without changing the response', () => {
    const points = [
      track('new', 0),
      track('old', 1000),
      { ...track('other', 0), mission_id: 'other' },
      { ...track('drone', 0), drone_id: 'other' },
      { ...track('bad', 0), longitude_deg: NaN },
    ]
    expect(validTrack(mission, points).map((p) => p.track_point_id)).toEqual(['old', 'new'])
    expect(points[0]!.track_point_id).toBe('new')
  })
  it('labels simulated and expired positions without synthesizing movement', () => {
    const scene = missionScene({}, mission, [track('old', 20000)], now)
    expect(scene.markers[0]?.stale).toBe(true)
    expect(scene.markers[0]?.detail).toContain('模拟回传 · 已过期')
    expect(scene.paths).toEqual([])
  })
  it('does not draw a continuous line across a telemetry outage', () => {
    const scene = missionScene(
      {},
      mission,
      [track('a', 40000), track('b', 39000), track('c', 1000), track('d', 0)],
      now,
    )
    expect(scene.paths.map((p) => p.points.length)).toEqual([2, 2])
  })
  it('retains the latest distinct contiguous position for marker movement', () => {
    const origin = { ...track('origin', 3000), longitude_deg: 114.7303 }
    const arrival = { ...track('arrival', 2000), longitude_deg: 114.731 }
    const repeated = { ...track('repeated', 1000), longitude_deg: 114.731 }
    const marker = missionScene({}, mission, [origin, arrival, repeated], now).markers[0]
    expect(marker?.motionFrom).toEqual({
      longitude: origin.longitude_deg,
      latitude: origin.latitude_deg,
      capturedAt: origin.captured_at,
    })

    const afterOutage = missionScene(
      {},
      mission,
      [{ ...origin, captured_at: new Date(now - 20000).toISOString() }, repeated],
      now,
    ).markers[0]
    expect(afterOutage?.motionFrom).toBeUndefined()
  })
  it('does not recenter during telemetry updates but does for a different task', () => {
    const a = missionScene({}, mission, [track('a', 1000)], now)
    const b = missionScene({}, mission, [{ ...track('b', 0), longitude_deg: 114.731 }], now)
    expect(sceneViewportKey(a)).toBe(sceneViewportKey(b))
    expect(sceneViewportKey({ ...b, key: 'm2' })).not.toBe(sceneViewportKey(a))
  })
  it('has keyboard accessible location markers and keeps labels text-only', () => {
    let clicked = false
    const marker = markerContent(
      {
        id: 'n1',
        name: '<script>test</script>',
        longitude: 114,
        latitude: 23,
        selected: true,
        detail: '<img src=x>',
      },
      'node',
      routeIcons,
      () => {
        clicked = true
      },
    )
    expect(marker.tagName).toBe('BUTTON')
    expect(marker.getAttribute('aria-pressed')).toBe('true')
    marker.click()
    expect(clicked).toBe(true)
    expect(marker.querySelectorAll('img')).toHaveLength(1)
    expect(marker.querySelector('script')).toBeNull()
  })
})
