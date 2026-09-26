// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { authenticationApi } from '@/api/auth'
import { configureAuthentication } from '@/api/http'

const user = { user_id: 'db-user', display_name: 'Database user', roles: ['USER'] }
beforeEach(() => vi.stubGlobal('window', { location: { origin: 'http://127.0.0.1:5178' } }))
const failure = (status: number) =>
  Response.json(
    {
      error_code: status === 403 ? 'FORBIDDEN' : 'UNAUTHENTICATED',
      message: 'error',
      request_id: 'r-test',
      occurred_at: new Date().toISOString(),
    },
    { status },
  )
afterEach(() => {
  configureAuthentication(null)
  vi.unstubAllGlobals()
})

describe('HTTP authentication boundary', () => {
  it('uses the configured API path and omits tokens on public login', async () => {
    configureAuthentication('private-token')
    const fetch = vi.fn<(request: Request) => Promise<Response>>(async () =>
      Response.json({
        ...user,
        access_token: 'new-token',
        expires_at: new Date(Date.now() + 60000).toISOString(),
      }),
    )
    vi.stubGlobal('fetch', fetch)
    await authenticationApi.login({ username: 'db-user', password: 'test-password', sms_code: '1234' })
    const request = fetch.mock.calls[0]![0]
    expect(new URL(request.url).pathname).toBe('/api/v1/auth/login')
    expect(request.headers.has('Authorization')).toBe(false)
  })
  it('adds Bearer for me and keeps a normal session on 403', async () => {
    const unauthorized = vi.fn()
    configureAuthentication('token', unauthorized)
    const fetch = vi.fn<(request: Request) => Promise<Response>>(async () => failure(403))
    vi.stubGlobal('fetch', fetch)
    await expect(authenticationApi.me()).rejects.toMatchObject({
      status: 403,
      body: { request_id: 'r-test' },
    })
    expect(fetch.mock.calls[0]![0].headers.get('Authorization')).toBe('Bearer token')
    expect(unauthorized).not.toHaveBeenCalled()
  })
  it('ignores a late 401 from an earlier session even when a token string is reused', async () => {
    const unauthorized = vi.fn()
    configureAuthentication('same-token', unauthorized)
    let finish!: (value: Response) => void
    vi.stubGlobal(
      'fetch',
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            finish = resolve
          }),
      ),
    )
    const pending = authenticationApi.me()
    configureAuthentication('same-token', unauthorized)
    finish(failure(401))
    await expect(pending).rejects.toMatchObject({ status: 401 })
    expect(unauthorized).not.toHaveBeenCalled()
  })
  it('invalidates only once across concurrent 401 responses', async () => {
    const unauthorized = vi.fn(() => configureAuthentication(null))
    configureAuthentication('token', unauthorized)
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => failure(401)),
    )
    await Promise.allSettled([authenticationApi.me(), authenticationApi.me()])
    expect(unauthorized).toHaveBeenCalledTimes(1)
  })
  it('does not turn network errors into success or demo identities', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Connection failed')
      }),
    )
    await expect(
      authenticationApi.login({ username: 'db-user', password: 'test-password' }),
    ).rejects.toMatchObject({ kind: 'network' })
  })
})
