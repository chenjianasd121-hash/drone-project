import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useSessionStore } from '@/stores/session'
import { useSessionStore as useDeliverySession } from '@/modules/delivery/stores/session'
import { adminApi } from '@/api/admin'
import { authenticationApi } from '@/api/auth'
import type { components } from '@/generated/api'
import { computerLocationCacheKey } from '@/modules/delivery/composables/useComputerLocation'

type Role = components['schemas']['RoleCode']
function identity(role: Role) {
  return {
    access_token: 'test-' + role,
    expires_at: new Date(Date.now() + 900000).toISOString(),
    user_id: role,
    display_name: 'Database ' + role,
    roles: [role],
  }
}
beforeEach(() => {
  vi.useFakeTimers()
  sessionStorage.clear()
  setActivePinia(createPinia())
  adminApi.resetForTests()
  vi.spyOn(authenticationApi, 'login').mockImplementation(async (input) => identity(input.username as Role))
  vi.spyOn(authenticationApi, 'me').mockImplementation(async (token) => {
    const user = identity(token?.replace('test-', '') as Role)
    return { user_id: user.user_id, display_name: user.display_name, roles: user.roles }
  })
})
afterEach(() => {
  useSessionStore().logout()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('Real API session coordination', () => {
  it('clears the computer location cache on logout', () => {
    sessionStorage.setItem(computerLocationCacheKey, JSON.stringify({ position: { latitude: 31 } }))
    useSessionStore().logout()
    expect(sessionStorage.getItem(computerLocationCacheKey)).toBeNull()
  })
  it('registers through the real API boundary and establishes the returned identity', async () => {
    const input: components['schemas']['RegistrationRequest'] = {
      phone: '13900001234',
      sms_code: '1234',
      password: 'Register123',
      display_name: 'New user',
      role: 'USER',
      agreed: true,
      terms_version: '2026-09-09-v1',
      privacy_version: '2026-09-09-v1',
    }
    const register = vi.spyOn(authenticationApi, 'register').mockResolvedValue(identity('USER'))
    await useSessionStore().register(input)
    expect(register).toHaveBeenCalledWith(input)
    expect(authenticationApi.login).not.toHaveBeenCalled()
    expect(useSessionStore().role).toBe('USER')
  })
  it('does not restore a registration session after the user leaves', async () => {
    vi.spyOn(authenticationApi, 'register').mockResolvedValue(identity('OPERATOR'))
    const session = useSessionStore()
    const pending = session.register({
      phone: '13900001235',
      sms_code: '1234',
      password: 'Register123',
      display_name: 'Operator',
      role: 'OPERATOR',
      agreed: true,
      terms_version: '2026-09-09-v1',
      privacy_version: '2026-09-09-v1',
      station_id: 'test-station',
      invitation_code: '1234',
    })
    session.logout()
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
    expect(session.identity).toBeNull()
  })
  it('switches roles and supplies database identity to remaining business mocks', async () => {
    const session = useSessionStore()
    const delivery = useDeliverySession()
    await session.login('ADMIN', 'password', 'image', 'ABCD')
    expect(delivery.identity).toBeNull()
    expect(adminApi.current('users')).toBeDefined()
    await delivery.login({
      account: 'OPERATOR',
      password: 'password',
      role: 'OPERATOR',
      code: 'ABCD',
      captchaId: 'image',
    })
    expect(session.role).toBe('OPERATOR')
    expect(delivery.identity?.name).toBe('Database OPERATOR')
    expect(() => adminApi.current('users')).toThrow()
    expect(authenticationApi.login).toHaveBeenLastCalledWith({
      username: 'OPERATOR',
      password: 'password',
      captcha_id: 'image',
      captcha_code: 'ABCD',
    })
  })
  it('cannot select a role that the server did not grant', async () => {
    await expect(useSessionStore().login('USER', 'password', 'image', 'ABCD')).rejects.toThrow('无权')
    expect(useSessionStore().identity).toBeNull()
    expect(sessionStorage.getItem('cloudwing.auth.v1')).toBeNull()
  })
  it('does not let a late login restore a logged-out identity', async () => {
    const session = useSessionStore()
    const pending = session.loginDelivery({
      account: 'USER',
      password: 'password',
      role: 'USER',
      code: '1234',
    })
    session.logout()
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
    expect(session.role).toBeNull()
  })
  it('waits for current-user validation and rejects stale validation results', async () => {
    let resolve!: (user: components['schemas']['CurrentUser']) => void
    vi.mocked(authenticationApi.me).mockImplementationOnce(
      () =>
        new Promise((done) => {
          resolve = done
        }),
    )
    const session = useSessionStore()
    const pending = session.login('ADMIN', 'password', 'image', 'ABCD')
    await Promise.resolve()
    expect(session.role).toBeNull()
    session.logout()
    resolve(identity('ADMIN'))
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
    expect(session.role).toBeNull()
  })
  it('restores from the server, not browser-supplied roles; never stores passwords', async () => {
    sessionStorage.setItem('cloudwing.auth.v1', JSON.stringify({ ...identity('USER'), roles: ['ADMIN'] }))
    const session = useSessionStore()
    await session.restore()
    expect(session.role).toBe('USER')
    const saved = JSON.parse(sessionStorage.getItem('cloudwing.auth.v1')!)
    expect(Object.keys(saved).sort()).toEqual(['access_token', 'expires_at'])
    expect(authenticationApi.me).toHaveBeenCalledWith('test-USER')
  })
  it('clears expired tokens and expires active sessions', async () => {
    sessionStorage.setItem(
      'cloudwing.auth.v1',
      JSON.stringify({ access_token: 'old', expires_at: '2000-01-01T00:00:00Z' }),
    )
    const session = useSessionStore()
    await session.restore()
    expect(authenticationApi.me).not.toHaveBeenCalled()
    await session.loginDelivery({ account: 'USER', password: 'password', role: 'USER', code: '1234' })
    await vi.advanceTimersByTimeAsync(900000)
    expect(session.identity).toBeNull()
    expect(session.invalidations).toBe(1)
  })
  it('does not fall back to mock identity on API failure', async () => {
    vi.mocked(authenticationApi.login).mockRejectedValue(new Error('Backend unavailable'))
    await expect(useSessionStore().login('ADMIN', 'password', 'image', 'ABCD')).rejects.toThrow(
      'Backend unavailable',
    )
    expect(useSessionStore().identity).toBeNull()
  })
})
