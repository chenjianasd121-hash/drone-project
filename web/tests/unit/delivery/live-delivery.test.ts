import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, nextTick, ref } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { useSessionStore } from '@/stores/session'
import { createSubmission, useDeliveryQuery } from '@/modules/delivery/composables/useDeliveryQuery'
import { canAssign, canCancel } from '@/modules/delivery/types/delivery'
import type { Mission, Order, Schema } from '@/modules/delivery/api/delivery'

describe('delivery guards', () => {
  const agent: Schema['AgentSummary'] = {
    agent_id: 'a',
    drone_id: 'd',
    agent_version: '1',
    status: 'ONLINE',
    is_online: true,
    can_assign: true,
  }
  const drone: Schema['DroneSummary'] = {
    drone_id: 'd',
    drone_name: 'Simulation',
    agent_id: 'a',
    status: 'AVAILABLE',
    flight_controller_type: 'SimulatedFlightController',
    is_online: true,
    can_assign: true,
  }
  it('accepts only the available simulation binding', () => {
    expect(canAssign(drone, agent)).toBe(true)
    expect(canAssign({ ...drone, flight_controller_type: 'MavlinkFlightController' }, agent)).toBe(false)
    expect(canAssign(drone, { ...agent, drone_id: 'another' })).toBe(false)
    expect(canAssign(drone)).toBe(false)
  })
  it.each(['is_busy', 'is_reconciliation_required'] as const)('rejects %s devices', (field) => {
    expect(canAssign({ ...drone, [field]: true }, agent)).toBe(false)
    expect(canAssign(drone, { ...agent, [field]: true })).toBe(false)
  })
  it('does not infer online from retained status', () => {
    expect(canAssign(drone, { ...agent, is_online: false })).toBe(false)
  })
  it('only permits pre-command cancellation', () => {
    const order = { status: 'DISPATCHING' } as Order
    const mission = {
      status: 'ASSIGNED',
      start_command_id: null,
      has_event_gap: false,
      is_reconciliation_required: false,
    } as Mission
    expect(canCancel(order, mission)).toBe(true)
    expect(canCancel(order)).toBe(false)
    expect(canCancel(order, { ...mission, start_command_id: 'accepted' })).toBe(false)
    expect(canCancel(order, { ...mission, has_event_gap: true })).toBe(false)
    expect(canCancel({ status: 'DELIVERED' } as Order, mission)).toBe(false)
  })
  it('reuses idempotency keys for uncertain retries only', () => {
    const submission = createSubmission()
    const first = submission.key({ order: '1', expected_version: 0 })
    expect(submission.key({ order: '1', expected_version: 0 })).toBe(first)
    expect(submission.key({ order: '2', expected_version: 0 })).not.toBe(first)
    submission.reset()
    expect(submission.key({ order: '1', expected_version: 0 })).not.toBe(first)
  })
})

describe('live query lifetime', () => {
  const cleanups: (() => void)[] = []
  afterEach(() => {
    cleanups.splice(0).forEach((fn) => fn())
    vi.useRealTimers()
  })
  function mount<T>(load: (signal: AbortSignal) => Promise<T>, key = ref('first')) {
    const pinia = createPinia()
    setActivePinia(pinia)
    useSessionStore().identity = {
      user_id: 'user',
      display_name: 'User',
      roles: ['USER'],
      access_token: 'test',
      expires_at: '2099-01-01T00:00:00Z',
    }
    let query!: ReturnType<typeof useDeliveryQuery<T>>
    const app = createApp({
      setup() {
        query = useDeliveryQuery(() => key.value, load, 100)
        return () => null
      },
    })
    app.use(pinia)
    const host = document.createElement('div')
    document.body.append(host)
    app.mount(host)
    cleanups.push(() => {
      app.unmount()
      host.remove()
    })
    return { query, app, key }
  }
  it('does not let a stale route response replace current data', async () => {
    const callbacks: ((value: string) => void)[] = []
    const { query, key } = mount(() => new Promise<string>((resolve) => callbacks.push(resolve)))
    key.value = 'second'
    await nextTick()
    callbacks[1]!('new')
    await nextTick()
    await nextTick()
    callbacks[0]!('old')
    await nextTick()
    await nextTick()
    expect(query.value.value).toBe('new')
  })
  it('stops polling and aborts requests when unmounted', async () => {
    vi.useFakeTimers()
    let signal!: AbortSignal
    const load = vi.fn(async (s: AbortSignal) => {
      signal = s
      return 'result'
    })
    const { app } = mount(load)
    await nextTick()
    app.unmount()
    await vi.advanceTimersByTimeAsync(1000)
    expect(signal.aborted).toBe(true)
    expect(load).toHaveBeenCalledTimes(1)
  })
  it('shows failures without substituting mock records', async () => {
    const { query } = mount(async () => {
      throw new Error('Unavailable')
    })
    await nextTick()
    await nextTick()
    expect(query.value.value).toBeUndefined()
    expect(query.error.value).toBe('Unavailable')
  })
})
