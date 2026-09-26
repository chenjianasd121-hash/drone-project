import type { Page } from '@playwright/test'
import type { components } from '../../../src/generated/api'
type S = components['schemas']

// Test-only HTTP transport, never imported by the application or live acceptance script.
export async function installDeliveryFixture(page: Page, roleOf: (id: string) => string | undefined) {
  const now = new Date().toISOString()
  const station: S['DeliveryStation'] = {
    station_id: 'STATION-001',
    station_name: '学校配送服务站',
    latitude_deg: 30.5,
    longitude_deg: 114.3,
    status: 'ENABLED',
  }
  const node: S['DeliveryNode'] = {
    node_id: 'NODE-001',
    node_name: '宿舍区智能收货垫',
    latitude_deg: 30.501,
    longitude_deg: 114.301,
    april_tag_id: 7,
    status: 'ENABLED',
  }
  const orders: S['OrderDetail'][] = ['CREATED', 'CONFIRMED', 'DELIVERING', 'COMPLETED'].map((status, i) => ({
    order_id: ['CYXD20260902001', 'CYXD20260902002', 'CYXD20260902003', 'CYXD20260831012'][i]!,
    order_no: ['CYXD20260902001', 'CYXD20260902002', 'CYXD20260902003', 'CYXD20260831012'][i]!,
    user_id: '13800000001',
    station_id: station.station_id,
    node_id: node.node_id,
    status: status as S['OrderStatus'],
    version: i,
    created_at: now,
    updated_at: now,
    active_mission_id: null,
    recipient_name: '测试收件人',
    recipient_phone: '13800000001',
    package_name: '测试包裹',
    package_type: '日用品',
    package_quantity: 1,
    package_weight_kg: 0.1,
    remark: null,
  }))
  const missions: S['MissionDetail'][] = []
  let sequence = 0
  const drone: S['DroneSummary'] = {
    drone_id: 'SIM-DRONE-1',
    drone_name: 'SIM-DRONE-1',
    agent_id: 'SIM-AGENT-1',
    status: 'AVAILABLE',
    flight_controller_type: 'SimulatedFlightController',
    is_online: true,
    is_busy: false,
    can_assign: true,
  }
  const agent: S['AgentSummary'] = {
    agent_id: 'SIM-AGENT-1',
    drone_id: drone.drone_id,
    agent_version: 'test',
    status: 'ONLINE',
    is_online: true,
    is_busy: false,
    can_assign: true,
    config_version: 'test-v1',
    last_heartbeat_at: now,
  }
  await page.route('**/api/v1/**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const path = url.pathname.replace('/api/v1', '')
    if (path.startsWith('/auth/')) return route.fallback()
    const id = request.headers().authorization?.replace('Bearer ui-test-', '') || ''
    const role = roleOf(id)
    const send = (json: unknown, status = 200) => route.fulfill({ status, json })
    const fail = (status: number, error_code: string) =>
      send({ error_code, message: error_code, request_id: 'delivery-ui-test', occurred_at: now }, status)
    if (!role) return fail(401, 'UNAUTHENTICATED')
    const paged = <T>(items: T[]) => {
      const page_no = Number(url.searchParams.get('page_no') || 1),
        page_size = Number(url.searchParams.get('page_size') || 10)
      return {
        items: items.slice((page_no - 1) * page_size, page_no * page_size),
        page_no,
        page_size,
        total: items.length,
        total_pages: Math.ceil(items.length / page_size),
      }
    }
    if (path === '/stations') return send(paged([station]))
    if (path === '/nodes') return send(paged([node]))
    if (path === '/drones') return send(paged([drone]))
    if (path === '/agents') return send(paged([agent]))
    if (path === '/exceptions') return send(paged([]))
    if (path === '/exceptions/stats') return send({ pending: 0, high_priority: 0, processing: 0, closed_today: 0, as_of: now, timezone: 'Asia/Shanghai' })
    if (path === '/exceptions/activity') return send([])
    if (path === '/orders' && request.method() === 'POST') {
      const input = request.postDataJSON() as S['OrderCreateRequest']
      const order: S['OrderDetail'] = {
        ...input,
        order_id: `created-${++sequence}`,
        order_no: `CW-created-${sequence}`,
        user_id: id,
        status: 'CREATED',
        version: 0,
        created_at: now,
        updated_at: now,
        active_mission_id: null,
      }
      orders.unshift(order)
      return send(order, 201)
    }
    if (path === '/orders') {
      const keyword = url.searchParams.get('keyword') || '',
        status = url.searchParams.get('status')
      return send(
        paged(
          orders.filter(
            (o) =>
              (role !== 'USER' || o.user_id === id) &&
              (!status || o.status === status) &&
              `${o.order_no} ${o.node_id} ${o.station_id}`.includes(keyword),
          ),
        ),
      )
    }
    const match = path.match(/^\/orders\/([^/]+)(?:\/(confirm|cancel))?$/)
    if (match) {
      const order = orders.find((o) => o.order_id === match[1])
      if (!order || (role === 'USER' && order.user_id !== id)) return fail(404, 'NOT_FOUND')
      if (match[2]) {
        if (match[2] === 'confirm' && role !== 'OPERATOR') return fail(403, 'FORBIDDEN')
        const body = request.postDataJSON() as S['OrderActionRequest']
        if (body.expected_version !== order.version) return fail(409, 'VERSION_CONFLICT')
        order.status = match[2] === 'confirm' ? 'CONFIRMED' : 'CANCELLED'
        order.version++
      }
      return send(order)
    }
    if (path === '/missions' && request.method() === 'POST') {
      const body = request.postDataJSON() as S['MissionCreateRequest']
      const order = orders.find((o) => o.order_id === body.order_id)
      if (!order || order.status !== 'CONFIRMED') return fail(409, 'STATE_TRANSITION_NOT_ALLOWED')
      const mission: S['MissionDetail'] = {
        mission_id: `mission-${++sequence}`,
        order_id: order.order_id,
        drone_id: drone.drone_id,
        agent_id: agent.agent_id,
        status: 'ASSIGNED',
        target_latitude_deg: node.latitude_deg,
        target_longitude_deg: node.longitude_deg,
        target_april_tag_id: node.april_tag_id,
        config_version: 'test-v1',
        last_event_sequence: 0,
        version: 1,
        created_at: now,
        updated_at: now,
        start_command_id: null,
        has_event_gap: false,
        is_reconciliation_required: false,
      }
      missions.unshift(mission)
      order.active_mission_id = mission.mission_id
      order.status = 'DISPATCHING'
      order.version++
      drone.active_mission_id = agent.active_mission_id = mission.mission_id
      drone.can_assign = agent.can_assign = false
      drone.is_busy = agent.is_busy = true
      drone.status = 'ASSIGNED'
      return send(mission, 201)
    }
    if (path === '/missions')
      return send(
        paged(
          missions.filter(
            (m) => !url.searchParams.get('status') || m.status === url.searchParams.get('status'),
          ),
        ),
      )
    const missionMatch = path.match(/^\/missions\/([^/]+)(?:\/(events|start|track))?$/)
    if (missionMatch) {
      const mission = missions.find((m) => m.mission_id === missionMatch[1])
      if (!mission) return fail(404, 'NOT_FOUND')
      if (missionMatch[2] === 'events' || missionMatch[2] === 'track') return send([])
      return send(mission)
    }
    return fail(404, 'NOT_FOUND')
  })
}
