import { mockDatabase } from '@/modules/delivery/mocks/services/mockDatabase'
import type { DeliveryOrder, DroneSummary } from '@/modules/delivery/types/business'

const wait = (milliseconds = 120) => new Promise((resolve) => window.setTimeout(resolve, milliseconds))

export const operationsApi = {
  async listOrders(): Promise<DeliveryOrder[]> {
    await wait()
    return structuredClone(mockDatabase.orders)
  },
  async listDrones(): Promise<DroneSummary[]> {
    await wait()
    return structuredClone(mockDatabase.drones)
  },
  async scheduleOrder(orderId: string): Promise<DeliveryOrder> {
    await wait()
    const order = mockDatabase.orders.find((item) => item.id === orderId)
    if (!order) throw new Error('订单不存在或不可访问')
    if (order.status !== 'pending') throw new Error('当前订单状态不允许调度')
    order.status = 'scheduled'
    return structuredClone(order)
  },
  async createOrder(
    input: Pick<DeliveryOrder, 'destination' | 'package_type' | 'recipient' | 'phone' | 'weight_kg'>,
  ): Promise<DeliveryOrder> {
    await wait()
    const id = `ORD-260907-${String(mockDatabase.next_order_number++).padStart(4, '0')}`
    const order: DeliveryOrder = {
      id,
      origin: '清远镇中心学校服务站',
      destination: input.destination,
      package_type: input.package_type,
      recipient: input.recipient,
      phone: input.phone,
      weight_kg: input.weight_kg,
      created_at: '2026-09-07T03:30:00Z',
      status: 'pending',
    }
    mockDatabase.orders.unshift(order)
    return structuredClone(order)
  },
  async acknowledgeAlert(alertId: string): Promise<void> {
    await wait()
    mockDatabase.handled_alert_ids.add(alertId)
  },
}
