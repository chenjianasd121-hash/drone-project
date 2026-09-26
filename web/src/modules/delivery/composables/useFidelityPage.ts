import { computed, nextTick, onBeforeUnmount, reactive, ref } from 'vue'
import type { ComponentPublicInstance, WritableComputedRef } from 'vue'
import type { FidelityRecord } from '@/modules/delivery/types/fidelity'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { fidelityApi } from '@/modules/delivery/api/fidelity'
import { operationsApi } from '@/modules/delivery/api/operations'
import { useSessionStore } from '@/modules/delivery/stores/session'

export function useFidelityPage(id: string) {
  const seed = fidelityApi.seed(id)
  const unreadCount = computed(() =>
    fidelityApi.notificationCount(seed.role === 'OPERATOR' ? 'ops-notifications' : 'user-notifications'),
  )
  const form = reactive(fidelityApi.form(id))
  const textFields = new Map<string, WritableComputedRef<string>>()
  function textField(key: string) {
    if (!textFields.has(key))
      textFields.set(
        key,
        computed({
          get: () => String(form[key] ?? ''),
          set: (value) => {
            form[key] = value
          },
        }),
      )
    return textFields.get(key)!
  }
  const router = useRouter()
  const route = useRoute()
  const session = useSessionStore()
  const busy = ref(false)
  const passwordType = ref<'password' | 'text'>('password')
  const filter = ref<string | null>(null)
  const keyword = ref('')
  const revision = ref(0)
  const inlineDialog = ref(true)
  const selected = ref('')
  function errorBad(field: string) {
    if (field === 'node') return !form['node-active']
    if (field === 'recipient') return !String(form.recipient || '').trim()
    if (field === 'phone') return !/^1\d{10}$/.test(String(form.phone || ''))
    if (field === 'weight') return !Number(form.weight) || Number(form.weight) > 2 || Number(form.weight) < 0
    return !form.agreement
  }
  const errorCanSubmit = computed(
    () =>
      ['node', 'recipient', 'phone', 'weight', 'agreement'].every((field) => !errorBad(field)) &&
      Boolean(String(form.parcel || '').trim()),
  )
  function recordClass(row: FidelityRecord) {
    const classes = row.className.split(' ')
    if (!fidelityApi.unread(`${id}:${row.key}`)) {
      const index = classes.indexOf('unread')
      if (index >= 0) classes.splice(index, 1)
      if (classes.includes('unread-message')) classes.push('read-message')
    }
    if (classes.includes('exception-item') && selected.value)
      return classes
        .filter((value) => value !== 'selected')
        .concat(selected.value === row.key ? ['selected'] : [])
    return classes
  }
  const records = computed(() => {
    void revision.value
    return Object.fromEntries(seed.groups.map((group) => [group.key, fidelityApi.records(id, group.key)]))
  })
  let disposed = false
  const nativeDialogs = new Set<HTMLDialogElement>()
  onBeforeUnmount(() => {
    disposed = true
    fidelityApi.saveForm(id, { ...form })
    for (const dialog of nativeDialogs) if (dialog.open) dialog.close()
  })
  function dialogRef(element: Element | ComponentPublicInstance | null) {
    if (!(element instanceof HTMLDialogElement)) return
    nativeDialogs.add(element)
    void nextTick(() => {
      if (element.isConnected && !element.open && !disposed) {
        element.showModal()
        if (element.hasAttribute('tabindex')) element.focus({ preventScroll: true })
      }
    })
  }
  const navPaths: Record<string, string> = {
    首页: seed.role === 'OPERATOR' ? '/ops' : '/',
    我要寄件: '/user/send',
    配送追踪: '/user/orders',
    服务站点: '/user/stations',
    关于我们: '/about',
    运营工作台: '/ops/workbench',
    订单调度: '/ops/orders',
    任务监控: '/ops/missions',
    异常处置: '/ops/exceptions',
    异常处理: '/ops/exceptions',
    张同学: '/user/profile',
    个人中心: '/user/profile',
  }
  function navigate(label: string) {
    const path = navPaths[label]
    if (path) void router.push(path)
  }
  function close() {
    if (disposed) return
    if (id === 'ops-mission') {
      inlineDialog.value = false
      return
    }
    const destinations: Record<string, string> = {
      'home-send-login': '/',
      'home-order-login': '/',
      'user-node': '/user/stations',
      'user-logout': '/user/orders',
      'ops-notifications': '/ops/workbench',
      'ops-order-confirm': '/ops/orders',
      'ops-exception-confirm': '/ops/exceptions',
    }
    if (id === 'user-logout' && route.query.return === 'send') void router.replace('/user/send')
    else if (destinations[id]) void router.replace(destinations[id])
  }
  function rows(group: string) {
    const all = records.value[group] || []
    return all.filter((row) => {
      if (
        keyword.value &&
        !`${row.search} ${row.texts.join(' ')}`.toLowerCase().includes(keyword.value.toLowerCase())
      )
        return false
      if (filter.value && !/^全部/.test(filter.value)) {
        const expected: Record<string, string> = {
          待确认: 'pending',
          待调度: 'scheduled',
          配送中: 'delivery',
          已完成: 'complete',
          '异常/已取消': 'exception',
        }
        const term = expected[filter.value.replace(/\s/g, '')]
        if (term && id === 'user-orders') return row.className.includes(term)
        if (!term && /待处理|处理中|已关闭/.test(filter.value)) return row.search.includes(filter.value)
      }
      return true
    })
  }
  function isFilter(label: string, initiallySelected: boolean) {
    return filter.value === null ? initiallySelected : filter.value === label
  }
  function display(value: string) {
    const orderId = String(route.params.orderId || route.query.order || '')
    if (
      orderId &&
      (id === 'user-success' || id === 'user-detail') &&
      /^(CYXD|ORD-)[A-Z\d-]+$/.test(value.trim())
    )
      return orderId
    return value
  }
  function notify(error: unknown) {
    if (error !== 'cancel' && error !== 'close')
      ElMessage.error(error instanceof Error ? error.message : '操作失败')
  }
  function info() {
    ElMessage.info('当前为本地演示，此入口暂未接入')
  }
  async function submit() {
    if (id === 'ops-login') return router.push('/ops/login')
    if (busy.value) return
    busy.value = true
    try {
      if (id === 'ops-order-confirm') {
        const orderId = String(route.params.orderId || route.query.order || 'ORD-250520-0012')
        fidelityApi.ensureOrder(orderId)
        await operationsApi.scheduleOrder(orderId)
        await router.push('/ops/workbench')
        ElMessage.success('调度命令已受理，等待后续状态查询')
      } else if (id === 'ops-exceptions' || id === 'ops-exception-confirm') {
        const description = String(form['disposal-description'] || '').trim()
        if (!description || !form['record-confirm']) {
          ElMessage.warning('请填写处置说明并确认记录')
          return
        }
        await operationsApi.acknowledgeAlert(selected.value || 'EXC-DEMO-001')
        fidelityApi.saveForm(id, { ...form })
        ElMessage.success('处置记录已保存到当前内存会话')
      } else if (id === 'user-profile') {
        fidelityApi.saveForm(id, { ...form })
        ElMessage.success('个人资料已保存到当前内存会话')
      } else if (id === 'user-error') {
        if (!errorCanSubmit.value) return
        const order = await operationsApi.createOrder({
          recipient: String(form.recipient),
          phone: String(form.phone),
          package_type: String(form.parcel),
          weight_kg: Number(form.weight),
          destination: 'NODE-001 宿舍区智能收货垫',
        })
        await router.push(`/user/orders/${order.id}/success`)
      } else info()
    } catch (error) {
      notify(error)
    } finally {
      busy.value = false
    }
  }
  async function act(label: string, recordId?: string, className = '') {
    const action = label.replace(/\s+/g, '')
    try {
      if (action === '返回首页' && !id.startsWith('home-')) {
        await router.push('/')
        return
      }
      if (
        ['关闭', '关闭节点详情', '关闭消息通知', '暂不登录', '暂不退出', '关闭确认弹窗', '返回首页'].includes(
          action,
        ) ||
        /关闭.*确认/.test(action)
      )
        return close()
      if (action === '取消') {
        if (id === 'user-error') return router.push('/user/send')
        return close()
      }
      if (action === '确认退出登录') {
        session.logout()
        await router.push('/login')
        return
      }
      if (action === '退出登录') {
        if (seed.role === 'USER') {
          await router.push('/user/orders?dialog=logout')
          return
        }
        await ElMessageBox.confirm('确认退出运营账号？', '退出登录', {
          confirmButtonText: '确认退出',
          cancelButtonText: '取消',
        })
        session.logout()
        await router.push('/ops/login')
        return
      }
      if (['去登录', '登录/注册'].includes(action)) {
        await router.push('/login')
        return
      }
      if (action === '普通用户') {
        await router.push('/login')
        return
      }
      if (action === '调度运营') {
        await router.push('/ops/login')
        return
      }
      if (action === '申请注册') {
        await router.push('/register?role=operator')
        return
      }
      if (action.includes('忘记密码')) {
        info()
        return
      }
      if (action === '登录运营工作台') return router.push('/ops/login')
      if (/显示密码|隐藏密码/.test(action)) {
        passwordType.value = passwordType.value === 'password' ? 'text' : 'password'
        return
      }
      if (/刷新图形验证码/.test(action)) {
        form['verification-code'] = ''
        return
      }
      if (['立即下单', '立即寄件', '再寄一单', '寄到此节点'].includes(action)) {
        await router.push('/user/send')
        return
      }
      if (/^查看配送详情$|^查看配送进度$|^查看订单$/.test(action)) {
        if (recordId?.startsWith('ORD-260907-')) await router.push(`/user/orders/${recordId}/success`)
        else
          await router.push({
            path: '/user/orders',
            query: { order: recordId || 'CYXD20260902001' },
          })
        return
      }
      if (/^(个人资料|常用收货节点|消息通知|账号安全)$/.test(action)) {
        if (action === '消息通知') await router.push('/user/profile?section=notifications')
        else {
          await router.push('/user/profile')
          if (action !== '个人资料') info()
        }
        return
      }
      if (action === '张同学') {
        await router.push('/user/profile')
        return
      }
      if (action === '修改密码定期修改密码，保障账号安全') {
        await router.push('/forgot-password/verify')
        return
      }
      if (action === '保存' && id === 'user-profile') return submit()
      if (/全部标为已读|清除已读/.test(action)) {
        for (const group of seed.groups)
          for (const record of group.records) fidelityApi.markRead(`${id}:${record.key}`)
        revision.value++
        ElMessage.success('已更新本次演示的通知状态')
        return
      }
      if (
        /filter-tab|notification-tab|list-tab/.test(className) ||
        ['全部', '待处理', '处理中', '已关闭'].includes(action)
      ) {
        filter.value = label
        return
      }
      if (/查询|搜索|筛选/.test(action)) {
        keyword.value =
          seed.fields
            .filter((field) => /搜索|查询|关键词/.test(field.label))
            .map((field) => String(form[field.key] || '').trim())
            .find(Boolean) || ''
        return
      }
      if (/^NODE-\d+$/.test(action) && id === 'user-stations') {
        await router.push({ path: '/user/stations', query: { node: action } })
        return
      }
      if (action === '立即调度' || /创建Mission并进入确认/.test(action)) {
        if (recordId) await router.push(`/ops/orders/${recordId}`)
        else await router.replace({ path: route.path, query: { dialog: 'create-mission' } })
        return
      }
      if (/确认创建Mission|保存处置记录|提交订单/.test(action)) return submit()
      if (/返回订单列表|^返回$/.test(action)) {
        await router.push('/ops/workbench')
        return
      }
      if (/暂存记录|保存为待调度/.test(action)) {
        fidelityApi.saveForm(id, { ...form })
        ElMessage.success('已保存本地草稿')
        return
      }
      if (/人工中止/.test(action)) {
        if (id === 'ops-mission') inlineDialog.value = true
        else await router.replace({ path: '/ops/exceptions', query: { dialog: 'handle' } })
        return
      }
      if (action === '确认中止') {
        ElMessage.info('本地演示未发送飞行命令')
        close()
        return
      }
      if (/进入任务监控|查看任务|任务监控实时掌握|^查看更多$|查看详细日志/.test(action)) {
        await router.push('/ops/missions')
        return
      }
      if (/进入运营工作台|查看待处理事项/.test(action)) {
        await router.push('/ops/workbench')
        return
      }
      if (/订单调度分配|前往调度/.test(action)) {
        await router.push('/ops/orders')
        return
      }
      if (/异常处置及时|查看异常|查看详情/.test(action) && seed.role === 'OPERATOR') {
        await router.push('/ops/exceptions')
        return
      }
      if (action === '3' || /notifications|notification-button/.test(className)) {
        await router.push('/ops/workbench?drawer=notifications')
        return
      }
      if (action === '刷新数据') {
        revision.value++
        ElMessage.success('已读取本地演示数据')
        return
      }
      if (action === '自动刷新') {
        ElMessage.info('当前为静态演示，不启动实时刷新')
        return
      }
      if (/exception-item/.test(className)) {
        selected.value = recordId || ''
        return
      }
      if (id === 'user-error' && /NODE-003|已停用/.test(action)) {
        form['node-active'] = true
        return
      }
      if (id === 'user-error' && ['+', '−', '增加数量', '减少数量'].includes(action)) {
        form.quantity = String(
          Math.max(1, Number(form.quantity || 1) + (action === '+' || action === '增加数量' ? 1 : -1)),
        )
        return
      }
      if (navPaths[action]) return navigate(action)
      info()
    } catch (error) {
      notify(error)
    }
  }
  return {
    unreadCount,
    form,
    textField,
    busy,
    passwordType,
    inlineDialog,
    rows,
    isFilter,
    display,
    dialogRef,
    close,
    act,
    navigate,
    submit,
    errorBad,
    errorCanSubmit,
    recordClass,
  }
}
