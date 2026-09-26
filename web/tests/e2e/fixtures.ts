import { test as base, expect } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import { installDeliveryFixture } from './delivery/http-fixture'

// HTTP fixtures for existing mock-business UI regression, not live-auth evidence.
const png = fs
  .readFileSync(path.resolve('public/delivery-assets/auth-user/brand-logo.png'))
  .toString('base64')
export const test = base.extend({
  page: async ({ page }, use) => {
    if (process.env.LIVE_AMAP !== '1')
      await page.route('**/_map/config', (route) => route.fulfill({ json: { provider: 'osm' } }))
    if (process.env.LIVE_MAP_TILES !== '1')
      await page.route('https://tile.openstreetmap.org/**', (route) =>
        route.fulfill({
          contentType: 'image/png',
          body: Buffer.from(png, 'base64'),
          headers: { 'Access-Control-Allow-Origin': '*' },
        }),
      )
    let sequence = 0
    const records: Record<string, { password: string; role: string; name: string }> = {
      demo_admin: { password: 'CloudWing2026!', role: 'ADMIN', name: '系统管理员' },
      operator: { password: 'demo123', role: 'OPERATOR', name: '李运营' },
      '13800000001': { password: 'demo123', role: 'USER', name: '张同学' },
    }
    await installDeliveryFixture(page, (id) => records[id]?.role)
    await page.route('**/api/v1/auth/**', async (route) => {
      const request = route.request()
      const url = new URL(request.url())
      if (url.pathname.endsWith('/registration-options'))
        return route.fulfill({
          json: {
            registration_enabled: true,
            operator_registration_enabled: true,
            terms_version: '2026-09-09-v1',
            privacy_version: '2026-09-09-v1',
            locations: {
              stations: [{ station_id: 'STATION-Q', station_name: '清河村配送站' }],
              nodes: [
                { node_id: 'NODE-Q', node_name: '清河村服务点' },
                { node_id: 'NODE-G', node_name: '高新产业园节点' },
              ],
            },
          },
        })
      if (url.pathname.endsWith('/register')) {
        const input = request.postDataJSON()
        let status = 201
        let code = ''
        if (!input.agreed) {
          status = 400
          code = 'AGREEMENT_REQUIRED'
        } else if (input.sms_code !== '1234') {
          status = 400
          code = 'SMS_CODE_INVALID'
        } else if (!['USER', 'OPERATOR'].includes(input.role)) {
          status = 400
          code = 'INVALID_PARAMETER'
        } else if (input.role === 'OPERATOR' && input.invitation_code !== '1234') {
          status = 403
          code = 'INVALID_INVITATION_CODE'
        } else if (records[input.phone]) {
          status = 409
          code = 'ACCOUNT_ALREADY_EXISTS'
        }
        if (code)
          return route.fulfill({
            status,
            json: {
              error_code: code,
              message: code,
              request_id: 'ui-test',
              occurred_at: new Date().toISOString(),
            },
          })
        records[input.phone] = { password: input.password, role: input.role, name: input.display_name }
        return route.fulfill({
          status: 201,
          json: {
            access_token: 'ui-test-' + input.phone,
            expires_at: new Date(Date.now() + 900000).toISOString(),
            user_id: input.phone,
            display_name: input.display_name,
            roles: [input.role],
          },
        })
      }
      if (url.pathname.endsWith('/captcha')) {
        return route.fulfill({
          json: {
            captcha_id: 'ui-test-' + ++sequence,
            image_data_url: 'data:image/png;base64,' + png,
            expires_at: new Date(Date.now() + 120000).toISOString(),
          },
        })
      }

      if (url.pathname.endsWith('/password-reset/verify')) {
        const input = request.postDataJSON()
        if (input.sms_code !== '1234')
          return route.fulfill({
            status: 400,
            json: {
              error_code: 'SMS_CODE_INVALID',
              message: 'Invalid code',
              request_id: 'ui-test',
              occurred_at: new Date().toISOString(),
            },
          })
        return route.fulfill({
          json: {
            reset_token: 'ui-password-reset-token-1234567890',
            phone_masked: String(input.phone).replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2'),
            expires_at: new Date(Date.now() + 300000).toISOString(),
          },
        })
      }

      if (url.pathname.endsWith('/password-reset')) {
        return route.fulfill({ json: { reset_at: new Date().toISOString() } })
      }

      if (url.pathname.endsWith('/login')) {
        const input = request.postDataJSON()
        const record = records[input.username as keyof typeof records]
        if (record?.role === 'USER' && input.sms_code !== '1234')
          return route.fulfill({
            status: 400,
            json: {
              error_code: 'SMS_CODE_INVALID',
              message: 'Invalid code',
              request_id: 'ui-test',
              occurred_at: new Date().toISOString(),
            },
          })
        if (record && record.password === input.password)
          return route.fulfill({
            json: {
              access_token: 'ui-test-' + input.username,
              expires_at: new Date(Date.now() + 900000).toISOString(),
              user_id: input.username,
              display_name: record.name,
              roles: [record.role],
            },
          })
      } else if (url.pathname.endsWith('/me')) {
        const username = request.headers().authorization?.replace('Bearer ui-test-', '')
        const record = records[username as keyof typeof records]
        if (record)
          return route.fulfill({
            json: { user_id: username, display_name: record.name, roles: [record.role] },
          })
      }
      await route.fulfill({
        status: 401,
        json: {
          error_code: 'INVALID_CREDENTIALS',
          message: 'Test credentials rejected',
          request_id: 'ui-test',
          occurred_at: new Date().toISOString(),
        },
      })
    })
    await use(page)
  },
})
export { expect }
export type { Page } from '@playwright/test'
