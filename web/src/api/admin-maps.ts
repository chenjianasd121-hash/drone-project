import { authenticatedClient } from './http'
import type { components } from '@/generated/api'

type S = components['schemas']
export interface AdminMapInventory {
  stations: S['AdminStationSummary'][]
  nodes: S['AdminNodeSummary'][]
  drones: S['AdminDroneSummary'][]
  agents: S['AdminAgentSummary'][]
}

async function allPages<T>(load: (page: number) => Promise<{ data?: { items: T[]; total_pages: number } }>) {
  const items: T[] = []
  for (let page = 1; page <= 100; page++) {
    const result = (await load(page)).data
    if (!result) throw new Error('地图数据响应不完整')
    items.push(...result.items)
    if (page >= result.total_pages) return items
  }
  throw new Error('地图点位数量超过加载上限，请缩小查询范围')
}

export async function loadAdminMapInventory(signal: AbortSignal): Promise<AdminMapInventory> {
  const client = authenticatedClient()
  const query = (page_no: number) => ({ page_no, page_size: 100 })
  const [stations, nodes, drones, agents] = await Promise.all([
    allPages((page) => client.GET('/admin/stations', { params: { query: query(page) }, signal })),
    allPages((page) => client.GET('/admin/nodes', { params: { query: query(page) }, signal })),
    allPages((page) => client.GET('/admin/drones', { params: { query: query(page) }, signal })),
    allPages((page) => client.GET('/admin/agents', { params: { query: query(page) }, signal })),
  ])
  return { stations, nodes, drones, agents }
}
