import { authenticatedClient } from '@/api/http'
import { ApiError } from '@/api/errors'
import type { components, operations } from '@/generated/api'

export type ExceptionSummary = components['schemas']['ExceptionSummary']
export type ExceptionDetail = components['schemas']['ExceptionDetail']
export type ExceptionQuery = NonNullable<operations['listExceptions']['parameters']['query']>
export type ExceptionMethod = components['schemas']['ExceptionMethod']

function data<T>(result: { data?: T }) {
  if (result.data === undefined) throw new Error('异常接口响应不完整，请刷新后重试')
  return result.data
}
export const exceptionsApi = {
  async list(query: ExceptionQuery, signal?: AbortSignal) {
    try {
      return data(await authenticatedClient().GET('/exceptions', { params: { query }, signal }))
    } catch (error) {
      if (error instanceof ApiError && error.status === 404)
        throw new Error('异常接口尚未加载，请重启更新后的后端服务')
      throw error
    }
  },
  async stats(signal?: AbortSignal) {
    return data(await authenticatedClient().GET('/exceptions/stats', { signal }))
  },
  async activity(signal?: AbortSignal) {
    return data(
      await authenticatedClient().GET('/exceptions/activity', { params: { query: { limit: 8 } }, signal }),
    )
  },
  async detail(exception_id: string, signal?: AbortSignal) {
    return data(
      await authenticatedClient().GET('/exceptions/{exception_id}', {
        params: { path: { exception_id } },
        signal,
      }),
    )
  },
  async draft(exception_id: string, body: components['schemas']['ExceptionDraftRequest'], key: string) {
    return data(
      await authenticatedClient().POST('/exceptions/{exception_id}/draft', {
        params: { path: { exception_id }, header: { 'Idempotency-Key': key } },
        body,
      }),
    )
  },
  async record(
    exception_id: string,
    body: components['schemas']['ExceptionDispositionRequest'],
    key: string,
  ) {
    return data(
      await authenticatedClient().POST('/exceptions/{exception_id}/records', {
        params: { path: { exception_id }, header: { 'Idempotency-Key': key } },
        body,
      }),
    )
  },
  async abort(exception_id: string, body: components['schemas']['ExceptionAbortRequest'], key: string) {
    return data(
      await authenticatedClient().POST('/exceptions/{exception_id}/abort', {
        params: { path: { exception_id }, header: { 'Idempotency-Key': key } },
        body,
      }),
    )
  },
}
