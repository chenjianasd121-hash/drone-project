import { ApiError } from './errors'
import type { components } from '@/generated/api'

type ErrorResponse = components['schemas']['ErrorResponse']
export class TransportError extends Error {
  constructor(
    public kind: 'network' | 'timeout' | 'cancelled',
    message: string,
  ) {
    super(message)
  }
}
function isErrorResponse(value: unknown): value is ErrorResponse {
  if (!value || typeof value !== 'object') return false
  return ['error_code', 'message', 'request_id', 'occurred_at'].every(
    (key) => typeof (value as Record<string, unknown>)[key] === 'string',
  )
}
// Shared parsing semantics for the generated client's future transport and Mock tests.
export async function parseResponse(response: Response): Promise<unknown> {
  if (response.ok && response.status === 204) return undefined
  let value: unknown
  try {
    value = await response.json()
  } catch {
    value = undefined
  }
  if (!response.ok) {
    throw new ApiError(
      response.status,
      isErrorResponse(value)
        ? value
        : {
            error_code: 'INVALID_ERROR_RESPONSE',
            message: '服务暂时不可用，请稍后重试',
            request_id: response.headers.get('x-request-id') || 'unavailable',
            occurred_at: '',
          },
    )
  }
  if (value === undefined) throw new TransportError('network', '响应格式不正确')
  return value
}
export function normalizeTransportError(error: unknown): Error {
  if (error instanceof ApiError || error instanceof TransportError) return error
  if (error instanceof DOMException && error.name === 'AbortError')
    return new TransportError('cancelled', '请求已取消')
  if (error instanceof DOMException && error.name === 'TimeoutError')
    return new TransportError('timeout', '请求超时，操作结果可能未知')
  return new TransportError('network', '网络连接不可用')
}
