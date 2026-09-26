import fs from 'node:fs/promises'
import { chromium, expect } from '@playwright/test'

const api = process.env.CAMPUS_TEST_API
const origin = process.env.E2E_BASE_URL || 'http://127.0.0.1:5173'
if (!api || !/^http:\/\/127\.0\.0\.1:\d+$/.test(api))
  throw new Error('Run server/scripts/campus_web_check.py')
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  ...(process.env.HTTPS_PROXY
    ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } }
    : {}),
})
try {
  const request = await fetch(api + '/api/v1/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      phone: '13' + String(Date.now() % 1000000000).padStart(9, '0'),
      sms_code: '1234',
      password: 'CampusRoute123',
      display_name: '校园路线联调',
      role: 'USER',
      agreed: true,
      terms_version: '2026-09-09-v1',
      privacy_version: '2026-09-09-v1',
    }),
  })
  if (request.status !== 201) throw new Error('Test account registration failed: ' + request.status)
  const identity = await request.json()
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
  await context.addInitScript((value) => sessionStorage.setItem('cloudwing.auth.v1', JSON.stringify(value)), {
    access_token: identity.access_token,
    expires_at: identity.expires_at,
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url())
    await route.fulfill({ response: await route.fetch({ url: api + url.pathname + url.search }) })
  })
  await page.goto(origin + '/user/send')
  await page.getByRole('combobox', { name: '起飞配送站', exact: true }).click()
  await page
    .getByRole('option', { name: '河源职业技术学院电信实训楼配送站 (HYPC-DX-STATION)', exact: true })
    .click()
  await page.getByRole('combobox', { name: '收货节点', exact: true }).click()
  await page
    .getByRole('option', { name: '河源职业技术学院工商管理学院收货节点 (HYPC-GS-NODE)', exact: true })
    .click()
  const map = page.locator('.computer-map')
  await expect(map).toHaveAttribute('data-route-station', 'HYPC-DX-STATION')
  await expect(map).toHaveAttribute('data-route-node', 'HYPC-GS-NODE')
  await expect(map.locator('.geo-route-marker')).toHaveCount(2)
  await page.locator('#recipient-name').fill('模拟收件人')
  await page.locator('#recipient-phone').fill('13800000000')
  await page.locator('#parcel-name').fill('校园演示文具')
  await page.locator('#weight').fill('0.1')
  await page.locator('#notes').fill('CAMPUS_ROUTE_ACCEPTANCE')
  await page.locator('#agreement').check()
  const created = page.waitForResponse((r) => r.url().endsWith('/orders') && r.request().method() === 'POST')
  await page.getByRole('button', { name: '提交订单', exact: true }).click()
  const response = await created
  expect(response.status()).toBe(201)
  const order = await response.json()
  expect(order.station_id).toBe('HYPC-DX-STATION')
  expect(order.node_id).toBe('HYPC-GS-NODE')
  expect(order.active_mission_id).toBeNull()
  await expect(page.getByRole('heading', { name: '订单提交成功' })).toBeVisible()
  await expect(page.locator('.computer-map')).toHaveAttribute('data-route-node', 'HYPC-GS-NODE')
  await page.getByRole('button', { name: '查看配送进度', exact: true }).click()
  await expect(page).toHaveURL(new RegExp('/user/orders\\?order=' + order.order_id))
  await page.reload()
  await expect(page.locator('.computer-map')).toHaveAttribute('data-route-station', 'HYPC-DX-STATION')
  await expect(page.locator('.computer-map .geo-route-marker')).toHaveCount(2)
  await expect(page.locator('.computer-map')).toHaveAttribute('data-map-state', 'ready', { timeout: 40000 })
  await fs.mkdir('qa/campus-route', { recursive: true })
  await page.screenshot({ path: 'qa/campus-route/persisted-order-1920.png', fullPage: true })
  await page.getByRole('button', { name: '申请取消', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: '取消订单', exact: true })
  await dialog.getByRole('textbox').fill('完成地图联调，不执行配送')
  await dialog.getByRole('button', { name: '确认取消', exact: true }).click()
  await expect(page.getByTestId('order-status')).toHaveText('已取消')
  expect(errors).toEqual([])
  await fs.writeFile(
    'qa/campus-route/acceptance.json',
    JSON.stringify(
      {
        passed: true,
        order_id: order.order_id,
        station_id: order.station_id,
        node_id: order.node_id,
        final_status: 'CANCELLED',
        flight_started: false,
      },
      null,
      2,
    ),
  )
  console.log(
    'PASS real campus options, create order, reload, original detail map and preflight cancellation',
  )
} finally {
  await browser.close()
}
