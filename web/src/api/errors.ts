import type { components } from '@/generated/api'

export class ApiError extends Error {
  constructor(
    public status: number,
    public body: components['schemas']['ErrorResponse'],
  ) {
    super(body.message)
  }
}
export function fail(status: number, message: string, errorCode = 'INVALID_PARAMETER'): never {
  throw new ApiError(status, {
    error_code: errorCode,
    message,
    request_id: `mock-${status}`,
    occurred_at: '2026-09-08T02:00:00Z',
  })
}
