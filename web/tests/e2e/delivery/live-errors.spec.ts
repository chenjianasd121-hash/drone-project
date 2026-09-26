import { expect, test } from '../fixtures'

test.beforeEach(async ({ page }) => {
  await page.goto('/login')
  await page.getByPlaceholder('手机号或账号').fill('13800000001')
  await page.getByPlaceholder('登录密码').fill('demo123')
  await page.getByPlaceholder('验证码', { exact: true }).fill('1234')
  await page.getByRole('button', { name: '登录用户端', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
})

test('订单接口失败不回退假订单，重试可恢复', async ({ page }) => {
  let unavailable = true
  await page.route('**/api/v1/orders?*', (route) =>
    unavailable
      ? route.fulfill({
          status: 503,
          json: {
            error_code: 'UNAVAILABLE',
            message: 'Unavailable',
            request_id: 'failure-test',
            occurred_at: new Date().toISOString(),
          },
        })
      : route.fallback(),
  )
  await page.goto('/user/orders')
  await expect(page.getByRole('alert').filter({ hasText: '服务暂时不可用' })).toBeVisible()
  await expect(page.locator('.order-card')).toHaveCount(0)
  unavailable = false
  await page.getByRole('button', { name: '查询订单', exact: true }).click()
  await expect(page.locator('.order-card')).toHaveCount(4)
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('下单网络错误保留输入，重试使用同一幂等键', async ({ page }) => {
  const keys: string[] = []
  await page.route('**/api/v1/orders', async (route) => {
    if (route.request().method() !== 'POST') return route.fallback()
    keys.push(route.request().headers()['idempotency-key']!)
    await route.abort('connectionfailed')
  })
  await page.goto('/user/send')
  await page.locator('#recipient-name').fill('重试用户')
  await page.locator('#recipient-phone').fill('13800000000')
  await page.locator('#parcel-name').fill('重试包裹')
  await page.locator('#weight').fill('0.1')
  await page.locator('#agreement').check()
  await page.getByRole('button', { name: '提交订单', exact: true }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.locator('#parcel-name')).toHaveValue('重试包裹')
  await page.getByRole('button', { name: '提交订单', exact: true }).click()
  await expect.poll(() => keys.length).toBe(2)
  expect(keys[0]).toBeTruthy()
  expect(keys[1]).toBe(keys[0])
  await expect(page).toHaveURL(/\/user\/send$/)
})

test('切换到不存在的订单时不残留上一笔详情或操作', async ({ page }) => {
  await page.goto('/user/orders?order=CYXD20260902001')
  await expect(page.getByText('测试收件人', { exact: true })).toBeVisible()
  await page.goto('/user/orders?order=not-owned-or-missing')
  await expect(page.getByRole('alert')).toContainText('记录不存在')
  await expect(page.getByText('测试收件人', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: '申请取消', exact: true })).toBeDisabled()
})
