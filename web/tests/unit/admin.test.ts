import { beforeEach, describe, expect, it } from 'vitest'
import { adminApi } from '@/api/admin'
import { ApiError } from '@/api/errors'
import { normalizeTransportError, parseResponse } from '@/api/response'

beforeEach(() => adminApi.resetForTests())
const login = () =>
  adminApi.setIdentity({ user_id: 'test-admin', display_name: 'Test Admin', roles: ['ADMIN'] })

describe('Mock administrator service', () => {
  it('requires an administrator identity at the service boundary', () => {
    expect(() => adminApi.current('users')).toThrow(ApiError)
    expect(() => adminApi.setRegistration(true)).toThrow(ApiError)
    adminApi.setIdentity({ user_id: 'test-user', display_name: 'Test User', roles: ['USER'] })
    expect(() => adminApi.current('users')).toThrow('没有管理权限')
  })
  it('returns copies rather than exposing the mutable dataset', () => {
    login()
    const users = adminApi.current('users')
    users.tables[0][0].values[0] = 'unauthorized mutation'
    expect(adminApi.current('users').tables[0][0].values[0]).toBe('张同学')
  })
  it('provides deterministic complete pages', () => {
    login()
    expect(adminApi.current('users').tables[0]).toHaveLength(30)
    expect(new Set(adminApi.current('users').tables[0].map((row) => row.id)).size).toBe(30)
  })
  it('creates a user, updates statistics and records audit history', async () => {
    login()
    const initial = adminApi.current('users')
    const record = await adminApi.create('user-create', { f0: '测试用户', f1: '13800000000' })
    expect(record.values).toContain('测试用户')
    expect(record.values).toContain(record.id)
    const users = adminApi.current('users')
    expect(users.tables[0]).toHaveLength(initial.tables[0].length + 1)
    expect(users.stats[0]).toBe(initial.stats[0] + 1)
    expect(adminApi.current('logs').tables[0][0].values.join('')).toContain(record.id)
  })
  it('validates create inputs at the service boundary', () => {
    login()
    expect(() => adminApi.create('user-create', { f0: '测试', f1: 'bad' })).toThrow('手机号')
    expect(() =>
      adminApi.create('node-create', { f4: '节点', f8: '地址', f9: '91', f10: '20', f12: '007' }),
    ).toThrow('经纬度')
    expect(() => adminApi.create('roles', {})).toThrow('不允许创建')
  })
  it('prevents disabling an active drone', () => {
    login()
    expect(() => adminApi.setEnabled('drones', ['UAV-01'], false)).toThrow('执行任务')
    expect(adminApi.current('drones').tables[0][0].disabled).toBe(false)
  })
  it('updates enabled state without deleting a record', () => {
    login()
    adminApi.setEnabled('users', ['USR-0002'], false)
    expect(adminApi.current('users').tables[0][1].values).toContain('已停用')
    adminApi.setEnabled('users', ['USR-0002'], true)
    expect(adminApi.current('users').tables[0][1].values).toContain('正常')
    expect(adminApi.current('users').tables[0]).toHaveLength(30)
  })
  it('validates versions and locked safety settings', () => {
    login()
    const snapshot = adminApi.current('settings-security')
    expect(() =>
      adminApi.save('settings-security', { ...snapshot.form, f19: false }, snapshot.version),
    ).toThrow('锁定')
    adminApi.save('settings-security', snapshot.form, snapshot.version)
    expect(() => adminApi.save('settings-security', snapshot.form, snapshot.version)).toThrow('配置已变化')
  })
  it('retains shared settings on logout, resets on a new runtime', () => {
    login()
    adminApi.setRegistration(true)
    adminApi.logout()
    expect(adminApi.getRegistration()).toBe(true)
    login()
    expect(adminApi.getRegistration()).toBe(true)
    adminApi.resetForTests()
    expect(adminApi.getRegistration()).toBe(false)
    expect(() => adminApi.register()).toThrow('未开放注册')
  })
  it('does not mutate an application if account creation conflicts', () => {
    login()
    const existingId = adminApi.current('operators').tables[0][0].id
    expect(() => adminApi.review('APP-20260903-001', true, { f0: existingId })).toThrow('运营账号已存在')
    expect(adminApi.current('applications').tables[0][0].values).toContain('待审核')
  })
  it('rejects duplicate reviews', () => {
    login()
    adminApi.review('APP-20260903-001', true, { f0: 'OP-TEST' })
    expect(() => adminApi.review('APP-20260903-001', true, { f0: 'OP-TEST' })).toThrow('已经处理')
    expect(adminApi.current('operators').tables[0][0].id).toBe('OP-TEST')
  })
  it('ignores an earlier session response after logout and login', async () => {
    login()
    const pending = adminApi.read('users')
    adminApi.logout()
    login()
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
  })
  it('supports deterministic failures and cancellation', async () => {
    login()
    adminApi.simulateFailure(409)
    await expect(adminApi.read('users')).rejects.toMatchObject({ status: 409 })
    const abort = new AbortController()
    const pending = adminApi.read('users', abort.signal)
    abort.abort()
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
    await expect(adminApi.read('users')).resolves.toHaveProperty('tables')
  })
})
describe('shared response semantics', () => {
  it('returns success and paging objects without an extra envelope', async () => {
    const result = { items: [], page_no: 1, page_size: 20, total: 0, total_pages: 0 }
    await expect(parseResponse(Response.json(result))).resolves.toEqual(result)
  })
  it('accepts no-content and does not turn acceptance into flight completion', async () => {
    await expect(parseResponse(new Response(null, { status: 204 }))).resolves.toBeUndefined()
    await expect(
      parseResponse(Response.json({ status: 'CREATED', command_id: 'c1' }, { status: 202 })),
    ).resolves.toEqual({ status: 'CREATED', command_id: 'c1' })
  })
  it('preserves structured errors and safely handles HTML errors', async () => {
    await expect(
      parseResponse(
        Response.json(
          { error_code: 'FORBIDDEN', message: '禁止', request_id: 'r1', occurred_at: '2026-09-08T02:00:00Z' },
          { status: 403 },
        ),
      ),
    ).rejects.toMatchObject({ status: 403, body: { request_id: 'r1' } })
    await expect(
      parseResponse(new Response('<html>private stack trace</html>', { status: 502 })),
    ).rejects.toThrow('服务暂时不可用')
  })
  it('separates cancellation, timeout and network failures', () => {
    expect(normalizeTransportError(new DOMException('', 'AbortError'))).toHaveProperty('kind', 'cancelled')
    expect(normalizeTransportError(new DOMException('', 'TimeoutError'))).toHaveProperty('kind', 'timeout')
    expect(normalizeTransportError(new TypeError('fetch'))).toHaveProperty('kind', 'network')
  })
})
