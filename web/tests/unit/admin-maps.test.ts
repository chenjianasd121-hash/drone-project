import { describe, expect, it, vi } from 'vitest'
import { adminLocationScene } from '@/composables/useAdminMaps'
import { loadAdminMapInventory, type AdminMapInventory } from '@/api/admin-maps'

const get = vi.hoisted(() => vi.fn())
vi.mock('@/api/http', () => ({ authenticatedClient: () => ({ GET: get }) }))
const now = '2026-09-10T00:00:00Z'
const inventory: AdminMapInventory = {
  stations: [
    {
      station_id: 's1',
      station_name: 'Campus station',
      latitude_deg: 23.75,
      longitude_deg: 114.73,
      status: 'ENABLED',
      version: 0,
      created_at: now,
      updated_at: now,
    },
  ],
  nodes: [
    {
      node_id: 'n1',
      node_name: 'Campus node',
      station_id: 's1',
      latitude_deg: 23.751,
      longitude_deg: 114.731,
      april_tag_id: 8,
      status: 'DISABLED',
      version: 0,
      created_at: now,
      updated_at: now,
    },
  ],
  drones: [],
  agents: [],
}

describe('administrator geographic data', () => {
  it('uses stored coordinates and associations without inventing a drone', () => {
    const scene = adminLocationScene(inventory)
    expect(scene.markers.map((m) => m.kind)).toEqual(['station', 'node'])
    expect(scene.markers[0]?.latitude).toBe(23.75)
    expect(scene.paths[0]?.points.map((p) => p.id)).toEqual(['s1', 'n1'])
    expect(scene.markers[1]?.stale).toBe(true)
    expect(scene.markers[1]?.detail).toBe('已停用')
  })
  it('never links an unassigned node or renders invalid positions', () => {
    const scene = adminLocationScene({
      ...inventory,
      nodes: [
        { ...inventory.nodes[0]!, node_id: 'unassigned', station_id: null },
        { ...inventory.nodes[0]!, node_id: 'invalid', latitude_deg: NaN },
      ],
    })
    expect(scene.paths).toEqual([])
    expect(scene.markers.map((m) => m.id)).toEqual(['s1', 'unassigned'])
  })
  it('focuses a selected station together with its actual nodes', () => {
    const scene = adminLocationScene(inventory, 'station:s1')
    expect(scene.markers[0]?.selected).toBe(true)
    expect(scene.focus?.some((m) => m.id === 'n1')).toBe(true)
    expect(adminLocationScene().markers).toEqual([])
  })
  it('loads every inventory page and preserves disabled nodes', async () => {
    get.mockImplementation(async (path: string, options: { params: { query: { page_no: number } } }) => ({
      data: {
        items:
          path === '/admin/nodes'
            ? [{ ...inventory.nodes[0]!, node_id: `n${options.params.query.page_no}` }]
            : [],
        total_pages: path === '/admin/nodes' ? 2 : 1,
      },
    }))
    const result = await loadAdminMapInventory(new AbortController().signal)
    expect(result.nodes.map((n) => n.node_id)).toEqual(['n1', 'n2'])
    expect(result.nodes[0]?.status).toBe('DISABLED')
  })
})
