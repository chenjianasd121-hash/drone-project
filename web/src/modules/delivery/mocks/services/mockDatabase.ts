import { initialDrones, initialOrders } from '@/modules/delivery/mocks/fixtures/initialData'
import type { DeliveryOrder, DroneSummary } from '@/modules/delivery/types/business'

const clone = <T>(value: T): T => structuredClone(value)

class MockDatabase {
  orders: DeliveryOrder[] = clone([...initialOrders])
  drones: DroneSummary[] = clone([...initialDrones])
  handled_alert_ids = new Set<string>()
  next_order_number = 13

  reset() {
    this.orders = clone([...initialOrders])
    this.drones = clone([...initialDrones])
    this.handled_alert_ids.clear()
    this.next_order_number = 13
  }
}

export const mockDatabase = new MockDatabase()
