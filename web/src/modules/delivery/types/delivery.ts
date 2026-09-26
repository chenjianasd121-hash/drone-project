import type { Mission, Order, Schema } from '../api/delivery'

export const orderLabels: Record<Schema['OrderStatus'], string> = {
  CREATED: '待确认',
  CONFIRMED: '待分配',
  DISPATCHING: '待开始',
  DELIVERING: '配送中',
  DELIVERED: '已投件',
  COMPLETED: '已完成',
  CANCELLED: '已取消',
  FAILED: '配送失败',
}
export const missionLabels: Record<Schema['MissionStatus'], string> = {
  CREATED: '已创建',
  ASSIGNED: '待开始',
  PREPARING: '准备中',
  TAKEOFF: '起飞',
  EN_ROUTE: '运输中',
  TARGET_APPROACH: '接近目标',
  VISION_SEARCH: '搜索标记',
  VISION_ALIGN: '视觉对准',
  HOVER: '悬停',
  DROP: '投件中',
  DELIVERED: '已投件',
  RETURN_HOME: '返航中',
  COMPLETED: '已完成',
  FAILED: '失败',
  ABORTED: '已中止',
}
export const commandLabels: Record<Schema['CommandStatus'], string> = {
  CREATED: '已受理',
  SENT: '已发送',
  RECEIVED: 'Agent 已接收',
  ACKNOWLEDGED: 'Agent 已确认',
  EXECUTING: '执行中',
  SUCCEEDED: '命令成功',
  REJECTED: '命令被拒绝',
  FAILED: '命令失败',
  TIMED_OUT: '命令超时',
}
export function time(value?: string | null) {
  return value ? new Date(value).toLocaleString('zh-CN', { hour12: false }) : '暂无'
}
export function terminal(status: Schema['MissionStatus']) {
  return ['COMPLETED', 'FAILED', 'ABORTED'].includes(status)
}
export function canCancel(order: Order, mission?: Mission) {
  return (
    ['CREATED', 'CONFIRMED'].includes(order.status) ||
    (order.status === 'DISPATCHING' &&
      !!mission &&
      mission.status === 'ASSIGNED' &&
      !mission.start_command_id &&
      !mission.is_reconciliation_required &&
      !mission.has_event_gap)
  )
}
export function canAssign(drone: Schema['DroneSummary'], agent?: Schema['AgentSummary']) {
  return (
    drone.flight_controller_type === 'SimulatedFlightController' &&
    drone.status === 'AVAILABLE' &&
    !!drone.can_assign &&
    !!agent?.can_assign &&
    agent.drone_id === drone.drone_id &&
    drone.agent_id === agent.agent_id &&
    !!drone.is_online &&
    !!agent.is_online &&
    !drone.is_busy &&
    !agent.is_busy &&
    !drone.is_reconciliation_required &&
    !agent.is_reconciliation_required
  )
}
