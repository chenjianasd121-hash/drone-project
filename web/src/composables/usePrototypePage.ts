import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { adminApi } from '@/api/admin'
import { ApiError } from '@/api/errors'
import { useSessionStore } from '@/stores/session'
import { useWorkspaceStore } from '@/stores/workspace'
import type { FieldValue, FormValues, PageSnapshot, PrototypeRow } from '@/types/prototype'
import { SCREENSHOT_MODE } from '@/config/presentation'

const createDialogs: Record<string, string> = {
  users: 'user-create',
  drones: 'drone-create',
  agents: 'agent-create',
  nodes: 'node-create',
}
const settingConfirmations: Record<string, string> = {
  'settings-delivery': 'delivery-confirm',
  'settings-notifications': 'notifications-confirm',
  'settings-security': 'security-confirm',
  'settings-data': 'data-confirm',
}
const destinations: Record<string, string> = {
  返回Agent列表: 'agents',
  返回节点列表: 'nodes',
  前往连接检查: 'agent-health',
  前往现场检查: 'node-inspection',
  前往绑定Agent: 'agents',
  前往无人机设备管理: 'drones',
  返回设备列表: 'drones',
  返回系统设置: 'settings-delivery',
  前往配送业务规则: 'settings-delivery',
  查看安全日志: 'logs',
  查看变更记录: 'logs',
  查看系统日志: 'logs',
  查看全部日志: 'logs',
  查看全部事件: 'logs',
  查看全部告警: 'logs',
  查看全部安全日志: 'logs',
  查看安全审计日志: 'logs',
  查看系统配置变更日志: 'logs',
  前往查看系统日志: 'logs',
}
const confirmationKeys: Record<string, string> = {
  'user-create': 'f14',
  'user-disable': 'f7',
  'user-enable': 'f3',
  'drone-create': 'f19',
  'agent-create': 'f20',
  'node-create': 'f24',
  'application-review': 'f14',
  'delivery-confirm': 'f6',
  'notifications-confirm': 'f7',
  'security-confirm': 'f8',
  'data-confirm': 'f9',
  'drone-disable': 'f8',
  'drone-enable': 'f4',
}
const requiredFields: Record<string, string[]> = {
  'user-create': ['f0', 'f1'],
  'drone-create': ['f1', 'f2', 'f3', 'f8', 'f9', 'f10'],
  'agent-create': ['f1', 'f2', 'f3', 'f4'],
  'node-create': ['f1', 'f4', 'f8', 'f9', 'f10', 'f12'],
  'user-disable': ['f0', 'f1'],
  'application-review': ['f0', 'f13'],
}

export function usePrototypePage(explicitId?: string) {
  const route = useRoute()
  const router = useRouter()
  const session = useSessionStore()
  const workspace = useWorkspaceStore()
  const id = explicitId || String(route.meta.pageId || 'overview')
  const seed = adminApi.seed(id)
  const snapshot = ref<PageSnapshot>(adminApi.current(id))
  const form = reactive<FormValues>(seed.parent ? adminApi.draft(id) : { ...snapshot.value.form })
  const creationOptions = ref<Awaited<ReturnType<typeof adminApi.creationOptions>>>(null)
  function fieldOptions(field: string, fallback: string[]) {
    if (adminApi.useMock) return fallback
    const options = creationOptions.value
    if (!options) return []
    const labels = (items: { id: string; name: string }[]) => items.map((item) => `${item.id} | ${item.name}`)
    if (id === 'node-create' && field === 'f1')
      return labels(options.stations.map((s) => ({ id: s.station_id, name: s.station_name })))
    if (['user-create', 'drone-create'].includes(id) && field === 'f6')
      return [
        '暂不设置',
        ...labels(options.stations.map((s) => ({ id: s.station_id, name: s.station_name }))),
      ]
    if (id === 'user-create' && field === 'f7')
      return [
        '暂不设置',
        ...labels(
          options.nodes
            .filter((n) => n.station_id === String(form.f6).split('|')[0].trim())
            .map((n) => ({ id: n.node_id, name: n.node_name })),
        ),
      ]
    if (id === 'drone-create' && field === 'f7')
      return ['暂不绑定', ...labels(options.agents.map((a) => ({ id: a.agent_id, name: a.agent_name })))]
    if (id === 'agent-create' && field === 'f7')
      return labels(options.drones.map((d) => ({ id: d.drone_id, name: d.drone_name })))
    return fallback
  }
  watch(
    () => form.f6,
    () => {
      if (id === 'user-create' && !adminApi.useMock) form.f7 = '暂不设置'
    },
  )
  const appliedFilters = ref<string[]>([])
  const pageSize = ref(5)
  const pageNo = ref(1)
  const selected = ref<string[]>([])
  const loading = ref(false)
  const busy = ref(false)
  const passwordVisible = ref(false)
  const checks = ref(false)
  let controller: AbortController | undefined
  let disposed = false
  const dirty = computed(() => JSON.stringify(form) !== JSON.stringify(snapshot.value.form))
  const matchingRows = computed(() =>
    (snapshot.value.tables[0] || []).filter((row) =>
      appliedFilters.value.every((filter) =>
        row.values.join(' ').toLowerCase().includes(filter.toLowerCase()),
      ),
    ),
  )
  const total = computed(() => matchingRows.value.length)
  const tables = computed(() =>
    snapshot.value.tables.map((rows, index) =>
      index === 0 &&
      !seed.parent &&
      [
        'users',
        'operators',
        'applications',
        'drones',
        'agents',
        'stations',
        'nodes',
        'missions',
        'logs',
      ].includes(id)
        ? matchingRows.value.slice((pageNo.value - 1) * pageSize.value, pageNo.value * pageSize.value)
        : rows,
    ),
  )
  const allSelected = computed(
    () => Boolean(tables.value[0]?.length) && tables.value[0].every((row) => selected.value.includes(row.id)),
  )
  const someSelected = computed(() => selected.value.length > 0 && !allSelected.value)

  function report(error: unknown) {
    if (error instanceof DOMException && error.name === 'AbortError') return
    if (error === 'cancel' || error === 'close') return
    if (error instanceof ApiError && error.status === 401 && id !== 'login' && session.identity) {
      session.logout()
      workspace.close()
      void router.replace('/admin/login')
    }
    ElMessage.error(error instanceof Error ? error.message : '操作失败，请重试')
  }
  async function refresh(silent = false) {
    if (id === 'login' || !explicitId) return
    controller?.abort()
    controller = new AbortController()
    const active = controller
    loading.value = true
    try {
      const result = await adminApi.read(id, active.signal)
      if (disposed || active.signal.aborted) return
      const keepForm = dirty.value
      snapshot.value = result
      if (!keepForm && !seed.parent) Object.assign(form, result.form)
      if (Object.values(createDialogs).includes(id) && !adminApi.useMock) {
        const options = await adminApi.creationOptions(active.signal)
        if (disposed || active.signal.aborted) return
        creationOptions.value = options
        for (const field of id === 'node-create' ? ['f1'] : id === 'agent-create' ? ['f7'] : ['f6', 'f7']) {
          const values = fieldOptions(field, [])
          if (!values.includes(String(form[field]))) form[field] = values[0] || ''
        }
      }
      if (!silent) ElMessage.success('已读取最新数据')
    } catch (error) {
      report(error)
    } finally {
      if (active === controller) loading.value = false
    }
  }
  onMounted(() => {
    if (explicitId) void refresh(true)
  })
  onBeforeUnmount(() => {
    disposed = true
    controller?.abort()
  })
  watch(
    () => workspace.revision,
    () => {
      void refresh(true)
    },
  )

  async function go(pageId: string) {
    if (['agent-health', 'node-inspection'].includes(pageId) && workspace.subject)
      workspace.inspectionTarget = workspace.subject
    workspace.close()
    await router.push(pageId === 'login' ? '/admin/login' : `/admin/${pageId}`)
  }
  function query() {
    appliedFilters.value = seed.fields
      .filter((field) => field.filter && !field.locked)
      .map((field) => String(form[field.key] || '').trim())
      .filter((value) => value && !/^(全部|所有|请选择|开始日期|结束日期|最近)/.test(value))
    pageNo.value = 1
    selected.value = []
  }
  function resetFilters() {
    for (const field of seed.fields.filter((field) => field.filter)) form[field.key] = seed.initial[field.key]
    appliedFilters.value = []
    pageNo.value = 1
    selected.value = []
  }
  function setPage(value: number) {
    pageNo.value = value
    selected.value = []
  }
  function setPageSize(value: number) {
    pageSize.value = value
    pageNo.value = 1
    selected.value = []
  }
  function select(rowId: string) {
    selected.value = selected.value.includes(rowId)
      ? selected.value.filter((id) => id !== rowId)
      : [...selected.value, rowId]
  }
  function selectAll() {
    selected.value = allSelected.value ? [] : (tables.value[0] || []).map((row) => row.id)
  }
  function stat(index: number) {
    return snapshot.value.stats[index] ?? seed.stats[index]?.initial ?? 0
  }
  function rowClass({ row }: { row: PrototypeRow }) {
    return row.disabled ? 'record-disabled' : ''
  }
  function closeDialog() {
    workspace.close()
  }
  function row(rowId?: string) {
    return snapshot.value.tables[0]?.find((row) => row.id === rowId)
  }
  function unavailable() {
    ElMessage.info('此界面暂无对应原型，本次暂不提供')
  }
  function isAvailable(label: string) {
    const key = label.replace(/\s/g, '').replace(/[>›]/g, '')
    if (key === '返回首页') return true
    if (destinations[key]) return true
    if (/^关闭/.test(key) || key === '保存为暂不启用') return true
    if (
      /^(安全登录管理后台|显示密码|隐藏密码|换一张|退出登录|查询|重置|演示数据|关闭|取消|返回修改|取消并返回|去处理|查看全部|审核|前往审核|拒绝申请|审核通过|登记设备|创建账号|创建用户|创建普通用户账号|创建收货节点|确认停用|确认重新启用|确认保存|提交检查结果|检查连接|服务状态|配置核验)$/.test(
        key,
      )
    )
      return true
    if (/^刷新|^立即刷新|^保存草稿$|^保存检查进度$|^恢复未保存内容$|^返回.*设置/.test(key)) return true
    if (/^导出(用户|设备|Agent|节点|Mission|日志|账号|申请|站点)$/.test(key)) return true
    if (
      /新建用户|新增无人机|^(注册Agent|新增收货节点)$|继续登记设备|继续注册Agent|继续新增收货节点/.test(key)
    )
      return true
    if (id.startsWith('settings-') && key.startsWith('保存')) return true
    if (
      ['users', 'drones'].includes(id) &&
      /^(停用|启用|重新启用|批量启用|批量停用|更多|更多设备操作|⋮)$/.test(key)
    )
      return true
    return (
      ['agent-health', 'node-inspection', 'settings-status'].includes(id) &&
      /模拟|检查|测试/.test(key) &&
      !/实机/.test(key)
    )
  }
  function countLabel(label: string) {
    return label.replace(/\d+/, String(total.value))
  }
  function actionTitle(label: string) {
    return isAvailable(label) ? label : '暂无对应原型，本次暂不提供'
  }
  function display(input: string) {
    let output = input
    for (const [from, to] of Object.entries(workspace.displayValues))
      if (from && from !== to) output = output.split(from).join(to)
    const subject =
      workspace.subject ||
      (['agent-health', 'node-inspection', 'agent-restored', 'node-enabled'].includes(id)
        ? workspace.inspectionTarget
        : null)
    if (subject) {
      const prefix = subject.id.split('-')[0]
      if (prefix === 'USR') {
        output = output.split(id === 'user-created' ? 'USR-0031' : 'USR-0001').join(subject.id)
        output = output.replace(/(?:张同学|赵同学)/g, subject.values[0])
        output = output.replace(/\d{3}\*{4}\d{4}/g, subject.values[2])
      }
      if (prefix === 'UAV') output = output.split('UAV-05').join(subject.id)
      if (prefix === 'AGENT') output = output.split('AGENT-05').join(subject.id)
      if (prefix === 'NODE') {
        output = output.split('NODE-007').join(subject.id)
        output = output.split('乡村服务中心智能收货垫').join(subject.values[0])
        output = output.split('乡村便民配送服务站东侧安全区域').join(subject.values[2])
      }
      if (prefix === 'APP') {
        output = output.split('APP-20260903-001').join(subject.id)
        output = output.split('王运营').join(subject.values[0])
      }
    }
    output = output.replace(
      /短信激活通知已发送|短信激活通知已生成|相关运营人员已收到通知|停用通知已发送|账号启用通知已发送/g,
      '未执行短信发送，请通过既有密码找回流程完成账号设置',
    )
    if (SCREENSHOT_MODE) {
      output = output
        .replaceAll('模拟 Agent', 'Agent')
        .replaceAll('模拟Agent', 'Agent')
        .replaceAll('模拟设备', '设备')
        .replaceAll('模拟节点', '配送节点')
        .replaceAll('模拟站点', '配送站点')
        .replaceAll('演示环境', '运行环境')
        .replaceAll('演示数据', '数据')
        .replaceAll('演示记录', '记录')
        .replaceAll('演示估算', '估算')
        .replaceAll('模拟数据', '数据')
        .replaceAll('模拟遥测', '遥测')
        .replaceAll('模拟画面', '画面')
        .replaceAll('模拟检查', '连接检查')
        .replaceAll('模拟通过', '通过')
        .replaceAll('模拟验证', '验证')
        .replaceAll('模拟', '')
        .replaceAll('演示', '')
    }
    return output
  }

  function validate(): string | null {
    for (const key of requiredFields[id] || []) {
      const value = String(form[key] ?? '').trim()
      if (!value || /^请选择/.test(value))
        return `${seed.fields.find((field) => field.key === key)?.label || '必填项'}不能为空`
    }
    for (const field of seed.fields) {
      const value = form[field.key]
      if (field.required && !field.locked && !value) return `${field.label}不能为空`
      if (typeof value === 'string' && value.length > field.maxLength) return `${field.label}超出长度限制`
    }
    if (id === 'user-create' && !/^1\d{10}$/.test(String(form.f1))) return '请输入 11 位演示手机号'
    if (id === 'node-create') {
      const latitude = Number(form.f9),
        longitude = Number(form.f10)
      if (
        !Number.isFinite(latitude) ||
        latitude < -90 ||
        latitude > 90 ||
        !Number.isFinite(longitude) ||
        longitude < -180 ||
        longitude > 180
      )
        return '经纬度不在有效范围内'
    }
    for (const key of id === 'drone-create'
      ? ['f8', 'f9', 'f10']
      : id === 'node-create'
        ? ['f13', 'f17', 'f18', 'f19', 'f20']
        : []) {
      if (!Number.isFinite(Number(form[key])) || Number(form[key]) <= 0)
        return '尺寸、重量和能力数值必须大于 0'
    }
    if (id === 'security-confirm' || id === 'data-confirm') {
      const passwordKey = id === 'security-confirm' ? 'f3' : 'f4'
      const captchaKey = id === 'security-confirm' ? 'f4' : 'f5'
      if (form[passwordKey] !== 'CloudWing2026!') return '当前管理员密码不正确'
      if (String(form[captchaKey]).toUpperCase() !== '7K9P') return '图形验证码不正确'
    }
    const confirmationKey = confirmationKeys[id]
    if (confirmationKey && !form[confirmationKey]) return '请勾选操作确认项'
    return null
  }

  async function submit() {
    if (busy.value) return
    const error = validate()
    if (error) {
      ElMessage.warning(error)
      return
    }
    busy.value = true
    try {
      await new Promise((resolve) => setTimeout(resolve, 160))
      if (Object.values(createDialogs).includes(id)) {
        workspace.subject = await adminApi.create(id, { ...form })
        adminApi.clearDraft(id)
        workspace.displayValues = Object.fromEntries(
          Object.entries(seed.initial)
            .filter(([, value]) => typeof value === 'string' && value.length > 2)
            .map(([key, value]) => [String(value), String(form[key])]),
        )
      } else if (/^(user|drone)-(enable|disable)$/.test(id)) {
        await adminApi.setEnabled(seed.parent!, workspace.selectedIds, id.endsWith('enable'))
      } else if (id === 'application-review') {
        await adminApi.review(workspace.selectedIds[0], true, { ...form })
      } else if (id.endsWith('-confirm') && workspace.pendingSettings) {
        const pending = workspace.pendingSettings
        await adminApi.save(pending.id, { ...pending.values }, pending.version)
        if (pending.id === 'settings-security')
          adminApi.setRegistration(Boolean(pending.values.registrationAllowed))
      } else if (id.startsWith('settings-')) {
        await adminApi.save(id, { ...form }, snapshot.value.version)
      } else if (id === 'agent-health') {
        if (!checks.value) {
          ElMessage.warning('请先完成模拟检查')
          return
        }
        await adminApi.completeInspection('agents', workspace.inspectionTarget?.id || '')
        workspace.open('agent-restored')
        workspace.changed()
        return
      } else if (id === 'node-inspection') {
        if (!checks.value || !form.f14 || !form['radio-conclusion']) {
          ElMessage.warning('请完成演示验证、现场确认和检查结论')
          return
        }
        if (String(form['radio-conclusion']).includes('不通过')) {
          await adminApi.audit('节点演示检查未通过，保持未启用')
          ElMessage.warning('已记录整改结论，节点保持未启用')
          return
        }
        if (!['f7', 'f8', 'f9', 'f10', 'f11', 'f12'].every((key) => form[key])) {
          ElMessage.warning('请完成全部安全条件确认')
          return
        }
        if (String(form['radio-conclusion']).includes('暂不启用')) {
          await adminApi.audit('节点演示检查通过，暂不启用')
          ElMessage.success('已保存检查结果，节点保持未启用')
          return
        }
        await adminApi.completeInspection('nodes', workspace.inspectionTarget?.id || '')
        workspace.open('node-enabled')
        workspace.changed()
        return
      } else {
        unavailable()
        return
      }
      workspace.changed()
      if (seed.next) workspace.dialog = seed.next
      else {
        workspace.close()
        ElMessage.success('保存成功')
      }
    } catch (error) {
      report(error)
    } finally {
      busy.value = false
    }
  }
  const canSubmit = computed(() => !loading.value && !busy.value && validate() === null)

  function exportRows() {
    const content = matchingRows.value
      .map((row) => row.values.map((value) => `"${value.replaceAll('"', '""')}"`).join(','))
      .join('\r\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${id}.csv`
    link.click()
    URL.revokeObjectURL(url)
    ElMessage.success('已导出本地演示记录')
  }

  async function act(label: string, rowId?: string, heading = '') {
    const key = label.replace(/\s/g, '').replace(/[>›]/g, '')
    try {
      if (key === '返回首页') return router.push('/')
      if (key === '安全登录管理后台') return router.push('/admin/login')
      if (/显示密码|隐藏密码/.test(key)) {
        passwordVisible.value = !passwordVisible.value
        return
      }

      if (key === '退出登录') {
        await ElMessageBox.confirm(
          '确认退出当前管理账号？本次演示数据会保留，刷新浏览器后恢复初始数据。',
          '退出登录',
          { confirmButtonText: '退出登录', cancelButtonText: '取消', type: 'warning' },
        )
        workspace.close()
        session.logout()
        await router.replace('/admin/login')
        return
      }
      if (['查询', '搜索'].includes(key)) return query()
      if (key === '重置') return resetFilters()
      if (/^(刷新|立即刷新)/.test(key)) return refresh()
      if (/^导出(用户|设备|Agent|节点|Mission|日志|账号|申请|站点)$/.test(key)) return exportRows()
      if (key === '演示数据' || key === '模拟连接检查' || key === '模拟') {
        ElMessage.info('当前为本地演示数据')
        return
      }
      if (destinations[key]) return go(destinations[key])
      if (
        /返回.*设置/.test(key) ||
        ['关闭', '取消', '返回修改', '取消并返回'].includes(key) ||
        /关闭.*弹窗|关闭.*抽屉/.test(key)
      ) {
        closeDialog()
        return
      }
      if (key === '去处理')
        return go(/运营/.test(heading) ? 'applications' : /设备/.test(heading) ? 'drones' : 'logs')
      if (key === '查看全部')
        return go(/Mission/.test(heading) ? 'missions' : /日志|审计/.test(heading) ? 'logs' : 'applications')
      if (/新建用户|继续新建|继续创建用户/.test(key)) {
        workspace.open('user-create')
        return
      }
      if (/新增无人机|继续登记设备/.test(key)) {
        workspace.open('drone-create')
        return
      }
      if (/^(注册Agent|继续注册Agent)$/.test(key)) {
        if (id === 'agent-create') return submit()
        workspace.open('agent-create')
        return
      }
      if (/^(新增收货节点|继续新增收货节点)$/.test(key)) {
        workspace.open('node-create')
        return
      }
      if (['保存草稿', '保存检查进度'].includes(key)) {
        adminApi.draft(id, { ...form })
        ElMessage.success('草稿已保存在本次运行中')
        return
      }
      if (key === '保存为暂不启用' && id === 'user-create') {
        form['radio-initial-status'] = '暂不启用'
        return submit()
      }
      if (key === '恢复未保存内容') {
        Object.assign(form, snapshot.value.form)
        ElMessage.info('已恢复为上次保存内容')
        return
      }
      if (
        [
          '创建账号',
          '创建用户',
          '创建普通用户',
          '创建普通用户账号',
          '登记设备',
          '注册机载Agent',
          '确认注册',
          '创建收货节点',
          '审核通过',
          '确认停用',
          '确认重新启用',
          '确认保存',
          '提交检查结果',
        ].includes(key)
      )
        return submit()
      if (key.startsWith('保存') && id.startsWith('settings-')) {
        const target = settingConfirmations[id]
        if (target) {
          workspace.pendingSettings = { id, values: { ...form }, version: snapshot.value.version }
          workspace.dialog = target
          return
        }
        return submit()
      }
      if (key === '拒绝申请' && id === 'application-review') {
        if (!String(form.f13).trim() || !form.f14) {
          ElMessage.warning('请填写拒绝原因并确认已核实申请')
          return
        }
        await ElMessageBox.confirm('确认拒绝此运营注册申请？', '拒绝申请', {
          confirmButtonText: '确认拒绝',
          cancelButtonText: '取消',
          type: 'warning',
        })
        await adminApi.review(workspace.selectedIds[0], false, { ...form })
        workspace.changed()
        workspace.close()
        return
      }
      if (key === '审核' && id === 'applications') {
        workspace.open('application-review', [rowId!])
        workspace.subject = row(rowId) || null
        return
      }
      if (key === '前往审核') return go('applications')
      if (
        /^(停用|重新启用|启用|批量启用|批量停用|更多|更多设备操作|⋮)$/.test(key) &&
        ['users', 'drones'].includes(id)
      ) {
        const ids = rowId ? [rowId] : selected.value
        if (!ids.length) {
          ElMessage.info('请先选择记录')
          return
        }
        const enabled = key.includes('启用') || (rowId && row(rowId)?.disabled)
        const prefix = id === 'users' ? 'user' : 'drone'
        workspace.open(`${prefix}-${enabled ? 'enable' : 'disable'}`, ids)
        workspace.subject = row(ids[0]) || null
        return
      }
      if (['检查连接', '服务状态'].includes(key)) {
        ElMessage.info('实机连接与 Agent 健康检查已按本阶段范围延期')
        return
      }
      if (key === '配置核验') {
        ElMessage.info('节点现场核验已按本阶段范围延期')
        return
      }
      if (/实机连接|现场检查/.test(key)) {
        ElMessage.info('本阶段仅支持本地模拟检查')
        return
      }
      if (
        ['agent-health', 'node-inspection', 'settings-status'].includes(id) &&
        /检查|测试|模拟验证|发送模拟/.test(key)
      ) {
        if (id === 'settings-status') return refresh()
        ElMessage.info('实机连接与现场检查已按本阶段范围延期')
        return
      }
      unavailable()
    } catch (error) {
      report(error)
    }
  }

  function value(key: string): FieldValue {
    return form[key]
  }
  return {
    id,
    seed,
    form,
    fieldOptions,
    tables,
    total,
    pageNo,
    pageSize,
    selected,
    allSelected,
    someSelected,
    loading,
    busy,
    dirty,
    checks,
    passwordVisible,
    go,
    query,
    setPage,
    setPageSize,
    select,
    selectAll,
    stat,
    rowClass,
    act,
    submit,
    closeDialog,
    value,
    display,
    isAvailable,
    countLabel,
    actionTitle,
    canSubmit,
  }
}
