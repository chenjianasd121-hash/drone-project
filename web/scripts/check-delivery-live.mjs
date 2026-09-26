import fs from 'node:fs/promises'
import path from 'node:path'
import { chromium, expect } from '@playwright/test'

const origin = process.env.E2E_BASE_URL || 'http://127.0.0.1:5173'
const api = process.env.DELIVERY_TEST_API
const agentId = process.env.DELIVERY_TEST_AGENT
const droneId = process.env.DELIVERY_TEST_DRONE
const run = process.env.DELIVERY_TEST_RUN
if (
  !api ||
  !/^http:\/\/127\.0\.0\.1:\d+$/.test(api) ||
  !run ||
  !agentId?.startsWith('WEB-CHECK-A-') ||
  !droneId?.startsWith('WEB-CHECK-D-')
)
  throw new Error('Run server/scripts/delivery_web_check.py')
const output = path.resolve('qa/delivery-live', run)
await fs.mkdir(output, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const errors = []
let serial = 0
async function account(role) {
  const response = await fetch(api + '/api/v1/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      phone: '13' + String((Date.now() + serial++) % 1000000000).padStart(9, '0'),
      sms_code: '1234',
      password: 'Delivery123',
      display_name: '配送联调' + role,
      role,
      agreed: true,
      terms_version: '2026-09-09-v1',
      privacy_version: '2026-09-09-v1',
      ...(role === 'OPERATOR' ? { invitation_code: '1234', station_id: 'SIM-STATION-1' } : {}),
    }),
  })
  if (response.status !== 201)
    throw new Error('Test registration rejected: ' + response.status + ' ' + (await response.text()))
  return response.json()
}
async function call(identity, method, route, body, expected = 200) {
  const response = await fetch(api + '/api/v1' + route, {
    method,
    headers: {
      Authorization: `Bearer ${identity.access_token}`,
      'Content-Type': 'application/json',
      ...(method === 'POST' ? { 'Idempotency-Key': crypto.randomUUID() } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  expect(response.status, method + ' ' + route + ' ' + (await response.clone().text())).toBe(expected)
  return response.json()
}
async function pageFor(identity) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  await context.addInitScript(
    (value) =>
      sessionStorage.setItem(
        'cloudwing.auth.v1',
        JSON.stringify({ access_token: value.access_token, expires_at: value.expires_at }),
      ),
    identity,
  )
  const page = await context.newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  // Forward unchanged requests to the isolated real backend; no fabricated business responses.
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url())
    try {
      await route.fulfill({ response: await route.fetch({ url: api + url.pathname + url.search }) })
    } catch (e) {
      if (!page.isClosed() && !String(e).includes('Target')) throw e
    }
  })
  return page
}
async function screenshot(page, name, widths = [1440, 2560]) {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 })
    await page.evaluate(() => document.fonts.ready)
    await expect
      .poll(() =>
        page.evaluate(() => Array.from(document.images).every((i) => i.complete && i.naturalWidth > 0)),
      )
      .toBe(true)
    await page.screenshot({ path: path.join(output, name + '-' + width + '.png'), fullPage: true })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2),
      name + ' overflow ' + width,
    ).toBe(false)
  }
  await page.setViewportSize({ width: 1440, height: 1000 })
}
async function confirmation(page, name, button, reason) {
  const dialog = page.getByRole('dialog', { name, exact: true })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('button', { name: button, exact: true })).toBeDisabled()
  if (reason) await dialog.getByRole('textbox', { name: '操作原因' }).fill(reason)
  await dialog.getByRole('checkbox').check()
  await dialog.getByRole('button', { name: button, exact: true }).click()
}
try {
  const user = await account('USER')
  const operator = await account('OPERATOR')
  const other = await account('USER')
  await expect
    .poll(
      async () => {
        for (let page = 1; page <= 100; page++) {
          const result = await call(operator, 'GET', '/agents?page_size=100&page_no=' + page)
          const agent = result.items.find((a) => a.agent_id === agentId)
          if (agent) return agent.can_assign
          if (page >= result.total_pages) return false
        }
      },
      { timeout: 25000 },
    )
    .toBe(true)
  const userPage = await pageFor(user)
  const opsPage = await pageFor(operator)
  const otherPage = await pageFor(other)
  await otherPage.goto(origin + '/user/orders')
  await expect(otherPage.getByText('暂无符合条件的订单')).toBeVisible()
  await userPage.goto(origin + '/user/stations')
  await expect(userPage.getByRole('heading', { name: '服务站点与收货节点' })).toBeVisible()
  await screenshot(userPage, 'locations')
  await userPage.goto(origin + '/user/send?station=SIM-STATION-1&node=SIM-NODE-1')
  const submit = userPage.getByRole('button', { name: '提交订单', exact: true })
  await expect(submit).toBeDisabled()
  await userPage.locator('#recipient-name').fill('模拟收件人')
  await userPage.locator('#recipient-phone').fill('13800000000')
  await userPage.locator('#parcel-name').fill('联调文具包-' + run)
  await userPage.locator('#quantity').fill('2')
  await userPage.locator('#weight').fill('-0.1')
  await userPage.locator('#notes').fill('仅测试模拟配送，不连接真实飞控')
  await userPage.locator('#agreement').check()
  await submit.click()
  await expect(userPage.getByRole('alert').filter({ hasText: '大于 0' })).toBeVisible()
  await userPage.locator('#weight').fill('0.1')
  await screenshot(userPage, 'send')
  let createCount = 0
  userPage.on('request', (r) => {
    if (r.method() === 'POST' && r.url().endsWith('/orders')) createCount++
  })
  const createdResponse = userPage.waitForResponse(
    (r) => r.url().endsWith('/orders') && r.request().method() === 'POST',
  )
  await submit.evaluate((button) => {
    button.click()
    button.click()
  })
  const response = await createdResponse
  expect(response.status()).toBe(201)
  const order = await response.json()
  await expect(userPage).toHaveURL(new RegExp(order.order_id + '/success'))
  await expect(userPage.getByRole('heading', { name: '订单提交成功' })).toBeVisible()
  await expect(userPage.getByText('联调文具包-' + run)).toBeVisible()
  await screenshot(userPage, 'order-success')
  await userPage.getByRole('button', { name: '查看配送进度', exact: true }).click()
  await expect(userPage.getByTestId('order-status')).toHaveText('待确认')
  await userPage.reload()
  await expect(userPage.getByText('模拟收件人', { exact: true })).toBeVisible()
  expect(createCount).toBe(1)
  await call(other, 'GET', '/orders/' + order.order_id, null, 404)
  await call(
    user,
    'POST',
    '/orders/' + order.order_id + '/confirm',
    { reason: '越权测试', expected_version: 0 },
    403,
  )
  await screenshot(userPage, 'order-created')
  await opsPage.goto(origin + '/ops/workbench?orders=all')
  await opsPage.getByRole('searchbox', { name: '搜索订单号或节点编号' }).fill(order.order_no)
  await expect(opsPage.locator('.orders-table tbody tr')).toHaveCount(1)
  await expect(opsPage.locator('.orders-table tbody tr').first()).toContainText(order.order_no)
  await opsPage.getByRole('button', { name: '立即调度', exact: true }).click()
  await expect(opsPage.getByRole('button', { name: '创建 Mission 并进入确认' })).toBeDisabled()
  await opsPage.getByRole('button', { name: '确认订单', exact: true }).click()
  await confirmation(opsPage, '确认订单', '确认通过', '模拟包裹信息已核对')
  await expect(opsPage.getByTestId('order-status')).toHaveText('待分配')
  await call(
    operator,
    'POST',
    '/orders/' + order.order_id + '/confirm',
    { reason: '旧版本测试', expected_version: 0 },
    409,
  )
  const offline = opsPage.locator('.device-card.unavailable input')
  if (await offline.count()) await expect(offline.first()).toBeDisabled()
  await opsPage.getByRole('radio', { name: `选择 ${droneId}`, exact: true }).check()
  await screenshot(opsPage, 'dispatch')
  const assignedResponse = opsPage.waitForResponse(
    (r) => r.url().endsWith('/missions') && r.request().method() === 'POST',
  )
  await opsPage.getByRole('button', { name: '创建 Mission 并进入确认' }).click()
  await confirmation(opsPage, '确认创建 Mission', '确认创建 Mission')
  const assigned = await assignedResponse
  expect(assigned.status()).toBe(201)
  const mission = await assigned.json()
  await expect(opsPage).toHaveURL(new RegExp('/ops/missions/' + mission.mission_id))
  expect((await call(operator, 'GET', '/missions/' + mission.mission_id)).start_command_id).toBeNull()
  await call(other, 'GET', '/missions/' + mission.mission_id, null, 404)
  await call(other, 'GET', '/missions/' + mission.mission_id + '/events', null, 404)
  await opsPage.getByRole('button', { name: '开始模拟配送', exact: true }).click()
  const startedResponse = opsPage.waitForResponse(
    (r) => r.url().endsWith('/start') && r.request().method() === 'POST',
  )
  await confirmation(opsPage, '确认开始模拟配送', '确认开始', '前端模拟配送联调')
  expect((await startedResponse).status()).toBe(202)
  await opsPage.reload()
  await expect(opsPage.getByRole('button', { name: '开始模拟配送', exact: true })).toHaveCount(0)
  await expect
    .poll(async () => (await call(user, 'GET', '/orders/' + order.order_id)).status, { timeout: 90000 })
    .toBe('COMPLETED')
  await expect(opsPage.getByTestId('mission-status')).toHaveText('已完成', { timeout: 15000 })
  await userPage.bringToFront()
  await expect(userPage.getByTestId('order-status')).toHaveText('已完成', { timeout: 15000 })
  await expect(userPage.getByTestId('mission-status')).toHaveText('已完成', { timeout: 15000 })
  const events = await call(user, 'GET', `/missions/${mission.mission_id}/events`)
  expect(events.length).toBeGreaterThan(5)
  expect(events.every((e) => e.is_simulated)).toBe(true)
  expect(events.map((e) => e.sequence)).toEqual(events.map((_, i) => i + 1))
  await screenshot(userPage, 'user-completed')
  await screenshot(opsPage, 'mission-completed')
  await userPage.goto(origin + '/user/orders')
  await expect(userPage.getByText(order.order_no)).toBeVisible()
  await screenshot(userPage, 'user-orders')
  const draft = await call(
    user,
    'POST',
    '/orders',
    {
      station_id: 'SIM-STATION-1',
      node_id: 'SIM-NODE-1',
      recipient_name: '取消测试',
      recipient_phone: '13800000000',
      package_name: '取消用测试订单',
      package_type: '日用品',
      package_quantity: 1,
      package_weight_kg: 0.1,
    },
    201,
  )
  await userPage.goto(origin + '/user/orders?order=' + draft.order_id)
  await userPage.getByRole('button', { name: '申请取消', exact: true }).click()
  const cancelDialog = userPage.getByRole('dialog', { name: '取消订单', exact: true })
  await cancelDialog.getByRole('textbox').fill('联调取消测试')
  await cancelDialog.getByRole('button', { name: '确认取消', exact: true }).click()
  await expect(userPage.getByTestId('order-status')).toHaveText('已取消')
  expect(errors).toEqual([])
  await fs.writeFile(
    path.join(output, 'result.json'),
    JSON.stringify(
      {
        passed: true,
        run,
        order_id: order.order_id,
        mission_id: mission.mission_id,
        cancelled_order_id: draft.order_id,
        event_count: events.length,
        is_simulated: true,
        browser_errors: errors,
      },
      null,
      2,
    ),
  )
  console.log(
    'PASS browser order, persistence, ownership, filtering, confirmation, assignment, simulation start, reload, progress, cancellation and desktop layout',
  )
} finally {
  await browser.close()
}
