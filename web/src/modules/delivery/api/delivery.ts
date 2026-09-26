import type { components, operations } from '@/generated/api'
import { authenticatedClient } from '@/api/http'

export type Schema = components['schemas']
export type Order = Schema['OrderSummary']
export type OrderDetail = Schema['OrderDetail']
export type Mission = Schema['MissionDetail']
export type OrderQuery = NonNullable<operations['listOrders']['parameters']['query']>
export type MissionQuery = NonNullable<operations['listMissions']['parameters']['query']>

function data<T>(result: { data?: T }): T {
  if (result.data === undefined) throw new Error('服务器响应不完整，请刷新后重试')
  return result.data
}

async function allPages<T>(get: (page: number) => Promise<{ items: T[]; total_pages: number }>) {
  const first = await get(1)
  if (first.total_pages > 100) throw new Error('可选资源过多，请联系运营人员')
  const items = [...first.items]
  for (let page = 2; page <= first.total_pages; page++) items.push(...(await get(page)).items)
  return items
}

export const deliveryApi = {
  async locations(signal?: AbortSignal) {
    const [stations, nodes] = await Promise.all([
      allPages(async (page_no) =>
        data(
          await authenticatedClient().GET('/stations', {
            params: { query: { page_no, page_size: 100 } },
            signal,
          }),
        ),
      ),
      allPages(async (page_no) =>
        data(
          await authenticatedClient().GET('/nodes', {
            params: { query: { page_no, page_size: 100 } },
            signal,
          }),
        ),
      ),
    ])
    return {
      stations: stations.filter((s) => s.status === 'ENABLED'),
      nodes: nodes.filter((n) => n.status === 'ENABLED'),
    }
  },
  async orders(query: OrderQuery = {}, signal?: AbortSignal) {
    return data(
      await authenticatedClient().GET('/orders', {
        params: { query: { page_size: 10, sort_direction: 'desc', ...query } },
        signal,
      }),
    )
  },
  async order(order_id: string, signal?: AbortSignal) {
    const order = data(
      await authenticatedClient().GET('/orders/{order_id}', { params: { path: { order_id } }, signal }),
    )
    if (typeof order.recipient_name !== 'string' || typeof order.package_quantity !== 'number')
      throw new Error('后端尚未返回完整订单详情，请重启更新后的后端')
    return order
  },
  async createOrder(body: Schema['OrderCreateRequest'], key: string) {
    return data(
      await authenticatedClient().POST('/orders', { params: { header: { 'Idempotency-Key': key } }, body }),
    )
  },
  async confirm(order_id: string, body: Schema['OrderActionRequest'], key: string) {
    return data(
      await authenticatedClient().POST('/orders/{order_id}/confirm', {
        params: { path: { order_id }, header: { 'Idempotency-Key': key } },
        body,
      }),
    )
  },
  async cancel(order_id: string, body: Schema['OrderActionRequest'], key: string) {
    return data(
      await authenticatedClient().POST('/orders/{order_id}/cancel', {
        params: { path: { order_id }, header: { 'Idempotency-Key': key } },
        body,
      }),
    )
  },
  async devices(signal?: AbortSignal) {
    const [drones, agents] = await Promise.all([
      allPages(async (page_no) =>
        data(
          await authenticatedClient().GET('/drones', {
            params: { query: { page_no, page_size: 100 } },
            signal,
          }),
        ),
      ),
      allPages(async (page_no) =>
        data(
          await authenticatedClient().GET('/agents', {
            params: { query: { page_no, page_size: 100 } },
            signal,
          }),
        ),
      ),
    ])
    return { drones, agents }
  },
  async assign(body: Schema['MissionCreateRequest'], key: string) {
    return data(
      await authenticatedClient().POST('/missions', { params: { header: { 'Idempotency-Key': key } }, body }),
    )
  },
  async missions(query: MissionQuery = {}, signal?: AbortSignal) {
    return data(
      await authenticatedClient().GET('/missions', {
        params: { query: { page_size: 10, sort_direction: 'desc', ...query } },
        signal,
      }),
    )
  },
  async mission(mission_id: string, signal?: AbortSignal) {
    const mission = data(
      await authenticatedClient().GET('/missions/{mission_id}', { params: { path: { mission_id } }, signal }),
    )
    if (
      typeof mission.has_event_gap !== 'boolean' ||
      typeof mission.is_reconciliation_required !== 'boolean' ||
      !('start_command_id' in mission)
    )
      throw new Error('后端尚未返回完整任务状态，请重启更新后的后端')
    return mission
  },
  async events(mission_id: string, after_sequence = 0, signal?: AbortSignal) {
    return data(
      await authenticatedClient().GET('/missions/{mission_id}/events', {
        params: { path: { mission_id }, query: { after_sequence, limit: 100 } },
        signal,
      }),
    )
  },
  async track(mission: Mission, signal?: AbortSignal) {
    const completed = ['COMPLETED', 'FAILED', 'ABORTED'].includes(mission.status)
    const end = completed ? new Date(mission.updated_at).getTime() : Date.now()
    return data(
      await authenticatedClient().GET('/missions/{mission_id}/track', {
        params: {
          path: { mission_id: mission.mission_id },
          query: {
            from: new Date(end - 900000).toISOString(),
            to: new Date(end).toISOString(),
            limit: 1000,
          },
        },
        signal,
      }),
    )
  },
  async start(mission_id: string, body: Schema['MissionActionRequest'], key: string) {
    return data(
      await authenticatedClient().POST('/missions/{mission_id}/start', {
        params: { path: { mission_id }, header: { 'Idempotency-Key': key } },
        body,
      }),
    )
  },
  async abort(mission_id: string, body: Schema['MissionActionRequest'], key: string) {
    return data(
      await authenticatedClient().POST('/missions/{mission_id}/abort', {
        params: { path: { mission_id }, header: { 'Idempotency-Key': key } },
        body,
      }),
    )
  },
  async command(command_id: string, signal?: AbortSignal) {
    return data(
      await authenticatedClient().GET('/commands/{command_id}', { params: { path: { command_id } }, signal }),
    )
  },
}
