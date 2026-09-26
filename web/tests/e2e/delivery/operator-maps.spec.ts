import { expect, test } from '../fixtures'

test.beforeEach(async ({ page, context }) => {
  await context.grantPermissions(['geolocation'])
  await context.setGeolocation({ latitude: 31.2304, longitude: 121.4737, accuracy: 30 })
  await page.goto('/ops/login')
  await page.getByPlaceholder('手机号或账号', { exact: true }).fill('operator')
  await page.getByPlaceholder('登录密码', { exact: true }).fill('demo123')
  await page.getByPlaceholder('图形验证码', { exact: true }).fill('7P3K')
  await page.getByRole('button', { name: '登录运营工作台' }).click()
  await expect(page).toHaveURL(/\/ops$/)
})

for (const width of [1366, 1920, 2560]) {
  test(`运营地图按数据库点位展示，空任务不显示假图标 ${width}`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({ width, height: 1080 })
    for (const [path, name, selector] of [
      ['/ops/workbench', 'workbench', '.geo-route-marker'],
      ['/ops/missions', 'mission', '.geo-route-marker'],
      ['/ops/missions?variant=full', 'mission-full', '.geo-route-marker'],
    ]) {
      await page.goto(path!)
      const map = page.locator('.computer-map')
      await expect(map).toHaveCount(1)
      await expect(map).toHaveAttribute('data-location-state', /^(tracking|cached)$/)
      await expect(map).toHaveAttribute('data-map-state', 'ready', { timeout: 25000 })
      await page.evaluate(() => document.fonts.ready)
      const boxes = () =>
        page.locator(selector!).evaluateAll((elements) =>
          elements.map((element) => {
            const { x, y, width, height } = element.getBoundingClientRect()
            return [x, y, width, height].map(Math.round)
          }),
        )
      const before = await boxes()
      expect(before.length).toBe(name === 'workbench' ? 2 : 0)
      const zoom = Number(await map.getAttribute('data-map-zoom'))
      await page.getByRole('button', { name: '放大地图', exact: true }).click()
      await expect(map).toHaveAttribute('data-map-zoom', String(Math.min(zoom + 1, 19)))
      if (before.length) expect(await boxes()).not.toEqual(before)
      const canvas = await map.locator('.computer-map-canvas').boundingBox()
      expect(canvas).not.toBeNull()
      await page.mouse.move(canvas!.x + canvas!.width * 0.5, canvas!.y + canvas!.height * 0.65)
      await page.mouse.down()
      await page.mouse.move(canvas!.x + canvas!.width * 0.6, canvas!.y + canvas!.height * 0.7, { steps: 10 })
      await page.mouse.up()
      await expect(map.locator('.geo-route-drone')).toHaveCount(0)
      if (before.length) expect(await boxes()).not.toEqual(before)
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)).toBe(false)
      await expect(map).toHaveAttribute('data-map-state', 'ready', { timeout: 25000 })
      await page.screenshot({
        path: `qa/operator-maps/${process.env.LIVE_MAP_TILES === '1' ? 'real' : 'fixture'}-${name}-${width}.png`,
        fullPage: true,
      })
    }
    expect(errors).toEqual([])
  })
}

test('通知界面与异常页小地图同样接入，不改变小地图尺寸', async ({ page }) => {
  for (const path of [
    '/ops/workbench?drawer=notifications',
    '/ops/exceptions',
    '/ops/exceptions?dialog=handle',
  ]) {
    await page.goto(path)
    const map = page.locator('.computer-map')
    await expect(map).toHaveAttribute('data-map-state', 'ready')
    if (path.startsWith('/ops/exceptions')) {
      await expect(map).toHaveClass(/computer-map-compact/)
      await expect(map.locator('.geo-route-marker')).toHaveCount(0)
      await expect(map.getByText('未关联真实任务', { exact: true }).first()).toBeVisible()
      const fit = await map.evaluate((root) => {
        const map = root.getBoundingClientRect(),
          tools = root.querySelector('.computer-map-tools')!.getBoundingClientRect()
        return (
          tools.left >= map.left &&
          tools.right <= map.right + 1 &&
          tools.top >= map.top &&
          tools.bottom <= map.bottom
        )
      })
      expect(fit).toBe(true)
    }
  }
})
