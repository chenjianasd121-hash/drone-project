// Generated from the source OpenAPI; not enabled in the Mock application.
import createClient from 'openapi-fetch'
import type { paths } from './api'
export const createApiClient = (baseUrl: string, transport: typeof fetch) => createClient<paths>({ baseUrl, fetch: transport })
