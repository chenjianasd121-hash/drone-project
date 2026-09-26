import { effectScope, type EffectScope } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  clearComputerLocationCache,
  computerLocationCacheKey as key,
  computerLocationFreshMs as freshMs,
  computerLocationRetentionMs as retentionMs,
  useComputerLocation,
} from '@/modules/delivery/composables/useComputerLocation'

const scopes: EffectScope[] = []
function mount() {
  const scope = effectScope()
  scopes.push(scope)
  return { scope, location: scope.run(() => useComputerLocation())! }
}
function position(latitude = 31.23, capturedAt = Date.now()) {
  return { latitude, longitude: 121.47, accuracy: 50, capturedAt }
}
function cache(age = 0, paused = false) {
  const p = position(31.23, Date.now() - age)
  sessionStorage.setItem(key, JSON.stringify({ position: p, paused }))
  return p
}
function setup(permissionState: PermissionState = 'granted') {
  const callbacks: { success: PositionCallback; failure: PositionErrorCallback }[] = []
  const getCurrentPosition = vi.fn((success: PositionCallback, failure: PositionErrorCallback) => {
    callbacks.push({ success, failure })
  })
  const permission = Object.assign(new EventTarget(), { state: permissionState })
  vi.stubGlobal('isSecureContext', true)
  vi.stubGlobal('navigator', {
    geolocation: { getCurrentPosition },
    permissions: { query: vi.fn(async () => permission) },
  })
  return {
    getCurrentPosition,
    permission,
    success(latitude = 31.23, index = callbacks.length - 1, capturedAt = Date.now()) {
      const { capturedAt: timestamp, ...coords } = position(latitude, capturedAt)
      callbacks[index]!.success({ coords, timestamp } as GeolocationPosition)
    },
    failure(code: number, index = callbacks.length - 1) {
      callbacks[index]!.failure({ code } as GeolocationPositionError)
    },
  }
}
beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-09-10T08:00:00Z'))
  sessionStorage.clear()
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
})
afterEach(() => {
  for (const scope of scopes.splice(0)) scope.stop()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('shared session computer location', () => {
  it('persists only the last fix and pause preference in sessionStorage', () => {
    const t = setup('prompt')
    const { location } = mount()
    expect(t.getCurrentPosition).not.toHaveBeenCalled()
    location.start()
    expect(t.getCurrentPosition).toHaveBeenLastCalledWith(expect.any(Function), expect.any(Function), {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 0,
    })
    t.success()
    expect(location.position.value).toEqual(position())
    expect(JSON.parse(sessionStorage.getItem(key)!)).toEqual({ position: position(), paused: false })
    expect(localStorage.getItem(key)).toBeNull()
  })

  it('shares one request and timer, and only releases after the last map leaves', async () => {
    const t = setup()
    const first = mount()
    const second = mount()
    await first.location.resumeIfAllowed()
    await second.location.resumeIfAllowed()
    expect(t.getCurrentPosition).toHaveBeenCalledTimes(1)
    first.scope.stop()
    t.success()
    expect(second.location.position.value).toEqual(position())
    second.scope.stop()
    t.success(32)
    await vi.advanceTimersByTimeAsync(freshMs * 2)
    expect(second.location.position.value).toBeUndefined()
    expect(t.getCurrentPosition).toHaveBeenCalledTimes(1)
    expect(JSON.parse(sessionStorage.getItem(key)!).position.latitude).toBe(31.23)
  })

  it('rehydrates across navigation without another lookup or resetting cache age', async () => {
    const t = setup()
    const first = mount()
    first.location.start()
    t.success()
    first.scope.stop()
    await vi.advanceTimersByTimeAsync(freshMs - 1000)
    const second = mount()
    await second.location.resumeIfAllowed()
    expect(second.location.state.value).toBe('cached')
    expect(t.getCurrentPosition).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1000)
    expect(second.location.stale.value).toBe(true)
    expect(t.getCurrentPosition).toHaveBeenCalledTimes(2)
    t.success(32)
    expect(second.location.position.value).toEqual(position(32))
  })

  it('manual refresh bypasses a fresh cache and restarts the five-minute interval', async () => {
    const t = setup()
    cache()
    const { location } = mount()
    await location.resumeIfAllowed()
    await vi.advanceTimersByTimeAsync(60000)
    location.start()
    t.success(32)
    expect(location.position.value).toEqual(position(32))
    expect(JSON.parse(sessionStorage.getItem(key)!).position).toEqual(position(32))
    await vi.advanceTimersByTimeAsync(freshMs - 1)
    expect(t.getCurrentPosition).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1)
    expect(t.getCurrentPosition).toHaveBeenCalledTimes(2)
  })

  it('retains an explicitly old position on timeout without renewing its timestamp', async () => {
    const t = setup()
    const previous = cache(freshMs + 1)
    const { location } = mount()
    expect(location.stale.value).toBe(true)
    await location.resumeIfAllowed()
    await vi.advanceTimersByTimeAsync(12000)
    expect(location.state.value).toBe('unavailable')
    expect(location.message.value).toContain('上次位置')
    expect(location.position.value).toEqual(previous)
    expect(JSON.parse(sessionStorage.getItem(key)!).position).toEqual(previous)
    t.success(32)
    expect(location.position.value).toEqual(previous)
    await vi.advanceTimersByTimeAsync(freshMs - 1)
    expect(t.getCurrentPosition).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1)
    expect(t.getCurrentPosition).toHaveBeenCalledTimes(2)
  })

  it.each([
    'not-json',
    JSON.stringify({ position: { latitude: 1 }, paused: false }),
    JSON.stringify({ position: { ...position(), latitude: 91 }, paused: false }),
    JSON.stringify({ position: { ...position(), capturedAt: 'invalid' }, paused: false }),
  ])('discards malformed caches: %s', (raw) => {
    setup()
    sessionStorage.setItem(key, raw)
    expect(mount().location.position.value).toBeUndefined()
    expect(sessionStorage.getItem(key)).toBeNull()
  })

  it.each([retentionMs, -60000])('discards expired or future cache timestamps: %s', (age) => {
    setup()
    cache(age)
    expect(mount().location.position.value).toBeUndefined()
    expect(sessionStorage.getItem(key)).toBeNull()
  })

  it('does not manufacture coordinates after invalid fixes or errors', () => {
    const t = setup()
    const { location } = mount()
    location.start()
    t.success(91)
    expect(location.state.value).toBe('unavailable')
    expect(location.position.value).toBeUndefined()
    location.start()
    t.failure(2)
    expect(location.position.value).toBeUndefined()
    expect(sessionStorage.getItem(key)).toBeNull()
  })

  it('does not replace a newer cache with an older callback', () => {
    const t = setup()
    const previous = cache()
    const { location } = mount()
    location.start()
    t.success(32, 0, Date.now() - 1000)
    expect(location.state.value).toBe('unavailable')
    expect(location.position.value).toEqual(previous)
  })

  it.each(['denied', 'prompt'] as const)('clears caches when permission changes to %s', async (state) => {
    const t = setup()
    cache()
    const { location } = mount()
    await location.resumeIfAllowed()
    location.start()
    t.permission.state = state
    t.permission.dispatchEvent(new Event('change'))
    expect(location.position.value).toBeUndefined()
    expect(location.watching.value).toBe(false)
    expect(sessionStorage.getItem(key)).toBeNull()
    t.success()
    expect(location.position.value).toBeUndefined()
    await vi.advanceTimersByTimeAsync(freshMs * 2)
    expect(t.getCurrentPosition).toHaveBeenCalledTimes(1)
  })

  it('clears a cached position on explicit permission denial', () => {
    const t = setup()
    cache()
    const { location } = mount()
    location.start()
    t.failure(1)
    expect(location.state.value).toBe('denied')
    expect(location.position.value).toBeUndefined()
    expect(sessionStorage.getItem(key)).toBeNull()
  })

  it('never prompts automatically without permission', async () => {
    const t = setup('prompt')
    const { location } = mount()
    await location.resumeIfAllowed()
    await vi.advanceTimersByTimeAsync(freshMs * 2)
    expect(t.getCurrentPosition).not.toHaveBeenCalled()
    location.start()
    expect(t.getCurrentPosition).toHaveBeenCalledTimes(1)
  })

  it('honors stop across navigation and expires retained coordinates', async () => {
    const t = setup()
    cache()
    const first = mount()
    await first.location.resumeIfAllowed()
    first.location.stop()
    first.scope.stop()
    const second = mount()
    await second.location.resumeIfAllowed()
    expect(second.location.state.value).toBe('stopped')
    await vi.advanceTimersByTimeAsync(freshMs)
    expect(second.location.stale.value).toBe(true)
    await vi.advanceTimersByTimeAsync(retentionMs - freshMs)
    expect(t.getCurrentPosition).not.toHaveBeenCalled()
    expect(second.location.position.value).toBeUndefined()
    second.location.start()
    t.success()
    expect(second.location.state.value).toBe('tracking')
  })

  it('pauses requests in background and refreshes overdue data on return', async () => {
    const t = setup()
    cache()
    const { location } = mount()
    await location.resumeIfAllowed()
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
    document.dispatchEvent(new Event('visibilitychange'))
    await vi.advanceTimersByTimeAsync(freshMs * 2)
    expect(t.getCurrentPosition).not.toHaveBeenCalled()
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(t.getCurrentPosition).toHaveBeenCalledTimes(1)
    t.success()
    expect(location.stale.value).toBe(false)
  })

  it('ignores a pending response after explicit cache clearing or disposal', async () => {
    const t = setup()
    const { location } = mount()
    await location.resumeIfAllowed()
    clearComputerLocationCache()
    t.success()
    await vi.advanceTimersByTimeAsync(freshMs * 2)
    expect(location.position.value).toBeUndefined()
    expect(sessionStorage.getItem(key)).toBeNull()
    expect(t.getCurrentPosition).toHaveBeenCalledTimes(1)
  })

  it('still works in memory when sessionStorage is blocked', () => {
    const t = setup()
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const { location } = mount()
    location.start()
    t.success()
    expect(location.state.value).toBe('tracking')
    expect(location.position.value).toEqual(position())
  })

  it('observes permission changes when a manual request races the initial permission query', async () => {
    const t = setup('prompt')
    const { location } = mount()
    const pending = location.resumeIfAllowed()
    location.start()
    await pending
    expect(location.state.value).toBe('requesting')
    t.permission.state = 'granted'
    t.permission.dispatchEvent(new Event('change'))
    t.success()
    expect(location.position.value).toEqual(position())
    t.permission.state = 'denied'
    t.permission.dispatchEvent(new Event('change'))
    expect(location.position.value).toBeUndefined()
    expect(sessionStorage.getItem(key)).toBeNull()
  })

  it('cannot restart auto location from a permission query completed after logout', async () => {
    const t = setup()
    const { location } = mount()
    const pending = location.resumeIfAllowed()
    clearComputerLocationCache()
    await pending
    expect(t.getCurrentPosition).not.toHaveBeenCalled()
    expect(location.watching.value).toBe(false)
  })
})
