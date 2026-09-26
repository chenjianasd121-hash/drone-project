export const ORDER_CONFIRM_REASON = '已核对订单、配送路线及执行设备，确认进入调度流程'

export const ORDER_CONFIRM_REASON_OPTIONS = [
  ORDER_CONFIRM_REASON,
  '订单信息完整，配送条件满足，确认进入调度流程',
  '已完成订单复核，确认交由当前设备执行',
]

export const MISSION_START_REASON = '执行模拟配送流程，验证当前任务配置'

export const MISSION_START_REASON_OPTIONS = [
  MISSION_START_REASON,
  '进行任务联调，验证模拟 Agent 与配送流程',
  '执行配送演练，检查路线及设备状态',
]
