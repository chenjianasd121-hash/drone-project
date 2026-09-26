import { expect, test } from '../fixtures'
import type { components } from '../../../src/generated/api'

const id = '813d1f16-622c-4fcb-b930-be4470e18199'
const numbers = [`CW-${id}`, 'CW20260909-000001']

for (const width of [1366, 1440, 1920, 2560]) {
  test(`订单号限定在本列，两处提示已删除 ${width}`, async ({ page }) => {
    let orderNo = numbers[0]!
    await page.route(`**/api/v1/orders/${id}`, (route) => {
      const order: components['schemas']['OrderDetail'] = {
        order_id: id,
        order_no: orderNo,
        user_id: '13800000001',
        station_id: 'STATION-001',
        node_id: 'NODE-001',
        status: 'COMPLETED',
        version: 4,
        active_mission_id: null,
        created_at: '2026-09-09T14:32:40Z',
        updated_at: '2026-09-09T14:34:23Z',
        recipient_name: '测试收件人',
        recipient_phone: '13800000001',
        package_name: '书本',
        package_type: '文具',
        package_quantity: 1,
        package_weight_kg: 1,
        remark: null,
      }
      return route.fulfill({ json: order })
    })
    await page.setViewportSize({ width, height: 1080 })
    await page.goto('/login')
    await page.getByPlaceholder('手机号或账号').fill('13800000001')
    await page.getByPlaceholder('登录密码').fill('demo123')
    await page.getByPlaceholder('验证码', { exact: true }).fill('1234')
    await page.getByRole('button', { name: '登录用户端', exact: true }).click()
    await expect(page).toHaveURL(/\/$/)
    for (const [index, number] of numbers.entries()) {
      orderNo = number
      await page.goto(`/user/orders?order=${id}`)
      await expect(page.locator('#order-title .order-number')).toHaveText(number)
      await expect(page.locator('#order-title .order-number')).toHaveAttribute('title', number)
      await expect(page.getByText('实时位置仅对本人登录账号开放', { exact: true })).toHaveCount(0)
      await expect(page.getByText('仅本人可见', { exact: true })).toHaveCount(0)
      await expect(page.locator('.map-card .privacy, .recipient-heading > span')).toHaveCount(0)
      await page.evaluate(() => document.fonts.ready)
      const layout = await page.locator('.summary').evaluate((summary) => {
        const intro = summary.querySelector('.order-intro')!.getBoundingClientRect()
        const title = summary.querySelector('#order-title')!.getBoundingClientRect()
        const number = summary.querySelector('.order-number')!
        const box = number.getBoundingClientRect()
        const stage = summary.querySelector('.summary-field.stage')!.getBoundingClientRect()
        return {
          titleContained: title.left >= intro.left && title.right <= intro.right,
          numberContained: box.left >= title.left && box.right <= title.right + 1,
          noOverlap: box.right < stage.left,
          clipped: getComputedStyle(number).overflow === 'hidden',
          whiteSpace: getComputedStyle(number).whiteSpace,
          overflow: document.documentElement.scrollWidth > innerWidth + 2,
        }
      })
      expect(layout).toEqual({
        titleContained: true,
        numberContained: true,
        noOverlap: true,
        clipped: true,
        whiteSpace: 'nowrap',
        overflow: false,
      })
      if (index === 0)
        await page.screenshot({ path: `qa/order-summary-fixed/detail-${width}.png`, fullPage: true })
    }
  })
}
