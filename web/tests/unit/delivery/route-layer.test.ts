import { describe, expect, it, vi } from 'vitest'
import type { AmapApi, AmapMap } from '@/modules/delivery/maps/amap'
import { routeIcons } from '@/modules/delivery/maps/route'
import { amapRouteLayer } from '@/modules/delivery/maps/route-layer'
import type { DeliveryMapScene, MapMarker } from '@/modules/delivery/maps/scene'

describe('AMap route marker updates', () => {
  it('reuses and moves a drone marker for contiguous telemetry', () => {
    const markerInstances: FakeMarker[] = []
    class FakeMarker {
      moveTo = vi.fn()
      setPosition = vi.fn()
      setContent = vi.fn()
      setTitle = vi.fn()
      stopMove = vi.fn()

      constructor(public options: Record<string, unknown>) {
        markerInstances.push(this)
      }
    }
    class FakePolyline {
      constructor(public options: Record<string, unknown>) {}
    }
    const api = { Marker: FakeMarker, Polyline: FakePolyline } as unknown as AmapApi
    const map = {
      add: vi.fn(),
      remove: vi.fn(),
      setFitView: vi.fn(),
    } as unknown as AmapMap
    const layer = amapRouteLayer(api, map)
    const point = (longitude: number, capturedAt: string): MapMarker => ({
      kind: 'drone',
      id: 'd1',
      name: 'd1',
      longitude,
      latitude: 23.7545,
      capturedAt,
    })
    const scene = (marker: MapMarker): DeliveryMapScene => ({
      key: 'm1',
      markers: [marker],
      paths: [],
    })

    layer.render(scene(point(114.7303, '2026-09-10T08:00:00.000Z')), routeIcons)
    layer.render(scene(point(114.731, '2026-09-10T08:00:01.000Z')), routeIcons)

    expect(markerInstances).toHaveLength(1)
    expect(markerInstances[0]!.moveTo).toHaveBeenCalledTimes(1)
    expect(markerInstances[0]!.moveTo).toHaveBeenCalledWith(
      expect.any(Array),
      expect.objectContaining({ duration: 1000 }),
    )
    expect(map.remove).not.toHaveBeenCalledWith(markerInstances[0])

    layer.render(scene(point(114.732, '2026-09-10T08:00:20.000Z')), routeIcons)
    expect(markerInstances[0]!.moveTo).toHaveBeenCalledTimes(1)
    expect(markerInstances[0]!.setPosition).toHaveBeenCalledTimes(1)
  })
})
