import type { components } from '@/generated/api'
import { mockAdmin } from '@/mocks/services/admin'
import type { FormValues, PageSnapshot, PrototypeRow } from '@/types/prototype'
import { authenticatedClient } from './http'

type Schema = components['schemas']
type SettingSection = Schema['AdminSetting']['section']

const useMock = import.meta.env.MODE === 'test'
const snapshots = new Map<string, PageSnapshot>()
const versions = new Map<string, number>()
const stationNames = new Map<string, string>()
const droneNames = new Map<string, string>()
let registrationAllowed = false
const liveListPages = new Set([
  'overview',
  'users',
  'operators',
  'applications',
  'roles',
  'drones',
  'agents',
  'stations',
  'nodes',
  'missions',
  'logs',
  'settings-status',
])

function fromSettingValues(section: SettingSection, raw: unknown): FormValues {
  const values = { ...((raw ?? {}) as FormValues) }
  if (section === 'security' && 'registration_allowed' in values) {
    values.registrationAllowed = Boolean(values.registration_allowed)
    delete values.registration_allowed
  }
  if (section === 'delivery' && 'max_package_weight_kg' in values) {
    values.f0 = values.max_package_weight_kg
    delete values.max_package_weight_kg
  }
  return values
}

function toSettingValues(section: SettingSection, form: FormValues): Record<string, never> {
  const values: Record<string, unknown> = { ...form }
  if (section === 'security') {
    values.registration_allowed = Boolean(values.registrationAllowed)
    delete values.registrationAllowed
  }
  if (section === 'delivery') {
    values.max_package_weight_kg = Number(values.f0)
    delete values.f0
  }
  return values as Record<string, never>
}

function data<T>(result: { data?: T }): T {
  if (result.data === undefined) throw new Error('服务器响应不完整，请刷新后重试')
  return result.data
}

function text(value: unknown, fallback = '—') {
  if (value === null || value === undefined || value === '') return fallback
  return String(value)
}

function dateTime(value: string | null | undefined) {
  return value ? value.replace('T', ' ').replace('Z', '').slice(0, 19) : '—'
}

function phone(value: string | null | undefined) {
  return value?.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2') || '—'
}

function row(id: string, values: unknown[], disabled = false, busy = false, variant = 0): PrototypeRow {
  const normalized = values.map((value) => text(value))
  return { id, variant, values: normalized, search: normalized.join(' '), disabled, busy }
}

function remember(id: string, version: number) {
  versions.set(id, version)
}

function page(id: string, tables: PrototypeRow[][], stats: number[] = [], form?: FormValues, version = 0) {
  const fixture = mockAdmin.current(id)
  const result: PageSnapshot = {
    tables,
    stats,
    form: form ? { ...fixture.form, ...form } : fixture.form,
    version,
  }
  snapshots.set(id, structuredClone(result))
  return result
}

function status(value: string) {
  const labels: Record<string, string> = {
    ENABLED: '已启用',
    DISABLED: '已停用',
    PENDING: '待审核',
    APPROVED: '已通过',
    REJECTED: '已拒绝',
    IDLE: '空闲',
    RESERVED: '已预留',
    EXECUTING: '执行中',
    ONLINE: '在线',
    OFFLINE: '离线',
    ERROR: '异常',
    CREATED: '已创建',
    STARTING: '启动中',
    COMPLETED: '已完成',
    FAILED: '失败',
    ABORTED: '已中止',
    UP: '正常',
    DOWN: '异常',
    DEFERRED: '本阶段延期',
  }
  return labels[value] || value
}

function accountRow(item: Schema['AdminAccountSummary'], operator: boolean) {
  remember(item.user_id, item.version)
  if (operator)
    return row(
      item.user_id,
      [
        item.display_name,
        item.user_id,
        item.username,
        phone(item.phone),
        item.station_id,
        '订单调度',
        '任务查看',
        '异常处置',
        item.is_enabled ? '正常' : '已停用',
        dateTime(item.updated_at),
        dateTime(item.created_at),
        '查看',
        '编辑',
        '固定角色',
        '更多',
      ],
      !item.is_enabled,
    )
  return row(
    item.user_id,
    [
      item.display_name,
      item.user_id,
      phone(item.phone),
      item.preferred_node_id,
      '—',
      '—',
      item.is_enabled ? '正常' : '已停用',
      dateTime(item.updated_at),
      dateTime(item.created_at),
      '查看',
      '编辑',
    ],
    !item.is_enabled,
  )
}

function droneRow(item: Schema['AdminDroneSummary']) {
  remember(item.drone_id, item.version)
  droneNames.set(item.drone_id, item.drone_name)
  const station = text(item.station_id && stationNames.get(item.station_id), text(item.station_id))
  return row(
    item.drone_id,
    [
      item.drone_id,
      item.device_source === 'SIMULATION' ? '模拟' : '实机',
      `${text(item.model)} / ${text(item.serial_number)}`,
      station,
      station,
      item.agent_id,
      item.is_online ? '在线' : '离线',
      item.active_mission_id ? '执行中' : status(item.status),
      '—',
      item.is_enabled ? '正常' : '已停用',
      '—',
      '查看',
      '编辑',
      '维护记录',
      '⋮',
    ],
    !item.is_enabled,
    Boolean(item.active_mission_id),
  )
}

function agentRow(item: Schema['AdminAgentSummary']) {
  remember(item.agent_id, item.version)
  return row(
    item.agent_id,
    [
      item.agent_id,
      item.agent_name,
      item.agent_identifier,
      item.agent_type === 'REAL' ? '真实 Agent' : '模拟 Agent',
      item.agent_type === 'REAL' ? '实机' : '模拟',
      item.drone_id,
      text(item.drone_id && droneNames.get(item.drone_id)),
      item.agent_version,
      item.config_version,
      item.is_online ? '在线' : '离线',
      item.is_healthy ? '正常' : '待检查',
      dateTime(item.last_heartbeat_at),
      '查看',
      '编辑',
      '服务状态',
      '⋮',
    ],
    !item.is_enabled,
    Boolean(item.active_mission_id),
  )
}

function stationRow(item: Schema['AdminStationSummary']) {
  remember(item.station_id, item.version)
  stationNames.set(item.station_id, item.station_name)
  return row(
    item.station_id,
    [
      item.station_name,
      item.station_id,
      `${item.latitude_deg}，${item.longitude_deg}`,
      '配送站',
      '主数据',
      '—',
      '—',
      '—',
      '—',
      '—',
      '—',
      item.status === 'ENABLED' ? '正常运营' : '已停用',
      dateTime(item.updated_at),
      '查看',
      '编辑',
      '资源配置',
      '⋮',
    ],
    item.status !== 'ENABLED',
  )
}

function nodeRow(item: Schema['AdminNodeSummary']) {
  remember(item.node_id, item.version)
  return row(
    item.node_id,
    [
      item.node_name,
      item.node_id,
      item.location_description,
      text(item.node_type, '固定节点'),
      item.station_id ? stationNames.get(item.station_id) || item.station_id : '待关联配送站',
      `${item.latitude_deg}，${item.longitude_deg}`,
      `TAG-${String(item.april_tag_id).padStart(3, '0')}`,
      item.area_length_mm && item.area_width_mm ? `${item.area_length_mm} × ${item.area_width_mm} mm` : '—',
      '受控投放区',
      item.status === 'ENABLED' ? '已启用' : '未启用',
      item.status === 'ENABLED' ? '配置完整' : '待检查',
      '查看',
      '编辑',
      '配置核验',
      '⋮',
    ],
    item.status !== 'ENABLED',
  )
}

async function readLive(id: string, signal?: AbortSignal): Promise<PageSnapshot> {
  const client = authenticatedClient()
  if (id === 'overview') {
    const item = data(await client.GET('/admin/overview', { signal }))
    return page(
      id,
      [[], []],
      [
        item.user_count + item.operator_count,
        item.station_count + item.node_count,
        item.drone_count + item.agent_count,
        item.mission_count,
        item.audit_count,
        0,
        0,
      ],
    )
  }
  if (id === 'users' || id === 'operators') {
    const operator = id === 'operators'
    const result = data(
      await client.GET('/admin/accounts', {
        params: {
          query: {
            page_no: 1,
            page_size: 100,
            sort_by: 'created_at',
            sort_direction: 'desc',
            role: operator ? 'OPERATOR' : 'USER',
          },
        },
        signal,
      }),
    )
    const enabled = result.items.filter((item) => item.is_enabled).length
    const today = new Date().toISOString().slice(0, 10)
    const createdToday = result.items.filter((item) => item.created_at.slice(0, 10) === today).length
    const pending = operator
      ? data(
          await client.GET('/admin/operator-applications', {
            params: { query: { page_no: 1, page_size: 1, status: 'PENDING' } },
            signal,
          }),
        ).total
      : createdToday
    return page(
      id,
      [result.items.map((item) => accountRow(item, operator))],
      [result.total, enabled, pending, result.total - enabled],
    )
  }
  if (id === 'applications') {
    const result = data(
      await client.GET('/admin/operator-applications', {
        params: { query: { page_no: 1, page_size: 100, sort_by: 'created_at', sort_direction: 'desc' } },
        signal,
      }),
    )
    const rows = result.items.map((item) => {
      remember(item.application_id, item.version)
      return row(
        item.application_id,
        [
          item.applicant_name,
          item.application_id,
          phone(item.phone),
          stationNames.get(item.station_id) || item.station_id,
          '1234',
          item.invitation_code_verified ? '已验证' : '未验证',
          item.statement,
          dateTime(item.created_at),
          status(item.status),
          text(item.review_reason),
          item.status === 'PENDING' ? '审核' : '查看',
          '查看',
        ],
        item.status !== 'PENDING',
      )
    })
    const count = (value: string) => result.items.filter((item) => item.status === value).length
    return page(id, [rows], [result.total, count('APPROVED'), count('PENDING'), count('REJECTED')])
  }
  if (id === 'roles') {
    const result = data(await client.GET('/admin/roles', { signal }))
    const selected = result.items.find((item) => item.role === 'OPERATOR') || result.items[0]
    const rows = (selected?.permissions || []).map((permission, index) =>
      row(`${selected.role}-${index}`, [permission, '固定授权'], false, false, index),
    )
    return page(id, [rows, []])
  }
  if (id === 'drones') {
    const result = data(
      await client.GET('/admin/drones', {
        params: { query: { page_no: 1, page_size: 100, sort_by: 'created_at', sort_direction: 'desc' } },
        signal,
      }),
    )
    const online = result.items.filter((item) => item.is_online).length
    const busy = result.items.filter((item) => item.active_mission_id).length
    const abnormal = result.items.filter((item) => !item.is_enabled || item.status === 'MAINTENANCE').length
    return page(id, [result.items.map(droneRow), []], [result.total, online, busy, abnormal])
  }
  if (id === 'agents') {
    const result = data(
      await client.GET('/admin/agents', {
        params: { query: { page_no: 1, page_size: 100, sort_by: 'created_at', sort_direction: 'desc' } },
        signal,
      }),
    )
    return page(
      id,
      [result.items.map(agentRow)],
      [
        result.total,
        result.items.filter((item) => item.is_online).length,
        0,
        result.items.filter((item) => !item.is_healthy || item.is_reconciliation_required).length,
      ],
    )
  }
  if (id === 'stations') {
    const result = data(
      await client.GET('/admin/stations', {
        params: { query: { page_no: 1, page_size: 100, sort_by: 'station_name', sort_direction: 'asc' } },
        signal,
      }),
    )
    const rows = result.items.map(stationRow)
    return page(
      id,
      [rows],
      [result.total, result.items.filter((item) => item.status === 'ENABLED').length, 0, 0],
    )
  }
  if (id === 'nodes') {
    const result = data(
      await client.GET('/admin/nodes', {
        params: { query: { page_no: 1, page_size: 100, sort_by: 'node_name', sort_direction: 'asc' } },
        signal,
      }),
    )
    return page(
      id,
      [result.items.map(nodeRow)],
      [
        result.total,
        result.items.filter((item) => item.status === 'ENABLED').length,
        result.items.filter((item) => item.status !== 'ENABLED').length,
        result.items.filter((item) => Number.isInteger(item.april_tag_id)).length,
      ],
    )
  }
  if (id === 'missions') {
    const result = data(
      await client.GET('/admin/missions', {
        params: { query: { page_no: 1, page_size: 100, sort_by: 'created_at', sort_direction: 'desc' } },
        signal,
      }),
    )
    const rows = result.items.map((item) =>
      row(
        item.mission_id,
        [
          item.mission_id,
          '—',
          item.order_id,
          '—',
          '—',
          '→',
          `TAG-${item.target_april_tag_id}`,
          item.drone_id,
          item.agent_id,
          status(item.status),
          '—',
          status(item.status),
          '—',
          dateTime(item.created_at),
          dateTime(item.updated_at),
          '查看',
          '事件记录',
          '实时监控已延期',
        ],
        false,
        ['STARTING', 'EXECUTING'].includes(item.status),
      ),
    )
    return page(id, [rows, []])
  }
  if (id === 'logs') {
    const result = data(
      await client.GET('/admin/audit-logs', {
        params: { query: { page_no: 1, page_size: 100, sort_by: 'occurred_at', sort_direction: 'desc' } },
        signal,
      }),
    )
    const rows = result.items.map((item) =>
      row(item.audit_id, [
        dateTime(item.occurred_at),
        item.level,
        item.action,
        item.module,
        text(item.details, item.action),
        item.target_id,
        item.actor_id,
        item.source_ip,
        item.result,
        '详情',
      ]),
    )
    const today = new Date().toISOString().slice(0, 10)
    const contains = (word: string) => result.items.filter((item) => item.action.includes(word)).length
    return page(
      id,
      [rows],
      [
        result.items.filter((item) => item.occurred_at.startsWith(today)).length,
        contains('LOGIN'),
        contains('ROLE'),
        result.items.filter((item) => item.level !== 'INFO').length,
        contains('DRONE') + contains('AGENT'),
      ],
    )
  }
  if (id.startsWith('settings-') && id !== 'settings-status') {
    const section = id.slice('settings-'.length) as SettingSection
    const result = data(
      await client.GET('/admin/settings/{section}', {
        params: { path: { section } },
        signal,
      }),
    )
    const values = fromSettingValues(section, result.values)
    if (section === 'security') registrationAllowed = Boolean(values.registrationAllowed)
    return page(id, mockAdmin.current(id).tables, [], values, result.version)
  }
  if (id === 'settings-status') {
    const result = data(await client.GET('/admin/system-status', { signal }))
    const rows = result.items.map((item) =>
      row(item.component, [
        item.component,
        item.description,
        status(item.status),
        '—',
        dateTime(item.checked_at),
      ]),
    )
    return page(id, [rows, [], [], []])
  }
  if (id === 'agent-health') {
    const fixture = mockAdmin.current(id)
    return page(id, [
      fixture.tables[0].map((item) => ({
        ...item,
        values: item.values.map((value) => (value === '未检查' ? '本阶段延期' : value)),
      })),
    ])
  }
  return page(id, mockAdmin.current(id).tables)
}

function nullable(value: unknown) {
  const normalized = String(value ?? '').trim()
  return !normalized || /^(—|暂无|暂不|请选择|请先)/.test(normalized) ? null : normalized
}

function selectedId(value: unknown) {
  const normalized = nullable(value)
  return normalized?.split('|')[0].trim() || null
}

async function stationId(value: unknown) {
  const selected = selectedId(value)
  if (!selected) return null
  if (stationNames.has(selected)) return selected
  const cached = [...stationNames.entries()].find(([, name]) => name === selected)?.[0]
  if (cached) return cached
  const result = data(
    await authenticatedClient().GET('/admin/stations', {
      params: { query: { page_no: 1, page_size: 100, sort_by: 'station_name', sort_direction: 'asc' } },
    }),
  )
  result.items.forEach((item) => stationNames.set(item.station_id, item.station_name))
  return (
    [...stationNames.entries()].find(([id, name]) => id === selected || name === selected)?.[0] || selected
  )
}

async function createLive(id: string, values: FormValues) {
  const client = authenticatedClient()
  if (id === 'user-create') {
    const item = data(
      await client.POST('/admin/accounts', {
        params: { header: { 'Idempotency-Key': crypto.randomUUID() } },
        body: {
          display_name: String(values.f0).trim(),
          phone: String(values.f1).trim(),
          role: 'USER',
          preferred_node_id: selectedId(values.f7),
          station_id: null,
          is_enabled: String(values['radio-initial-status']) !== '暂不启用',
          reason: String(values.f13 || '管理员页面创建普通用户').trim(),
        },
      }),
    )
    return accountRow(item, false)
  }
  if (id === 'drone-create') {
    const source = String(values['radio-device-type']).includes('模拟') ? 'SIMULATION' : 'HARDWARE'
    const selectedStation = await stationId(values.f6)
    const item = data(
      await client.POST('/admin/drones', {
        params: { header: { 'Idempotency-Key': crypto.randomUUID() } },
        body: {
          drone_name: String(values.f1).trim(),
          serial_number: String(values.f2).trim(),
          model: String(values.f3).trim(),
          flight_controller_type:
            source === 'SIMULATION' ? 'SimulatedFlightController' : 'HardwareFlightController',
          device_source: source,
          station_id: selectedStation,
          agent_id: selectedId(values.f7),
          max_payload_kg: Number(values.f8),
          endurance_minutes: Number(values.f9),
          max_range_km: Number(values.f10),
          business_purpose: nullable(values.f11),
          remark: nullable(values.f18),
          is_enabled: false,
        },
      }),
    )
    return droneRow(item)
  }
  if (id === 'agent-create') {
    const item = data(
      await client.POST('/admin/agents', {
        params: { header: { 'Idempotency-Key': crypto.randomUUID() } },
        body: {
          agent_name: String(values.f1).trim(),
          agent_identifier: String(values.f2).trim(),
          agent_type: 'SIMULATION',
          drone_id: values['radio-binding'] === 'now' ? selectedId(values.f7) : null,
          agent_version: String(values.f3).trim(),
          config_version: String(values.f4).trim(),
          protocol: String(values.f5).trim(),
          remark: nullable(values.f19),
          is_enabled: false,
        },
      }),
    )
    return agentRow(item)
  }
  if (id === 'node-create') {
    const tag = Number(String(values.f12).match(/\d+/)?.[0])
    const selectedStation = await stationId(values.f1)
    const item = data(
      await client.POST('/admin/nodes', {
        params: { header: { 'Idempotency-Key': crypto.randomUUID() } },
        body: {
          station_id: selectedStation || '',
          node_name: String(values.f4).trim(),
          latitude_deg: Number(values.f9),
          longitude_deg: Number(values.f10),
          april_tag_id: tag,
          status: 'DISABLED',
          location_description: nullable(values.f8),
          node_type: nullable(values['radio-node-type']),
          area_length_mm: Number(values.f17),
          area_width_mm: Number(values.f18),
          max_payload_kg: Number(values.f19),
          safety_radius_m: Number(values.f20),
          remark: nullable(values.f23),
        },
      }),
    )
    return nodeRow(item)
  }
  throw new Error('当前页面不允许创建记录')
}

async function setEnabledLive(parent: string, ids: string[], enabled: boolean) {
  const client = authenticatedClient()
  for (const id of ids) {
    const expected_version = versions.get(id)
    if (expected_version === undefined) throw new Error('数据版本缺失，请刷新列表后重试')
    const header = { 'Idempotency-Key': crypto.randomUUID() }
    const body = { enabled, reason: `管理员${enabled ? '启用' : '停用'}${id}`, expected_version }
    let updated: { version: number }
    if (parent === 'users')
      updated = data(
        await client.POST('/admin/accounts/{user_id}/status', {
          params: { path: { user_id: id }, header },
          body,
        }),
      )
    else if (parent === 'drones')
      updated = data(
        await client.POST('/admin/drones/{drone_id}/status', {
          params: { path: { drone_id: id }, header },
          body,
        }),
      )
    else if (parent === 'agents')
      updated = data(
        await client.POST('/admin/agents/{agent_id}/status', {
          params: { path: { agent_id: id }, header },
          body,
        }),
      )
    else if (parent === 'nodes')
      updated = data(
        await client.POST('/admin/nodes/{node_id}/status', {
          params: { path: { node_id: id }, header },
          body,
        }),
      )
    else if (parent === 'stations')
      updated = data(
        await client.POST('/admin/stations/{station_id}/status', {
          params: { path: { station_id: id }, header },
          body,
        }),
      )
    else throw new Error('当前资源不支持状态变更')
    versions.set(id, updated.version)
  }
}

async function reviewLive(id: string, accepted: boolean, values: FormValues) {
  const expected_version = versions.get(id)
  if (expected_version === undefined) throw new Error('申请版本缺失，请刷新列表后重试')
  const item = data(
    await authenticatedClient().POST('/admin/operator-applications/{application_id}/review', {
      params: { path: { application_id: id }, header: { 'Idempotency-Key': crypto.randomUUID() } },
      body: {
        accepted,
        reason: String(values.f13 || (accepted ? '管理员审核通过' : '管理员审核拒绝')).trim(),
        expected_version,
      },
    }),
  )
  remember(item.application_id, item.version)
}

async function saveLive(id: string, values: FormValues, version: number) {
  const section = id.slice('settings-'.length) as SettingSection
  const result = data(
    await authenticatedClient().PUT('/admin/settings/{section}', {
      params: { path: { section } },
      body: {
        values: toSettingValues(section, values),
        reason: `管理员保存${section}设置`,
        expected_version: version,
      },
    }),
  )
  if (section === 'security') registrationAllowed = Boolean(values.registrationAllowed)
  return page(id, mockAdmin.current(id).tables, [], fromSettingValues(section, result.values), result.version)
}

export const adminApi = {
  useMock,
  async creationOptions(signal?: AbortSignal) {
    if (useMock) return null
    const client = authenticatedClient()
    const [stations, nodes, drones, agents] = await Promise.all([
      client.GET('/admin/stations', { params: { query: { page_size: 100 } }, signal }),
      client.GET('/admin/nodes', { params: { query: { page_size: 100 } }, signal }),
      client.GET('/admin/drones', { params: { query: { page_size: 100 } }, signal }),
      client.GET('/admin/agents', { params: { query: { page_size: 100 } }, signal }),
    ])
    return {
      stations: data(stations).items.filter((item) => item.status === 'ENABLED'),
      nodes: data(nodes).items.filter((item) => item.status === 'ENABLED'),
      drones: data(drones).items.filter((item) => !item.agent_id && !item.active_mission_id),
      agents: data(agents).items.filter((item) => !item.drone_id && !item.active_mission_id),
    }
  },
  setIdentity(current: Schema['CurrentUser']) {
    mockAdmin.setIdentity(current)
  },
  logout() {
    snapshots.clear()
    versions.clear()
    mockAdmin.logout()
  },
  seed: mockAdmin.seed,
  read(id: string, signal?: AbortSignal) {
    return useMock ? mockAdmin.read(id, signal) : readLive(id, signal)
  },
  current(id: string) {
    if (useMock) return mockAdmin.current(id)
    const cached = snapshots.get(id)
    if (cached) return structuredClone(cached)
    const fixture = mockAdmin.current(id)
    if (liveListPages.has(id)) {
      fixture.tables = fixture.tables.map(() => [])
      fixture.stats = fixture.stats.map(() => 0)
    }
    return fixture
  },
  create(id: string, values: FormValues) {
    return useMock ? mockAdmin.create(id, values) : createLive(id, values)
  },
  clearDraft: mockAdmin.clearDraft,
  draft: mockAdmin.draft,
  setEnabled(parent: string, ids: string[], enabled: boolean) {
    return useMock ? mockAdmin.setEnabled(parent, ids, enabled) : setEnabledLive(parent, ids, enabled)
  },
  review(id: string, accepted: boolean, values: FormValues) {
    return useMock ? mockAdmin.review(id, accepted, values) : reviewLive(id, accepted, values)
  },
  save(id: string, values: FormValues, version: number) {
    return useMock ? mockAdmin.save(id, values, version) : saveLive(id, values, version)
  },
  completeInspection(kind: 'agents' | 'nodes', target: string) {
    if (useMock) return mockAdmin.completeInspection(kind, target)
    if (kind === 'agents') return Promise.reject(new Error('实机 Agent 健康检查已按本阶段范围延期'))
    return setEnabledLive('nodes', [target], true)
  },
  audit(action: string) {
    return useMock ? mockAdmin.audit(action) : Promise.resolve(action)
  },
  setRegistration(allowed: boolean) {
    if (useMock) return mockAdmin.setRegistration(allowed)
    registrationAllowed = allowed
  },
  getRegistration() {
    return useMock ? mockAdmin.getRegistration() : registrationAllowed
  },
  register: mockAdmin.register,
  simulateFailure(statusCode: number) {
    if (useMock) mockAdmin.simulateFailure(statusCode)
  },
  resetForTests() {
    snapshots.clear()
    versions.clear()
    stationNames.clear()
    droneNames.clear()
    registrationAllowed = false
    mockAdmin.resetForTests()
  },
}
