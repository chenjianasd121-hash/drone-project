import prototypeFixtures from '../fixtures/prototypes.json'
import type { components } from '@/generated/api'
import type { FormValues, PageSnapshot, PrototypeRow, PrototypeSeed } from '@/types/prototype'
import { fail } from '@/api/errors'

type Identity = components['schemas']['CurrentUser']
const fixtures: Record<string, PrototypeSeed> = prototypeFixtures
const clone = <T>(value: T): T => structuredClone(value)
let identity: Identity | null = null
let generation = 0
let forcedFailure: number | null = null
let registrationAllowed = false
const snapshots: Record<string, PageSnapshot> = {}
const drafts: Record<string, FormValues> = {}
let mutationCounter = 0

function requireAdmin() {
  if (!identity) fail(401, '请先登录管理后台', 'UNAUTHENTICATED')
  if (!identity.roles.includes('ADMIN')) fail(403, '当前身份没有管理权限', 'FORBIDDEN')
}
function snapshot(id: string): PageSnapshot {
  if (!fixtures[id]) fail(404, '页面不存在', 'NOT_FOUND')
  if (snapshots[id]) return snapshots[id]
  const data: PageSnapshot = {
    tables: clone(fixtures[id].tables),
    form: clone(fixtures[id].initial),
    stats: fixtures[id].stats.map((s) => s.initial),
    version: 0,
  }
  snapshots[id] = data
  const targets: Record<string, number> = { users: 30, operators: 6, applications: 8, nodes: 6, missions: 32 }
  const target = targets[id]
  if (target && data.tables[0]?.length) {
    const original = clone(data.tables[0])
    for (let i = original.length; i < target; i++) {
      const row = clone(original[i % original.length])
      const newId = `${row.id.split('-')[0]}-DEMO-${String(i + 1).padStart(4, '0')}`
      replaceValues(row, row.id, newId)
      row.id = newId
      if (id === 'users') {
        row.values[0] = `演示用户${String(i + 1).padStart(2, '0')}`
        row.disabled = i >= 28
        row.values[6] = row.disabled ? '已停用' : '正常'
      }
      row.search = row.values.join(' ')
      data.tables[0].push(row)
    }
  }
  return data
}
function recordAudit(action: string) {
  const logs = snapshot('logs')
  const template = logs.tables[0]?.[0]
  if (!template) return
  const row = clone(template)
  row.id = `MOCK-AUDIT-${++mutationCounter}`
  row.values = row.values.map((value, i) => (i === 0 ? '2026-09-08 10:00:00' : value))
  const longest = row.values.reduce(
    (best, value, i) => (value.length > row.values[best].length ? i : best),
    0,
  )
  row.values[longest] = `${action}（本地演示）`
  row.search = row.values.join(' ')
  logs.tables[0].unshift(row)
  logs.version++
}
function replaceValues(row: PrototypeRow, from: string, to: string) {
  row.values = row.values.map((value) => value.split(from).join(to))
  row.search = row.values.join(' ')
}

export const mockAdmin = {
  setIdentity(current: Identity) {
    identity = clone(current)
    generation++
  },
  logout() {
    identity = null
    generation++
  },
  seed(id: string): PrototypeSeed {
    if (id !== 'login') requireAdmin()
    if (!fixtures[id]) fail(404, '页面不存在', 'NOT_FOUND')
    return clone(fixtures[id])
  },
  async read(id: string, signal?: AbortSignal): Promise<PageSnapshot> {
    requireAdmin()
    const currentGeneration = generation
    const failure = forcedFailure
    forcedFailure = null
    await new Promise((resolve) => setTimeout(resolve, 90))
    if (signal?.aborted || currentGeneration !== generation)
      throw new DOMException('Request cancelled', 'AbortError')
    if (failure)
      fail(
        failure,
        failure === 409 ? '数据版本已变化，请重新读取后确认' : '演示请求失败，请重试',
        'MOCK_FAILURE',
      )
    requireAdmin()
    return clone(snapshot(id))
  },
  current(id: string): PageSnapshot {
    if (id !== 'login') requireAdmin()
    return clone(snapshot(id))
  },
  save(id: string, values: FormValues, version: number) {
    requireAdmin()
    const current = snapshot(id)
    if (version !== current.version) fail(409, '配置已变化，请刷新后确认', 'VERSION_CONFLICT')
    for (const field of fixtures[id].fields) {
      if (field.locked && values[field.key] !== current.form[field.key])
        fail(403, '锁定的安全规则不可修改', 'FORBIDDEN')
    }
    current.form = clone(values)
    current.version++
    recordAudit(`保存 ${id} 配置`)
    return clone(current)
  },
  draft(id: string, values?: FormValues) {
    requireAdmin()
    if (values) drafts[id] = clone(values)
    return clone(drafts[id] || fixtures[id].initial)
  },
  create(id: string, values: FormValues): PrototypeRow {
    requireAdmin()
    const mandatory: Record<string, string[]> = {
      'user-create': ['f0', 'f1'],
      'drone-create': ['f1', 'f2', 'f3'],
      'agent-create': ['f1', 'f2', 'f3'],
      'node-create': ['f4', 'f8', 'f9', 'f10', 'f12'],
    }
    if (!(id in mandatory)) fail(403, '此页面不允许创建记录', 'FORBIDDEN')
    for (const key of mandatory[id]) if (!String(values[key] || '').trim()) fail(400, '必填信息不完整')
    if (id === 'user-create' && !/^1\d{10}$/.test(String(values.f1))) fail(400, '手机号格式不正确')
    if (
      id === 'node-create' &&
      (!Number.isFinite(Number(values.f9)) ||
        Math.abs(Number(values.f9)) > 90 ||
        !Number.isFinite(Number(values.f10)) ||
        Math.abs(Number(values.f10)) > 180)
    )
      fail(400, '经纬度无效')
    const parent = fixtures[id].parent!
    const data = snapshot(parent)
    const template = data.tables[0]?.[0]
    if (!template) fail(400, '当前页面没有可创建的数据模型')
    const row = clone(template)
    const prefix = { users: 'USR', drones: 'UAV', agents: 'AGENT', nodes: 'NODE' }[parent] || 'ITEM'
    const newId = `${prefix}-${String(data.tables[0].length + 1).padStart(parent === 'users' ? 4 : parent === 'nodes' ? 3 : 2, '0')}`
    const oldId = row.id
    row.id = newId
    replaceValues(row, oldId, newId)
    row.busy = false
    row.disabled = parent !== 'users'
    const displayKey = parent === 'users' ? 'f0' : parent === 'nodes' ? 'f4' : 'f1'
    if (parent === 'users') {
      row.values[0] = String(values[displayKey])
      const phoneIndex = row.values.findIndex((v) => /\d{3}\*{4}\d{4}/.test(v))
      if (phoneIndex >= 0)
        row.values[phoneIndex] = String(values.f1).replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2')
      row.values = row.values.map((v) => (v === '12' || v === '1' ? '0' : v))
      row.disabled = String(values['radio-initial-status']) === '暂不启用'
      row.values[6] = row.disabled ? '已停用' : '正常'
      data.stats[row.disabled ? 3 : 1]++
      data.stats[2]++
    } else {
      const nameIndex = row.values.findIndex((v) => /学校|宿舍/.test(v) && !/站/.test(v))
      if (nameIndex >= 0) row.values[nameIndex] = String(values[displayKey])
      row.values = row.values.map((v) =>
        v.trim() === '在线'
          ? '未连接'
          : v.trim() === '执行中'
            ? '待检查'
            : v.trim() === '正常'
              ? '待检查'
              : v,
      )
      if (parent === 'drones')
        row.values.splice(
          0,
          11,
          newId,
          '模拟',
          `${values.f3} / ${values.f2}`,
          String(values.f6),
          String(values.f6),
          '未绑定',
          '未连接',
          '待检查',
          '未知',
          '待检查',
          '暂无',
        )
      if (parent === 'agents')
        row.values.splice(
          0,
          12,
          newId,
          String(values.f1),
          String(values.f2),
          '模拟 Agent',
          '模拟',
          '未绑定',
          '学校配送服务站',
          String(values.f3),
          '待核验',
          '未连接',
          '待检查',
          '暂无',
        )
      if (parent === 'nodes')
        row.values.splice(
          0,
          11,
          String(values.f4),
          newId,
          String(values.f8),
          '演示',
          String(values.f1),
          `${values.f9}，${values.f10}`,
          String(values.f12),
          `${values.f17} × ${values.f18} mm`,
          '受控投放区',
          '未启用',
          '待检查',
        )
    }
    row.search = row.values.join(' ')
    data.tables[0].unshift(row)
    if (data.stats.length) data.stats[0]++
    data.version++
    const overview = snapshot('overview')
    if (parent === 'users') overview.stats[0]++
    if (parent === 'nodes') overview.stats[1]++
    recordAudit(`创建 ${newId}`)
    return clone(row)
  },
  clearDraft(id: string) {
    requireAdmin()
    delete drafts[id]
  },
  completeInspection(kind: 'agents' | 'nodes', target: string) {
    requireAdmin()
    const data = snapshot(kind)
    const record = data.tables[0]?.find((row) => row.id === target)
    if (!record) fail(404, '请从列表选择需要检查的对象', 'NOT_FOUND')
    if (record.busy) fail(409, '对象正在执行任务，不能变更可用状态', 'STATE_TRANSITION_NOT_ALLOWED')
    if (kind === 'agents' && record.values.includes('真实 Agent'))
      fail(403, '模拟检查不能启用真实设备', 'FORBIDDEN')
    {
      record.disabled = false
      record.values = record.values.map((value) =>
        value === '未启用' ? '已启用' : value === '待检查' ? '模拟检查通过' : value,
      )
      record.search = record.values.join(' ')
      data.version++
    }
    recordAudit(`完成 ${target} 本地模拟检查`)
  },
  setEnabled(parent: string, ids: string[], enabled: boolean) {
    requireAdmin()
    const data = snapshot(parent)
    const rows = ids.map((id) => data.tables[0].find((row) => row.id === id))
    if (rows.some((row) => !row)) fail(404, '记录不存在', 'NOT_FOUND')
    if (parent === 'drones' && rows.some((row) => row?.busy))
      fail(409, '设备正在执行任务，不能停用或改绑', 'STATE_TRANSITION_NOT_ALLOWED')
    for (const row of rows as PrototypeRow[]) {
      if (row.disabled === !enabled) continue
      if (parent === 'users') {
        data.stats[1] += enabled ? 1 : -1
        data.stats[3] += enabled ? -1 : 1
      }
      row.disabled = !enabled
      row.values = row.values.map((v) =>
        /^(正常|已停用|已禁用|待检查|未连接)$/.test(v.trim())
          ? enabled
            ? parent === 'users'
              ? '正常'
              : '待检查'
            : '已停用'
          : v,
      )
      row.search = row.values.join(' ')
    }
    data.version++
    recordAudit(`${enabled ? '启用' : '停用'} ${ids.join(', ')}`)
  },
  review(id: string, accepted: boolean, values: FormValues) {
    requireAdmin()
    const data = snapshot('applications')
    const row = data.tables[0].find((row) => row.id === id)
    if (!row) fail(404, '申请不存在', 'NOT_FOUND')
    if (!row.values.some((v) => /待审核/.test(v))) fail(409, '申请已经处理', 'STATE_TRANSITION_NOT_ALLOWED')
    if (!String(values.f0 || '').trim()) fail(400, '运营账号不能为空')
    if (accepted) {
      const operators = snapshot('operators')
      const newRow = clone(operators.tables[0][0])
      replaceValues(newRow, newRow.id, String(values.f0))
      newRow.id = String(values.f0)
      if (operators.tables[0].some((existing) => existing.id === newRow.id))
        fail(409, '运营账号已存在', 'CONFLICT')
      newRow.values[0] = row.values[0]
      const phone = newRow.values.findIndex((value) => /\d{3}\*{4}\d{4}/.test(value))
      if (phone >= 0) newRow.values[phone] = row.values[2]
      newRow.search = newRow.values.join(' ')
      operators.tables[0].unshift(newRow)
      if (operators.stats.length) operators.stats[0]++
      operators.version++
    }
    replaceValues(row, '待审核', accepted ? '已通过' : '已拒绝')
    data.version++
    recordAudit(`${accepted ? '通过' : '拒绝'}运营申请 ${id}`)
  },
  setRegistration(allowed: boolean) {
    requireAdmin()
    registrationAllowed = allowed
    recordAudit('修改注册开关')
  },
  getRegistration() {
    return registrationAllowed
  },
  register() {
    if (!registrationAllowed) fail(403, '当前未开放注册', 'FORBIDDEN')
    fail(501, '注册页面不在本批迁移范围')
  },
  audit(action: string) {
    requireAdmin()
    recordAudit(action)
  },
  simulateFailure(status: number) {
    forcedFailure = status
  },
  resetForTests() {
    identity = null
    generation++
    forcedFailure = null
    registrationAllowed = false
    mutationCounter = 0
    for (const key of Object.keys(snapshots)) delete snapshots[key]
    for (const key of Object.keys(drafts)) delete drafts[key]
  },
}
