import fs from 'node:fs/promises'
import path from 'node:path'
import { chromium, expect } from '@playwright/test'

const api = process.env.EXCEPTION_TEST_API
const run = process.env.EXCEPTION_TEST_RUN
const id = process.env.EXCEPTION_TEST_ID
const token = process.env.EXCEPTION_TEST_TOKEN
const expires = process.env.EXCEPTION_TEST_EXPIRY
if (!api || !/^http:\/\/127\.0\.0\.1:\d+$/.test(api) || !run || !id || !token || !expires)
  throw new Error('Run server/scripts/exceptions_web_check.py')
const output = path.resolve('qa/exceptions-live', run)
await fs.mkdir(output, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
  await context.addInitScript(
    ({ token, expires }) => {
      sessionStorage.setItem(
        'cloudwing.auth.v1',
        JSON.stringify({ access_token: token, expires_at: expires }),
      )
    },
    { token, expires },
  )
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  // Forward unchanged API requests to the isolated Java process, never invent business responses.
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url())
    await route.fulfill({ response: await route.fetch({ url: api + url.pathname + url.search }) })
  })
  await page.route('**/_map/config', (route) => route.fulfill({ json: { provider: 'osm' } }))
  const tile = await fs.readFile('public/delivery-assets/auth-user/brand-logo.png')
  await page.route('https://tile.openstreetmap.org/**', (route) =>
    route.fulfill({ contentType: 'image/png', body: tile }),
  )
  await page.goto((process.env.E2E_BASE_URL || 'http://127.0.0.1:5173') + '/ops/exceptions?exception=' + id)
  const panel = page.locator('.detail-panel')
  await expect(panel).toHaveAttribute('data-exception-id', id)
  await expect(page.locator('#operator')).toHaveValue(process.env.EXCEPTION_TEST_OPERATOR)
  await page.locator('#disposal-method').selectOption('MONITOR')
  await page.locator('#disposal-description').fill('已核对模拟遥测并联系现场安全员 ' + run)
  await page.getByRole('button', { name: '暂存记录', exact: true }).click()
  await expect(page.getByText('草稿已保存', { exact: true })).toBeVisible()
  await page.reload()
  await expect(page.locator('#disposal-description')).toHaveValue('已核对模拟遥测并联系现场安全员 ' + run)
  await page.locator('#record-confirm').check()
  await page.getByRole('button', { name: '保存处置记录', exact: true }).click()
  await expect(panel.locator('.pending-badge')).toHaveText('处理中')
  await page.locator('#disposal-method').selectOption('RESOLVED')
  await page.locator('#disposal-description').fill('现场复核完成，关闭模拟异常 ' + run)
  await page.locator('#record-confirm').check()
  await page.getByRole('button', { name: '保存处置记录', exact: true }).click()
  await expect(panel.locator('.pending-badge')).toHaveText('已关闭')
  await page.reload()
  await expect(panel.locator('.pending-badge')).toHaveText('已关闭')
  await expect(page.getByRole('button', { name: '人工中止 Mission', exact: true })).toBeDisabled()
  await page.getByRole('button', { name: '处置历史（2）', exact: true }).click()
  await expect(page.getByRole('dialog', { name: '处置历史' })).toContainText(
    '现场复核完成，关闭模拟异常 ' + run,
  )
  await page.screenshot({ path: path.join(output, 'closed-with-history-1920.png'), fullPage: true })
  expect(errors).toEqual([])
  console.log('[PASS] Browser uses real Java APIs and retains saved MySQL records after reload')
} finally {
  await browser.close()
}
