import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, nextTick, ref } from 'vue'
import { deliveryApi, type Mission, type Schema } from '@/modules/delivery/api/delivery'
import { useMissionTrack } from '@/modules/delivery/composables/useMapData'
import { missionScene } from '@/modules/delivery/maps/scene'

vi.mock('@/stores/session', () => ({
  useSessionStore: () => ({ identity: { user_id: 'operator-test' } }),
}))
vi.mock('@/modules/delivery/api/delivery', () => ({ deliveryApi: { track: vi.fn() } }))

const now = Date.parse('2026-09-10T08:00:00Z')
const mission: Mission = {
  mission_id: 'm1',
  order_id: 'o1',
  drone_id: 'd1',
  agent_id: 'a1',
  status: 'EN_ROUTE',
  last_event_sequence: 4,
  target_latitude_deg: 23.757181,
  target_longitude_deg: 114.73137,
  target_april_tag_id: 8,
  config_version: 'v1',
  version: 1,
  created_at: new Date(now - 60000).toISOString(),
  updated_at: new Date(now).toISOString(),
  is_reconciliation_required: false,
  has_event_gap: false,
  start_command_id: 'c1',
}
const point: Schema['TrackPoint'] = {
  track_point_id: 'p1',
  mission_id: 'm1',
  drone_id: 'd1',
  latitude_deg: 23.7545,
  longitude_deg: 114.7303,
  captured_at: new Date(now).toISOString(),
  is_simulated: true,
}

describe('mission position updates', () => {
  const cleanups: (() => void)[] = []
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(now)
    vi.mocked(deliveryApi.track).mockResolvedValue([point])
  })
  afterEach(() => {
    cleanups.splice(0).forEach((cleanup) => cleanup())
    vi.clearAllMocks()
    vi.useRealTimers()
  })
  async function mount(initial = mission) {
    const current = ref<Mission>(initial)
    let track!: ReturnType<typeof useMissionTrack>
    const app = createApp({
      setup() {
        track = useMissionTrack(() => current.value)
        return () => null
      },
    })
    const host = document.createElement('div')
    app.mount(host)
    cleanups.push(() => app.unmount())
    await nextTick()
    return { current, track }
  }

  it('refreshes the marker immediately on a new event, without inventing coordinates', async () => {
    const { current, track } = await mount()
    const next = { ...point, track_point_id: 'p2', longitude_deg: 114.731 }
    vi.mocked(deliveryApi.track).mockResolvedValue([point, next])
    current.value = { ...mission, last_event_sequence: 5 }
    await nextTick()
    await nextTick()
    expect(deliveryApi.track).toHaveBeenCalledTimes(2)
    expect(track.latest.value?.longitude_deg).toBe(next.longitude_deg)
    const scene = missionScene({}, current.value, track.points.value, now)
    expect(scene.markers.find((marker) => marker.kind === 'drone')?.longitude).toBe(next.longitude_deg)
    expect(scene.paths[0]?.points).toHaveLength(2)

    current.value = { ...current.value }
    await nextTick()
    expect(deliveryApi.track).toHaveBeenCalledTimes(2)
  })

  it('keeps periodic position polling when there are no new mission events', async () => {
    const { track } = await mount()
    await vi.advanceTimersByTimeAsync(1500)
    expect(deliveryApi.track).toHaveBeenCalledTimes(2)
    expect(track.ageSeconds.value).toBe(1)
    expect(track.latest.value).toEqual(point)
  })

  it('pauses and resumes periodic position updates', async () => {
    const { track } = await mount()
    track.query.automatic.value = false
    await nextTick()
    await vi.advanceTimersByTimeAsync(6000)
    expect(deliveryApi.track).toHaveBeenCalledTimes(1)
    expect(track.status.value).toBe('位置刷新已暂停')
    track.query.automatic.value = true
    await nextTick()
    expect(deliveryApi.track).toHaveBeenCalledTimes(2)
  })

  it('fetches the final position and labels completed missions as history', async () => {
    const { current, track } = await mount()
    current.value = { ...mission, status: 'COMPLETED', last_event_sequence: 12 }
    await nextTick()
    await nextTick()
    expect(deliveryApi.track).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(20000)
    expect(track.status.value).toBe('已完成 · 模拟轨迹')
    expect(track.latest.value).toEqual(point)
  })

  it('clears the previous position when switching missions', async () => {
    const { current, track } = await mount()
    vi.mocked(deliveryApi.track).mockResolvedValue([])
    current.value = { ...mission, mission_id: 'm2' }
    await nextTick()
    await nextTick()
    expect(deliveryApi.track).toHaveBeenCalledTimes(2)
    expect(track.latest.value).toBeUndefined()
    expect(track.status.value).toBe('待位置回传')
  })

  it('does not display a stale successful result as current after a track error', async () => {
    const { track } = await mount()
    vi.mocked(deliveryApi.track).mockRejectedValue(new Error('offline'))
    await track.query.refresh()
    expect(track.status.value).toBe('位置回传加载失败')
    expect(track.latest.value).toBeUndefined()
    expect(track.ageSeconds.value).toBeUndefined()
  })
})
