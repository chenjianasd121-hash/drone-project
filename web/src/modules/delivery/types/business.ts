export type OrderStatus = 'pending' | 'scheduled' | 'delivering' | 'completed' | 'exception'

export interface DeliveryOrder {
  id: string
  origin: string
  destination: string
  package_type: string
  created_at: string
  status: OrderStatus
  recipient: string
  phone: string
  weight_kg: number
}

export interface DroneSummary {
  id: string
  status: 'online' | 'offline'
  mission_id: string | null
  battery_percent: number | null
  agent_connected: boolean
}

export interface AppError {
  kind: 'http' | 'network' | 'timeout' | 'cancelled' | 'mock'
  status?: number
  error_code: string
  message: string
  request_id: string
  occurred_at: string
  details?: Record<string, unknown>
}
