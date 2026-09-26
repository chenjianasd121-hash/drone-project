import { createApiClient } from '@/generated/client'
import { ApiError } from './errors'
import { normalizeTransportError, parseResponse } from './response'

let token: string | null = null
let authenticationRevision = 0
let unauthorized: (requestToken: string) => void = () => undefined
export function configureAuthentication(next: string | null, onUnauthorized?: typeof unauthorized) {
  authenticationRevision++
  token = next
  if (onUnauthorized) unauthorized = onUnauthorized
}
const messages: Record<string, string> = {
  ROUTE_NOT_ENABLED: '所选配送站或收货节点已停用，请重新选择',
  INVALID_PACKAGE: '包裹数量或重量不符合限制，请核对重量上限（本地默认 2 kg）及小数位数',
  INVALID_DATE_RANGE: '开始日期必须早于结束日期',
  VERSION_CONFLICT: '数据已被更新，请刷新后重新确认',
  DEVICE_NOT_ASSIGNABLE: '设备已离线、被占用或待核对，请刷新后重新选择',
  DEVICE_NOT_STARTABLE: 'Agent 未就绪或已离线，请等待设备恢复后重试',
  STATE_TRANSITION_NOT_ALLOWED: '当前状态不允许此操作，请刷新后确认',
  ACTIVE_ORDER_MISSION_EXISTS: '订单已有配送任务，请刷新查看',
  MISSION_START_ALREADY_ACCEPTED: '启动命令已受理，请查看配送进度，不要重复启动',
  CANCELLATION_UNSAFE_AFTER_START: '配送启动已受理，不能再取消订单',
  RECONCILIATION_REQUIRED: '任务需要核对，操作暂不可用',
  ABORT_ALREADY_REQUESTED: '中止请求已受理，请等待 Agent 回传结果',
  EXCEPTION_ALREADY_CLOSED: '该异常已关闭，不能继续修改处置记录',
  CONFIRMATION_REQUIRED: '请先勾选核对确认，再提交处置',
  NO_EXECUTING_MISSION: '当前没有可中止的执行任务，请刷新任务状态',
  NOT_FOUND: '记录不存在或当前账号无权查看',
  REGISTRATION_DISABLED: '当前暂未开放注册',
  REGISTRATION_RATE_LIMITED: '注册请求过于频繁，请稍后重试',
  ACCOUNT_ALREADY_EXISTS: '该手机号或账号已注册，请直接登录',
  CANNOT_DISABLE_CURRENT_ADMIN: '不能停用当前正在登录的管理员账号',
  APPLICATION_ALREADY_REVIEWED: '该运营申请已完成审核，请刷新列表',
  DRONE_ALREADY_EXISTS: '无人机序列号已存在',
  AGENT_ALREADY_EXISTS: 'Agent 标识已存在',
  APRIL_TAG_ALREADY_EXISTS: 'AprilTag ID 已被其他收货节点使用',
  DRONE_ALREADY_BOUND: '该无人机已绑定其他 Agent',
  AGENT_ALREADY_BOUND: '该 Agent 已绑定其他无人机',
  RESOURCE_HAS_ACTIVE_MISSION: '该资源仍有关联的进行中任务，暂时不能停用',
  STATION_DISABLED: '所属配送站已停用，请先启用配送站',
  INVALID_SETTING_SECTION: '系统设置分区不存在',
  INVALID_SETTING: '系统设置内容不符合要求，请检查后重试',
  INVALID_INVITATION_CODE: '运营邀请码或授权码不正确',
  AGREEMENT_REQUIRED: '请阅读并同意当前版本的用户服务协议和隐私说明',
  INVALID_PHONE: '请输入正确的11位手机号码',
  INVALID_REGISTRATION_PASSWORD: '密码需为8-18位，并同时包含字母和数字',
  REGISTRATION_LOCATION_UNAVAILABLE: '所选站点或节点已不可用，请重新选择',
  INVALID_CREDENTIALS: '账号或密码不正确，或账号已被停用',
  UNAUTHENTICATED: '登录已失效，请重新登录',
  CAPTCHA_INVALID: '图形验证码错误或已过期，请输入新图片中的验证码',
  CAPTCHA_RATE_LIMITED: '验证码刷新过于频繁，请稍后重试',
  SMS_CODE_INVALID: '短信验证码不正确',
  SMS_NOT_CONFIGURED: '当前服务未启用开发短信验证码',
  LOGIN_RATE_LIMITED: '登录尝试过于频繁，请稍后重试',
  PASSWORD_RESET_DISABLED: '当前服务未启用密码找回功能',
  PASSWORD_RESET_RATE_LIMITED: '密码找回请求过于频繁，请稍后重试',
  PASSWORD_RESET_IDENTITY_INVALID: '未找到符合条件的普通用户账号，请核对绑定手机号',
  PASSWORD_RESET_TOKEN_INVALID: '身份验证已失效，请重新验证手机号',
  INVALID_RESET_PASSWORD: '新密码需为8-20位，并同时包含字母和数字',
  PASSWORD_UNCHANGED: '新密码不能与原登录密码相同',
  INVALID_PARAMETER: '请求参数不正确，请检查填写内容',
  FORBIDDEN: '当前账号没有访问权限',
}
function transport(authenticated: boolean, explicitToken?: string): typeof fetch {
  return async (input, init) => {
    const original =
      input instanceof Request
        ? new Request(input, init)
        : new Request(new URL(String(input), window.location.origin), init)
    const headers = new Headers(original.headers)
    const requestToken = authenticated ? (explicitToken ?? token) : null
    const requestRevision = authenticationRevision
    if (requestToken) headers.set('Authorization', `Bearer ${requestToken}`)
    else headers.delete('Authorization')
    try {
      const response = await fetch(
        new Request(original, {
          headers,
          cache: 'no-store',
          credentials: 'omit',
          signal: AbortSignal.any([original.signal, AbortSignal.timeout(15000)]),
        }),
      )
      if (response.status === 401 && requestToken && requestRevision === authenticationRevision)
        unauthorized(requestToken)
      await parseResponse(response.clone())
      return response
    } catch (error) {
      if (error instanceof ApiError) {
        error.message =
          messages[error.body.error_code] ??
          (error.status >= 500 ? '服务暂时不可用，请稍后重试' : error.message)
        throw error
      }
      throw normalizeTransportError(error)
    }
  }
}
// Generated paths are /auth/..., so the prefix is supplied only here.
const baseUrl = () => new URL('/api/v1', window.location.origin).href
export const publicClient = () => createApiClient(baseUrl(), transport(false))
export const authenticatedClient = (accessToken?: string) =>
  createApiClient(baseUrl(), transport(true, accessToken))
