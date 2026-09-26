import { expect, test } from '../fixtures'

for (const width of [2560, 1920, 1440, 1366]) {
  test(`实际无人机长名称不换行、不挤压图片或状态 ${width}`, async ({ page }) => {
    const names = ['MANUAL-DRONE-1', 'DEMO-SIM-DRONE-1']
    await page.route('**/api/v1/drones?*', (route) =>
      route.fulfill({
        json: {
          items: names.map((name, index) => ({
            drone_id: name,
            drone_name: name,
            agent_id: 'agent-' + index,
            status: 'AVAILABLE',
            flight_controller_type: 'SimulatedFlightController',
            is_online: true,
            can_assign: true,
          })),
          page_no: 1,
          page_size: 100,
          total: 2,
          total_pages: 1,
        },
      }),
    )
    await page.route('**/api/v1/agents?*', (route) =>
      route.fulfill({
        json: {
          items: names.map((name, index) => ({
            agent_id: 'agent-' + index,
            drone_id: name,
            agent_version: 'test',
            status: 'ONLINE',
            is_online: true,
            can_assign: true,
          })),
          page_no: 1,
          page_size: 100,
          total: 2,
          total_pages: 1,
        },
      }),
    )
    await page.setViewportSize({ width, height: width === 2560 ? 1380 : 1000 })
    await page.goto('/ops/login')
    await page.getByPlaceholder('手机号或账号', { exact: true }).fill('operator')
    await page.getByPlaceholder('登录密码', { exact: true }).fill('demo123')
    await page.getByPlaceholder('图形验证码', { exact: true }).fill('7P3K')
    await page.getByRole('button', { name: '登录运营工作台' }).click()
    await expect(page).toHaveURL(/\/ops$/)
    await page.goto('/ops/workbench')
    const rows = page.locator('.fleet-table tbody tr')
    await expect(rows).toHaveCount(2)
    await page.evaluate(() => document.fonts.ready)
    const geometry = await rows.evaluateAll((elements) =>
      elements.map((row) => {
        const item = row.querySelector('.drone-item')!,
          img = item.querySelector('img')!,
          name = item.querySelector('span')!,
          badge = row.querySelector('.status-tag')!
        const r = row.getBoundingClientRect(),
          g = item.getBoundingClientRect(),
          i = img.getBoundingClientRect(),
          n = name.getBoundingClientRect(),
          b = badge.getBoundingClientRect()
        return {
          name: name.textContent,
          title: name.getAttribute('title'),
          whiteSpace: getComputedStyle(name).whiteSpace,
          labelHeight: n.height,
          imageWidth: i.width,
          imageHeight: i.height,
          rowHeight: r.height,
          contained: g.top >= r.top && g.bottom <= r.bottom,
          statusCentered: Math.abs(b.top + b.height / 2 - r.top - r.height / 2) < 2,
        }
      }),
    )
    for (const [index, item] of geometry.entries()) {
      expect(item.name).toBe(names[index])
      expect(item.title).toBe(names[index])
      expect(item.whiteSpace).toBe('nowrap')
      expect(item.labelHeight).toBe(18)
      expect(item.imageWidth).toBe(88)
      expect(item.imageHeight).toBe(40)
      expect(item.contained).toBe(true)
      expect(item.statusCentered).toBe(true)
    }
    expect(geometry[0]!.rowHeight).toBe(geometry[1]!.rowHeight)
    await page.screenshot({ path: `qa/fleet-row-fixed/workbench-${width}.png`, fullPage: true })
  })
}
