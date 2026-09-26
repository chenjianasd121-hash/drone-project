import { onBeforeUnmount, ref } from 'vue'
import { authenticationApi } from '@/api/auth'
import type { components } from '@/generated/api'

export function useLoginCaptcha() {
  const challenge = ref<components['schemas']['CaptchaResponse'] | null>(null)
  const loading = ref(false)
  const error = ref('')
  let generation = 0
  async function refresh() {
    const request = ++generation
    const previous = challenge.value?.captcha_id
    challenge.value = null
    loading.value = true
    error.value = ''
    try {
      const next = await authenticationApi.captcha(previous)
      if (request === generation) challenge.value = next
    } catch (cause) {
      if (request === generation) error.value = cause instanceof Error ? cause.message : '验证码加载失败'
    } finally {
      if (request === generation) loading.value = false
    }
  }
  onBeforeUnmount(() => generation++)
  return { challenge, loading, error, refresh }
}
