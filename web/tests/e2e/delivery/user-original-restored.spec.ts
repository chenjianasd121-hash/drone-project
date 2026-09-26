import { expect, test } from '../fixtures'

test.beforeEach(async ({ page }) => {
  await page.goto('/login')
  await page.getByPlaceholder('手机号或账号').fill('13800000001')
  await page.getByPlaceholder('登录密码').fill('demo123')
  await page.getByPlaceholder('验证码', { exact: true }).fill('1234')
  await page.getByRole('button', { name: '登录用户端', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
})

for (const width of [2560, 1920, 1440, 1366]) {
  test(`用户配送追踪和服务站点恢复原模板 ${width}`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({ width, height: width === 2560 ? 1380 : 1000 })
    for (const [route, name] of [
      ['/user/orders', 'user-orders'],
      ['/user/orders?order=CYXD20260902001', 'user-detail'],
      ['/user/stations', 'user-stations'],
      ['/user/stations?node=NODE-001', 'user-node'],
    ] as const) {
      await page.goto(route)
      const root = page.locator(`[data-fidelity="${name}"]`)
      await expect(root).toBeVisible()
      await expect(page.locator('.live-delivery')).toHaveCount(0)
      await expect(page.locator('[data-workspace-header]')).toHaveCount(1)
      if (name === 'user-orders') {
        await expect(root.locator('.order-card')).toHaveCount(4)
        await expect(root.locator('.filter-tab img')).toHaveCount(7)
        await expect(root.locator('.page-banner')).toBeVisible()
        const overlapping = await root.locator('.timeline').evaluateAll((timelines) =>
          timelines.some((timeline) => {
            const labels = Array.from(timeline.querySelectorAll('.step-label')).map((label) =>
              label.getBoundingClientRect(),
            )
            return labels.some((label, index) => index > 0 && labels[index - 1]!.right > label.left + 1)
          }),
        )
        expect(overlapping).toBe(false)
      } else if (name === 'user-detail') {
        for (const selector of ['.summary', '.progress', '.map-card', '.recipient', '.events'])
          await expect(root.locator(selector)).toBeVisible()
        await expect(root.getByText('测试收件人', { exact: true })).toBeVisible()
      } else {
        await expect(root.locator('.station-workspace')).toBeVisible()
        await expect(root.locator('.feature-card')).toHaveCount(3)
        await expect(root.locator('.station-heading')).toContainText('学校配送服务站')
        if (name === 'user-node') await expect(root.locator('#node-drawer')).toContainText('NODE-001')
      }
      await page.evaluate(() => document.fonts.ready)
      await expect
        .poll(() =>
          page.evaluate(() => Array.from(document.images).every((i) => i.complete && i.naturalWidth > 0)),
        )
        .toBe(true)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)
      await page.screenshot({ path: `qa/user-original-restored/${name}-${width}.png`, fullPage: true })
      expect(overflow, route).toBe(false)
    }
    expect(errors).toEqual([])
  })
}
