import type { Page } from '@playwright/test'
import type { components } from '../../../src/generated/api'
type S = components['schemas']

export async function installExceptionFixture(page: Page) {
  const now = new Date().toISOString()
  const mission: S['MissionDetail'] = {
    mission_id: '11111111-2222-4333-8444-555555555555',
    order_id: 'CYXD20260902003',
    drone_id: 'MANUAL-DRONE-1',
    agent_id: 'MANUAL-AGENT-1',
    status: 'EN_ROUTE',
    version: 3,
    config_version: 'test',
    created_at: now,
    updated_at: now,
    last_event_sequence: 3,
    target_latitude_deg: 30.501,
    target_longitude_deg: 114.301,
    target_april_tag_id: 7,
    start_command_id: 'start-test',
    is_reconciliation_required: false,
    has_event_gap: false,
  }
  const rows: S['ExceptionSummary'][] = Array.from({ length: 7 }, (_, i) => ({
    exception_id: 'exception-' + (i + 1),
    exception_no: 'ALM-20260910-0000000' + (i + 1),
    type: i === 1 ? 'VISION_FAILURE' : 'LOW_BATTERY',
    severity: 'HIGH',
    status: i === 6 ? 'CLOSED' : 'PENDING',
    title: i === 1 ? '收货节点视觉识别失败' : 'MANUAL-DRONE-1 电量偏低',
    description: '电量 28%（阈值 30%）',
    mission_id: mission.mission_id,
    order_id: mission.order_id,
    drone_id: mission.drone_id,
    agent_id: mission.agent_id,
    is_simulated: true,
    detected_at: now,
    last_seen_at: now,
    condition_resolved_at: null,
    closed_at: i === 6 ? now : null,
    version: 0,
  }))
  const records: S['ExceptionDisposition'][] = []
  const drafts = new Map<string, S['ExceptionDraft']>()
  const posts: { path: string; body: Record<string, unknown>; key?: string }[] = []
  const state = { unavailable: false, aborts: 0, rows, records, posts, mission }
  await page.route('**/api/v1/**', async (route) => {
    const request = route.request(),
      url = new URL(request.url()),
      path = url.pathname.replace('/api/v1', '')
    const send = (json: unknown, status = 200) => route.fulfill({ json, status })
    const fail = (code: string, status = 409) =>
      send({ error_code: code, message: code, request_id: 'exception-test', occurred_at: now }, status)
    if (path === '/missions/' + mission.mission_id) return send(mission)
    if (path === '/missions/' + mission.mission_id + '/track')
      return send([
        {
          track_point_id: 'track-test',
          mission_id: mission.mission_id,
          drone_id: mission.drone_id,
          latitude_deg: 30.5005,
          longitude_deg: 114.3005,
          captured_at: new Date().toISOString(),
          is_simulated: true,
          relative_altitude_m: 28,
        },
      ])
    if (path === '/missions/' + mission.mission_id + '/events') return send([])
    if (path === '/commands/abort-test')
      return send({
        command_id: 'abort-test',
        mission_id: mission.mission_id,
        command_type: 'MISSION_ABORT',
        status: 'CREATED',
        issued_at: now,
        expires_at: now,
        updated_at: now,
      })
    if (!path.startsWith('/exceptions')) return route.fallback()
    if (state.unavailable) return fail('UNAVAILABLE', 503)
    if (path === '/exceptions/stats')
      return send({
        pending: rows.filter((r) => r.status === 'PENDING').length,
        high_priority: rows.filter((r) => r.status !== 'CLOSED').length,
        processing: rows.filter((r) => r.status === 'PROCESSING').length,
        closed_today: rows.filter((r) => r.status === 'CLOSED').length,
        as_of: now,
        timezone: 'Asia/Shanghai',
      })
    if (path === '/exceptions/activity') return send(records.slice(0, 8))
    if (path === '/exceptions') {
      const p = Number(url.searchParams.get('page_no') || 1),
        s = Number(url.searchParams.get('page_size') || 5)
      const found = rows.filter(
        (r) =>
          ['status', 'severity', 'type'].every(
            (k) => !url.searchParams.get(k) || r[k as 'status'] === url.searchParams.get(k),
          ) &&
          (!url.searchParams.get('keyword') ||
            (r.title + r.exception_no + r.mission_id).includes(url.searchParams.get('keyword')!)),
      )
      return send({
        items: found.slice((p - 1) * s, p * s),
        page_no: p,
        page_size: s,
        total: found.length,
        total_pages: Math.ceil(found.length / s),
      })
    }
    const match = path.match(/^\/exceptions\/([^/]+)(?:\/(draft|records|abort))?$/)
    const row = rows.find((r) => r.exception_id === match?.[1])
    if (!row) return fail('NOT_FOUND', 404)
    const draft = drafts.get(row.exception_id) || { method: null, note: '', version: 0, updated_at: null }
    if (request.method() === 'GET')
      return send({
        exception: row,
        risk_description: '电量低于任务预警阈值，请核对任务阶段和现场情况。',
        source_snapshot: {
          source_kind: 'TELEMETRY',
          mission_id: mission.mission_id,
          evidence: { battery_remaining_pct: 28, is_simulated: true },
        },
        context: {
          mission_status: mission.status,
          order_no: mission.order_id,
          station_name: '河源职业技术学院电信实训楼配送站',
          node_name: '河源职业技术学院工商管理学院收货节点',
          drone_name: 'MANUAL-DRONE-1',
          agent_online: true,
          last_heartbeat_at: now,
          telemetry_current: true,
          captured_at: now,
          battery_remaining_pct: 28,
          ground_speed_m_s: 6.2,
          relative_altitude_m: 28,
          latitude_deg: 30.5005,
          longitude_deg: 114.3005,
        },
        draft,
        records: records.filter((r) => r.exception_id === row.exception_id),
        record_count: records.filter((r) => r.exception_id === row.exception_id).length,
      } satisfies S['ExceptionDetail'])
    const body = request.postDataJSON()
    posts.push({ path, body, key: request.headers()['idempotency-key'] })
    if (row.status === 'CLOSED') return fail('EXCEPTION_ALREADY_CLOSED')
    if (match?.[2] === 'draft') {
      if (body.expected_version !== draft.version) return fail('VERSION_CONFLICT')
      const saved = { method: body.method, note: body.note, version: draft.version + 1, updated_at: now }
      drafts.set(row.exception_id, saved)
      return send(saved)
    }
    if (body.expected_version !== row.version) return fail('VERSION_CONFLICT')
    if (!body.confirmed) return fail('CONFIRMATION_REQUIRED', 400)
    row.status = ['RESOLVED', 'FALSE_POSITIVE'].includes(body.method) ? 'CLOSED' : 'PROCESSING'
    row.version++
    row.closed_at = row.status === 'CLOSED' ? now : null
    const record: S['ExceptionDisposition'] = {
      record_id: 'record-' + posts.length,
      exception_id: row.exception_id,
      exception_title: row.title,
      operator_id: 'operator',
      operator_name: '李运营',
      method: body.method || 'REQUEST_ABORT',
      note: body.note || body.reason,
      result_status: row.status,
      command_id: match?.[2] === 'abort' ? 'abort-test' : null,
      created_at: now,
    }
    records.unshift(record)
    drafts.set(row.exception_id, { method: null, note: '', version: draft.version + 1, updated_at: now })
    if (match?.[2] === 'abort') {
      state.aborts++
      return send(
        {
          record,
          command: {
            command_id: 'abort-test',
            mission_id: mission.mission_id,
            command_type: 'MISSION_ABORT',
            status: 'CREATED',
            issued_at: now,
            expires_at: now,
            updated_at: now,
          },
        },
        202,
      )
    }
    return send(record, 201)
  })
  return state
}
