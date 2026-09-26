import { expect, test } from '../fixtures'

test.beforeEach(async ({ page }) => {
  await page.goto('/ops/login')
  await page.getByPlaceholder('手机号或账号', { exact: true }).fill('operator')
  await page.getByPlaceholder('登录密码', { exact: true }).fill('demo123')
  await page.getByPlaceholder('图形验证码', { exact: true }).fill('7P3K')
  await page.getByRole('button', { name: '登录运营工作台' }).click()
  await expect(page).toHaveURL(/\/ops$/)
})

for (const width of [2560, 1920, 1440, 1366]) {
  test(`空数据仍保留运营原页面、原素材和全部内容区 ${width}`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({ width, height: width === 2560 ? 1380 : 1000 })
    await page.route(/\/api\/v1\/(orders|missions)(\?.*)?$/, (route) =>
      route.fulfill({ json: { items: [], page_no: 1, page_size: 20, total: 0, total_pages: 0 } }),
    )
    for (const name of ['workbench', 'orders', 'missions']) {
      await page.goto('/ops/' + name)
      const root = page.locator(
        '[data-fidelity="' + (name === 'missions' ? 'ops-mission' : 'ops-' + name) + '"]',
      )
      await expect(root).toBeVisible()
      await expect(page.locator('.live-delivery')).toHaveCount(0)
      if (name === 'workbench') {
        await expect(root.locator('.metrics > .metric')).toHaveCount(4)
        await expect(root.locator('.dashboard-grid > .panel')).toHaveCount(4)
        await expect(root.locator('.metric-art img').first()).toHaveAttribute(
          'src',
          '/delivery-assets/ops-workbench/stat-orders.svg',
        )
        await expect(root.locator('.orders-table')).toContainText('暂无待调度订单')
        await expect(root.locator('.fleet-table')).toContainText('SIM-DRONE-1')
      } else if (name === 'orders') {
        await expect(root.locator('.workspace > .panel')).toHaveCount(3)
        await expect(root.locator('.map-stage .computer-map')).toBeVisible()
        await expect(root.locator('.agent-picture img')).toBeVisible()
        await expect(root.locator('.check-list li')).toHaveCount(10)
        await expect(root.locator('dialog')).toBeHidden()
        await expect(root.getByRole('button', { name: '创建 Mission 并进入确认' })).toBeDisabled()
      } else {
        for (const selector of [
          '.map-panel',
          '.camera-panel',
          '.recognition-panel',
          '.event-panel',
          '.state-card',
        ])
          await expect(root.locator(selector)).toBeVisible()
        await expect(root.locator('#stop-dialog')).toBeHidden()
        await expect(root.locator('.state-step.active')).toHaveCount(0)
        await expect(root.locator('#open-stop')).toBeDisabled()
      }
      await page.evaluate(() => document.fonts.ready)
      await expect
        .poll(() =>
          page.evaluate(() => Array.from(document.images).every((i) => i.complete && i.naturalWidth > 0)),
        )
        .toBe(true)
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)).toBe(false)
      await page.screenshot({ path: `qa/ops-original-restored/${name}-empty-${width}.png`, fullPage: true })
    }
    expect(errors).toEqual([])
  })
}
