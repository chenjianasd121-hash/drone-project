import { onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useSessionStore } from '@/stores/session'

export function useDeliveryQuery<T>(
  key: () => string,
  load: (signal: AbortSignal) => Promise<T>,
  interval = 4000,
) {
  const session = useSessionStore()
  const value = shallowRef<T>()
  const error = ref('')
  const loading = ref(false)
  const updatedAt = ref('')
  const automatic = ref(true)
  let timer: ReturnType<typeof setTimeout> | undefined
  let controller: AbortController | undefined
  let revision = 0
  let disposed = false
  async function refresh() {
    clearTimeout(timer)
    controller?.abort()
    if (disposed || !session.identity || !key()) return
    const current = ++revision
    const request = new AbortController()
    controller = request
    loading.value = true
    try {
      const result = await load(request.signal)
      if (current !== revision || disposed) return
      value.value = result
      error.value = ''
      updatedAt.value = new Date().toISOString()
    } catch (e) {
      if (current === revision && !disposed && !request.signal.aborted)
        error.value = e instanceof Error ? e.message : '数据加载失败'
    } finally {
      if (current === revision && !disposed) {
        loading.value = false
        if (automatic.value && interval > 0) timer = setTimeout(refresh, interval)
      }
    }
  }
  watch(
    () => `${session.identity?.user_id ?? ''}:${key()}`,
    () => {
      revision++
      value.value = undefined
      error.value = ''
      updatedAt.value = ''
      void refresh()
    },
    { immediate: true },
  )
  watch(automatic, () => {
    if (automatic.value) void refresh()
    else clearTimeout(timer)
  })
  onBeforeUnmount(() => {
    disposed = true
    revision++
    controller?.abort()
    clearTimeout(timer)
  })
  return { value, error, loading, updatedAt, automatic, refresh }
}

// The same payload keeps its key after an uncertain network result; retries never invent a new command.
export function createSubmission() {
  let fingerprint = ''
  let key = ''
  return {
    key(payload: unknown) {
      const next = JSON.stringify(payload)
      if (next !== fingerprint || !key) {
        fingerprint = next
        key = crypto.randomUUID()
      }
      return key
    },
    reset() {
      fingerprint = ''
      key = ''
    },
  }
}
