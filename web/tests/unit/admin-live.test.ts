import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const transport = vi.hoisted(() => ({ GET: vi.fn(), POST: vi.fn(), PUT: vi.fn() }))
vi.mock('@/api/http', () => ({ authenticatedClient: () => transport }))

beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('MODE', 'development')
  vi.clearAllMocks()
})
afterEach(() => vi.unstubAllEnvs())

async function client() {
  const { adminApi } = await import('@/api/admin')
  adminApi.setIdentity({ user_id: 'admin-test', display_name: 'Admin', roles: ['ADMIN'] })
  return adminApi
}

describe('administrator live adapter', () => {
  it('uses backend records instead of prototype rows in development', async () => {
    const api = await client()
    transport.GET.mockResolvedValue({ data: { items: [], total: 0 } })
    expect((await api.read('users')).tables[0]).toEqual([])
    expect(transport.GET).toHaveBeenCalledWith('/admin/accounts', expect.anything())
    expect(api.useMock).toBe(false)
  })

  it('submits the selected node rather than the station as the user preference', async () => {
    const api = await client()
    transport.POST.mockResolvedValue({
      data: {
        user_id: 'managed-user',
        username: '13800000000',
        phone: '13800000000',
        display_name: 'Managed',
        is_enabled: true,
        preferred_node_id: 'node-2',
        version: 0,
        created_at: '2026-09-10T00:00:00Z',
        updated_at: '2026-09-10T00:00:00Z',
      },
    })
    const created = await api.create('user-create', {
      f0: 'Managed',
      f1: '13800000000',
      f6: 'station-2 | Station',
      f7: 'node-2 | Node',
      'radio-initial-status': '正常',
    })
    expect(created.id).toBe('managed-user')
    expect(transport.POST).toHaveBeenCalledWith(
      '/admin/accounts',
      expect.objectContaining({
        body: expect.objectContaining({ preferred_node_id: 'node-2', station_id: null }),
      }),
    )
  })

  it('loads live choices and excludes disabled locations or occupied bindings', async () => {
    const api = await client()
    transport.GET.mockImplementation(async (path: string) => ({
      data: {
        items: path.endsWith('/stations')
          ? [
              { station_id: 's1', status: 'ENABLED' },
              { station_id: 's2', status: 'DISABLED' },
            ]
          : path.endsWith('/nodes')
            ? [{ node_id: 'n1', station_id: 's1', status: 'ENABLED' }]
            : path.endsWith('/drones')
              ? [
                  { drone_id: 'd1', agent_id: null },
                  { drone_id: 'd2', agent_id: 'bound' },
                ]
              : [
                  { agent_id: 'a1', drone_id: null },
                  { agent_id: 'a2', drone_id: 'bound' },
                ],
        total: 2,
      },
    }))
    const options = await api.creationOptions()
    expect(options?.stations.map((s) => s.station_id)).toEqual(['s1'])
    expect(options?.nodes[0]?.station_id).toBe('s1')
    expect(options?.drones.map((d) => d.drone_id)).toEqual(['d1'])
    expect(options?.agents.map((a) => a.agent_id)).toEqual(['a1'])
  })

  it('reads saved setting values and versions through the real API', async () => {
    const api = await client()
    transport.GET.mockResolvedValue({
      data: { section: 'delivery', version: 3, values: { max_package_weight_kg: 1.5 } },
    })
    const result = await api.read('settings-delivery')
    expect(result.form.f0).toBe(1.5)
    expect(result.version).toBe(3)
  })
})
