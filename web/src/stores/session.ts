import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { authenticationApi } from '@/api/auth'
import { configureAuthentication } from '@/api/http'
import { adminApi } from '@/api/admin'
import type { components } from '@/generated/api'
import type { LoginInput, SessionIdentity } from '@/modules/delivery/types/auth'
import { useWorkspaceStore } from '@/stores/workspace'
import { clearComputerLocationCache } from '@/modules/delivery/composables/useComputerLocation'

type Identity = components['schemas']['LoginResponse']
type Role = components['schemas']['RoleCode']
const storageKey = 'cloudwing.auth.v1'

export const useSessionStore = defineStore('session', () => {
  const identity = ref<Identity | null>(null)
  const loggingIn = ref(false)
  const invalidations = ref(0)
  const roles = computed(() => identity.value?.roles ?? [])
  const role = computed(() => roles.value[0] ?? null)
  const deliveryIdentity = computed<SessionIdentity | null>(() => {
    const user = identity.value
    const deliveryRole = roles.value.find((r) => r === 'USER' || r === 'OPERATOR')
    return user && deliveryRole
      ? {
          id: user.user_id,
          name: user.display_name,
          role: deliveryRole,
          title: deliveryRole === 'USER' ? '普通用户' : '调度运营',
        }
      : null
  })
  let generation = 0
  let expiryTimer: ReturnType<typeof setTimeout> | undefined
  let restoration: Promise<void> | undefined
  let initialized = false

  function persist(value: Pick<Identity, 'access_token' | 'expires_at'> | null) {
    try {
      if (value)
        sessionStorage.setItem(
          storageKey,
          JSON.stringify({ access_token: value.access_token, expires_at: value.expires_at }),
        )
      else sessionStorage.removeItem(storageKey)
    } catch {
      /* In-memory login remains available when browser storage is disabled. */
    }
  }
  function logout() {
    generation++
    clearComputerLocationCache()
    initialized = true
    clearTimeout(expiryTimer)
    identity.value = null
    loggingIn.value = false
    configureAuthentication(null)
    adminApi.logout()
    persist(null)
    useWorkspaceStore().close()
  }
  function invalidate(requestToken: string) {
    if (identity.value?.access_token !== requestToken) return
    logout()
    invalidations.value++
  }
  function accept(next: Identity) {
    const remaining = Date.parse(next.expires_at) - Date.now()
    if (!Number.isFinite(remaining) || remaining <= 0 || !next.roles.length)
      throw new Error('登录已失效，请重新登录')
    identity.value = next
    configureAuthentication(next.access_token, invalidate)
    adminApi.setIdentity({ user_id: next.user_id, display_name: next.display_name, roles: next.roles })
    persist(next)
    clearTimeout(expiryTimer)
    expiryTimer = setTimeout(() => invalidate(next.access_token), Math.min(remaining, 2147483647))
  }
  async function authenticate(run: () => Promise<Identity>, expectedRole: Role) {
    logout()
    const request = generation
    loggingIn.value = true
    try {
      const next = await run()
      if (request !== generation) throw new DOMException('Login cancelled', 'AbortError')
      const user = await authenticationApi.me(next.access_token)
      if (request !== generation) throw new DOMException('Login cancelled', 'AbortError')
      if (!user.roles.includes(expectedRole))
        throw new Error('此账号无权登录当前工作区，请选择对应的登录入口')
      accept({ ...next, ...user })
    } finally {
      if (request === generation) loggingIn.value = false
    }
  }
  function login(username: string, password: string, captchaId: string, captchaCode: string) {
    return authenticate(
      () =>
        authenticationApi.login({
          username: username.trim(),
          password,
          captcha_id: captchaId,
          captcha_code: captchaCode.trim(),
        }),
      'ADMIN',
    )
  }
  function loginDelivery(input: LoginInput) {
    return authenticate(
      () =>
        authenticationApi.login({
          username: input.account.trim(),
          password: input.password,
          ...(input.role === 'USER'
            ? { sms_code: input.code }
            : { captcha_id: input.captchaId, captcha_code: input.code }),
        }),
      input.role,
    )
  }
  function register(input: components['schemas']['RegistrationRequest']) {
    return authenticate(() => authenticationApi.register(input), input.role)
  }
  async function restore() {
    if (initialized) return
    if (restoration) return restoration
    const request = generation
    restoration = (async () => {
      try {
        const raw = sessionStorage.getItem(storageKey)
        if (!raw) return
        const saved: unknown = JSON.parse(raw)
        if (
          !saved ||
          typeof saved !== 'object' ||
          !('access_token' in saved) ||
          !('expires_at' in saved) ||
          typeof saved.access_token !== 'string' ||
          typeof saved.expires_at !== 'string' ||
          !Number.isFinite(Date.parse(saved.expires_at)) ||
          Date.parse(saved.expires_at) <= Date.now()
        ) {
          if (request === generation) persist(null)
          return
        }
        const user = await authenticationApi.me(saved.access_token)
        if (request === generation)
          accept({ ...user, access_token: saved.access_token, expires_at: saved.expires_at })
      } catch {
        if (request === generation) logout()
      } finally {
        if (request === generation) initialized = true
      }
    })()
    return restoration
  }
  return {
    identity,
    deliveryIdentity,
    role,
    roles,
    loggingIn,
    invalidations,
    login,
    loginDelivery,
    register,
    logout,
    restore,
  }
})
