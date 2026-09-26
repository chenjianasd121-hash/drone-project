import { beforeEach, describe, expect, it } from 'vitest'

import { operationsApi } from '@/modules/delivery/api/operations'
import { mockDatabase } from '@/modules/delivery/mocks/services/mockDatabase'

describe('共享内存 Mock', () => {
  beforeEach(() => mockDatabase.reset())

  it('用户新建订单后运营列表读取同一记录', async () => {
    const order = await operationsApi.createOrder({
      destination: 'NODE-002 图书馆收货垫',
      package_type: '图书教材',
      recipient: '测试用户',
      phone: '13800000002',
      weight_kg: 1.5,
    })
    const all = await operationsApi.listOrders()
    expect(all[0]?.id).toBe(order.id)
    expect(all[0]?.status).toBe('pending')
  })

  it('调度只把待确认订单改为待分配，不伪造起飞完成', async () => {
    const order = (await operationsApi.listOrders()).find((item) => item.status === 'pending')
    expect(order).toBeDefined()
    const updated = await operationsApi.scheduleOrder(order!.id)
    expect(updated.status).toBe('scheduled')
    await expect(operationsApi.scheduleOrder(order!.id)).rejects.toThrow('当前订单状态不允许调度')
  })
})
