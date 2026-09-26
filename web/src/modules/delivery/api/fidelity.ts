import seeds from '@/modules/delivery/mocks/fixtures/fidelity.json'
import { shallowReactive } from 'vue'
import { mockDatabase } from '@/modules/delivery/mocks/services/mockDatabase'
import type { FidelityRecord, FidelitySeed } from '@/modules/delivery/types/fidelity'
import type { DeliveryOrder } from '@/modules/delivery/types/business'

const source: Record<string, FidelitySeed> = seeds
const formState = new Map<string, Record<string, string | boolean>>()
const unreadState = shallowReactive(new Map<string, boolean>())

export const fidelityApi = {
  seed(id: string): FidelitySeed {
    return structuredClone(source[id])
  },
  form(id: string) {
    return { ...(formState.get(id) || source[id]?.form || {}) }
  },
  saveForm(id: string, form: Record<string, string | boolean>) {
    formState.set(id, { ...form })
  },
  unread(id: string) {
    return unreadState.get(id) !== false
  },
  markRead(id: string) {
    unreadState.set(id, false)
  },
  notificationCount(id: 'user-notifications' | 'ops-notifications') {
    const records = source[id].groups.find((group) => group.className === 'unread-list')?.records || []
    return records.filter((record) => unreadState.get(`${id}:${record.key}`) !== false).length
  },
  records(id: string, group: string): FidelityRecord[] {
    const definition = source[id].groups.find((item) => item.key === group)
    const result = structuredClone(definition?.records || [])
    if (
      (id === 'user-orders' && definition?.className === 'orders') ||
      (id === 'ops-workbench' && group === 'g0')
    ) {
      const pending =
        id === 'user-orders' ? result.find((row) => row.className.includes('pending')) : result[0]
      if (pending)
        for (const order of [...mockDatabase.orders]
          .reverse()
          .filter((order) => order.id.startsWith('ORD-260907-'))) {
          const row = structuredClone(pending)
          const previousId = row.key
          row.key = order.id
          row.texts = row.texts.map((value) => value.replaceAll(previousId, order.id))
          if (id === 'user-orders')
            row.texts = row.texts.map((value) =>
              value.startsWith('包裹名称：')
                ? `包裹名称： ${order.package_type}`
                : value.startsWith('重量：')
                  ? `重量： ${order.weight_kg.toFixed(2)} kg`
                  : value,
            )
          else row.texts.splice(0, 4, order.id, order.origin, order.destination, order.package_type)
          row.search = `${order.id} ${order.recipient} ${order.destination} ${order.package_type}`
          result.unshift(row)
        }
    }
    if (id === 'ops-workbench' && group === 'g0')
      for (const row of result) {
        if (mockDatabase.orders.find((order) => order.id === row.key)?.status === 'scheduled')
          row.texts = row.texts.map((value) =>
            value === '待确认' ? '待分配' : value === '立即调度' ? '已受理' : value,
          )
      }
    return result
  },
  ensureOrder(id: string) {
    if (!mockDatabase.orders.some((order) => order.id === id)) {
      const template =
        mockDatabase.orders.find((order) => order.status === 'pending') || mockDatabase.orders[0]
      mockDatabase.orders.push({ ...structuredClone(template), id, status: 'pending' })
    }
  },
  order(id: string): DeliveryOrder | undefined {
    const value = mockDatabase.orders.find((order) => order.id === id)
    return value ? structuredClone(value) : undefined
  },
  rejectUnimplemented(message: string): never {
    throw new Error(message)
  },
}
