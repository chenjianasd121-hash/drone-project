import { computed, onScopeDispose, ref, shallowRef } from 'vue'

export interface ComputerPosition {
  latitude: number
  longitude: number
  accuracy: number
  capturedAt: number
}
export type LocationState =
  | 'idle'
  | 'requesting'
  | 'tracking'
  | 'cached'
  | 'denied'
  | 'unavailable'
  | 'unsupported'
  | 'stopped'

export const computerLocationCacheKey = 'cloudwing.computer-location.v1'
export const computerLocationFreshMs = 5 * 60 * 1000
export const computerLocationRetentionMs = 24 * 60 * 60 * 1000
const requestTimeoutMs = 12000

function validPosition(value: unknown): value is ComputerPosition {
  if (!value || typeof value !== 'object') return false
  const p = value as ComputerPosition
  return (
    [p.latitude, p.longitude, p.accuracy, p.capturedAt].every(Number.isFinite) &&
    Math.abs(p.latitude) <= 90 &&
    Math.abs(p.longitude) <= 180 &&
    p.accuracy >= 0 &&
    p.capturedAt > 0 &&
    p.capturedAt <= Date.now() &&
    Date.now() - p.capturedAt < computerLocationRetentionMs
  )
}

function removeCache() {
  try {
    sessionStorage.removeItem(computerLocationCacheKey)
  } catch {
    // Location remains usable in memory when browser storage is disabled.
  }
}

function createComputerLocation() {
  const position = shallowRef<ComputerPosition>()
  const state = ref<LocationState>('idle')
  const errorMessage = ref('')
  const watching = ref(false)
  const now = ref(Date.now())
  const stale = computed(
    () => !!position.value && now.value - position.value.capturedAt >= computerLocationFreshMs,
  )
  const message = computed(() => {
    const p = position.value
    const previous = p
      ? `上次位置 ${new Date(p.capturedAt).toLocaleTimeString()}，精度约 ${Math.round(p.accuracy)} 米`
      : ''
    if (errorMessage.value) return [errorMessage.value, previous].filter(Boolean).join('；')
    if (state.value === 'stopped') return ['已停止自动定位', previous].filter(Boolean).join('；')
    if (state.value === 'requesting') return ['正在获取电脑位置', previous].filter(Boolean).join('；')
    if (stale.value || state.value === 'cached') return previous
    if (p)
      return `电脑位置 ${new Date(p.capturedAt).toLocaleTimeString()}，精度约 ${Math.round(p.accuracy)} 米`
    return '点击定位按钮获取电脑位置'
  })
  let users = 0
  let paused = false
  let disposed = false
  let revision = 0
  let permissionRevision = 0
  let retryAt = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let deadline: ReturnType<typeof setTimeout> | undefined
  let permission: PermissionStatus | undefined
  let permissionQuery: Promise<void> | undefined

  function persist() {
    try {
      if (position.value || paused)
        sessionStorage.setItem(computerLocationCacheKey, JSON.stringify({ position: position.value, paused }))
      else removeCache()
    } catch {
      // A storage failure must not discard a successful position fix.
    }
  }
  try {
    const raw = sessionStorage.getItem(computerLocationCacheKey)
    if (raw) {
      const saved: unknown = JSON.parse(raw)
      if (saved && typeof saved === 'object' && 'paused' in saved && typeof saved.paused === 'boolean') {
        paused = saved.paused
        if ('position' in saved && validPosition(saved.position)) {
          const { latitude, longitude, accuracy, capturedAt } = saved.position
          position.value = { latitude, longitude, accuracy, capturedAt }
        }
        state.value = paused ? 'stopped' : position.value ? 'cached' : 'idle'
        persist()
      } else removeCache()
    }
  } catch {
    removeCache()
  }

  function cancelRequest() {
    revision++
    clearTimeout(deadline)
    clearTimeout(timer)
  }
  function expire() {
    now.value = Date.now()
    if (position.value && !validPosition(position.value)) {
      position.value = undefined
      if (state.value === 'cached' || state.value === 'tracking') state.value = 'idle'
      persist()
    }
  }
  function schedule() {
    clearTimeout(timer)
    expire()
    if (disposed || document.hidden) return
    const expiry = position.value ? position.value.capturedAt + computerLocationRetentionMs : Infinity
    const freshUntil =
      position.value && !stale.value ? position.value.capturedAt + computerLocationFreshMs : Infinity
    // One timer serves all mounted maps; failures cannot create a rapid retry loop.
    if (watching.value && state.value !== 'requesting') {
      const due = Math.max((position.value?.capturedAt ?? 0) + computerLocationFreshMs, retryAt)
      if (due <= Date.now()) request(false)
      else timer = setTimeout(schedule, Math.max(1, Math.min(due, expiry) - Date.now()))
    } else if (Number.isFinite(expiry))
      timer = setTimeout(schedule, Math.max(1, Math.min(freshUntil, expiry) - Date.now()))
  }
  function revoke(denied: boolean) {
    cancelRequest()
    watching.value = false
    position.value = undefined
    state.value = denied ? 'denied' : 'idle'
    errorMessage.value = denied ? '定位权限被拒绝，请在浏览器网站权限中允许定位' : ''
    removeCache()
  }
  function permissionChanged() {
    if (disposed) return
    if (permission?.state !== 'granted') revoke(permission?.state === 'denied')
    else if (!paused) {
      watching.value = true
      errorMessage.value = ''
      schedule()
    }
  }
  function request(manual: boolean) {
    if (disposed || state.value === 'requesting') return
    if (!window.isSecureContext || !navigator.geolocation) {
      state.value = 'unsupported'
      watching.value = false
      errorMessage.value = '浏览器定位不可用，需要 HTTPS 或 localhost 环境'
      schedule()
      return
    }
    cancelRequest()
    state.value = 'requesting'
    errorMessage.value = ''
    const current = revision
    const fail = (code: number, message?: string) => {
      if (disposed || current !== revision) return
      cancelRequest()
      if (code === 1) {
        revoke(true)
        return
      }
      state.value = 'unavailable'
      errorMessage.value =
        message || (code === 3 ? '电脑定位超时，可手动重试' : '暂时无法获取电脑位置，请检查系统定位服务')
      retryAt = Date.now() + computerLocationFreshMs
      schedule()
    }
    deadline = setTimeout(() => fail(3), requestTimeoutMs)
    try {
      navigator.geolocation.getCurrentPosition(
        (value) => {
          if (disposed || current !== revision) return
          const { latitude, longitude, accuracy } = value.coords
          const next = { latitude, longitude, accuracy, capturedAt: value.timestamp }
          if (
            !validPosition(next) ||
            Date.now() - next.capturedAt >= computerLocationFreshMs ||
            (position.value && next.capturedAt < position.value.capturedAt)
          ) {
            fail(2, '定位服务返回的位置无效或已过期')
            return
          }
          cancelRequest()
          now.value = Date.now()
          position.value = next
          state.value = 'tracking'
          retryAt = 0
          persist()
          schedule()
        },
        (error) => fail(error.code),
        { enableHighAccuracy: true, timeout: requestTimeoutMs, maximumAge: manual ? 0 : 30000 },
      )
    } catch {
      fail(2)
    }
  }
  function start() {
    if (disposed) return
    paused = false
    watching.value = true
    persist()
    request(true)
  }
  function stop() {
    cancelRequest()
    paused = true
    watching.value = false
    state.value = 'stopped'
    errorMessage.value = ''
    persist()
    schedule()
  }
  async function resumeIfAllowed() {
    if (disposed) return
    expire()
    if (permission) {
      permissionChanged()
      return
    }
    if (permissionQuery) return permissionQuery
    if (!navigator.permissions) return
    const current = permissionRevision
    permissionQuery = (async () => {
      try {
        const result = await navigator.permissions.query({ name: 'geolocation' })
        if (disposed || current !== permissionRevision) return
        permission = result
        permission.addEventListener('change', permissionChanged)
        if (permission.state !== 'prompt' || state.value !== 'requesting') permissionChanged()
      } catch {
        // Without a permission query, only an explicit click may request location.
      } finally {
        permissionQuery = undefined
      }
    })()
    return permissionQuery
  }
  function visibilityChanged() {
    expire()
    if (document.hidden) {
      cancelRequest()
      if (state.value === 'requesting') state.value = position.value ? 'cached' : 'idle'
    } else {
      schedule()
      void resumeIfAllowed()
    }
  }
  function clear() {
    cancelRequest()
    permissionRevision++
    paused = true
    watching.value = false
    position.value = undefined
    state.value = 'idle'
    errorMessage.value = ''
    removeCache()
  }
  document.addEventListener('visibilitychange', visibilityChanged)
  schedule()
  return {
    position,
    state,
    message,
    watching,
    stale,
    start,
    stop,
    resumeIfAllowed,
    clear,
    retain() {
      users++
    },
    release() {
      if (--users > 0) return false
      disposed = true
      cancelRequest()
      document.removeEventListener('visibilitychange', visibilityChanged)
      permission?.removeEventListener('change', permissionChanged)
      position.value = undefined
      watching.value = false
      return true
    },
  }
}

let shared: ReturnType<typeof createComputerLocation> | undefined

export function clearComputerLocationCache() {
  shared?.clear()
  removeCache()
}

export function useComputerLocation() {
  const current = (shared ??= createComputerLocation())
  current.retain()
  onScopeDispose(() => {
    if (current.release() && shared === current) shared = undefined
  })
  return current
}
