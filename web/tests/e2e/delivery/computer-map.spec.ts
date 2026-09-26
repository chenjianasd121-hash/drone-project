import { expect, test } from '../fixtures'

test.beforeEach(async ({ page, context }) => {
  await context.grantPermissions(['geolocation'])
  await context.setGeolocation({ latitude: 31.2304, longitude: 121.4737, accuracy: 30 })
  await page.goto('/login')
  await page.getByPlaceholder('手机号或账号').fill('13800000001')
  await page.getByPlaceholder('登录密码').fill('demo123')
  await page.getByPlaceholder('验证码', { exact: true }).fill('1234')
  await page.getByRole('button', { name: '登录用户端', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
})

test('真实地图底图加载', async ({ page }) => {
  const denied: string[] = []
  page.on('response', async (response) => {
    if (response.url().startsWith('https://tile.openstreetmap.org/')) {
      const headers = await response.allHeaders()
      if (headers['x-blocked']) denied.push(headers['x-blocked'])
    }
  })
  await page.goto('/user/stations')
  const map = page.locator('.computer-map')
  await map.getByRole('button', { name: '定位电脑位置', exact: true }).click()
  await expect(map).toHaveAttribute('data-location-state', 'tracking')
  await expect(map).toHaveAttribute('data-map-state', 'ready', { timeout: 25000 })
  await expect(map).toHaveAttribute('data-map-zoom', '15')
  await expect(map.locator('.leaflet-tile-loaded').first()).toBeVisible()
  await expect(map.locator('.leaflet-control-attribution')).toContainText('OpenStreetMap')
  await page.screenshot({
    path: `qa/computer-map/${process.env.LIVE_MAP_TILES === '1' ? 'real-tiles' : 'fixture-tiles'}.png`,
    fullPage: true,
  })
  expect(denied, '地图服务不能返回限制访问提示图片').toEqual([])
})

test('地理覆盖物随缩放与拖动移动，电脑定位与路线取景独立', async ({ page, context }) => {
  for (const [path, selector] of [['/user/stations', '.geo-route-station, .geo-route-node']]) {
    await page.goto(path!)
    const map = page.locator('.computer-map')
    await map.getByRole('button', { name: '定位电脑位置', exact: true }).click()
    await expect(map).toHaveAttribute('data-location-state', 'tracking')
    await expect(map).toHaveAttribute('data-map-state', 'ready')
    const overlays = page.locator(selector!)
    await expect(overlays.first()).toBeVisible()
    const boxes = () =>
      overlays.evaluateAll((elements) =>
        elements.map((element) => {
          const { x, y, width, height } = element.getBoundingClientRect()
          return [x, y, width, height].map(Math.round)
        }),
      )
    await map.getByRole('button', { name: '查看完整配送路线' }).click()
    const before = await boxes()
    const zoom = Number(await map.getAttribute('data-map-zoom'))
    await page.getByRole('button', { name: '放大地图', exact: true }).click()
    await expect(map).toHaveAttribute('data-map-zoom', String(Math.min(zoom + 1, 19)))
    expect(await boxes()).not.toEqual(before)
    const canvas = await map.locator('.computer-map-canvas').boundingBox()
    expect(canvas).not.toBeNull()
    const wheelZoom = Number(await map.getAttribute('data-map-zoom'))
    await page.mouse.move(canvas!.x + canvas!.width * 0.5, canvas!.y + canvas!.height * 0.5)
    await page.mouse.wheel(0, -600)
    await expect.poll(async () => Number(await map.getAttribute('data-map-zoom'))).toBeGreaterThan(wheelZoom)
    await page.mouse.move(canvas!.x + canvas!.width * 0.5, canvas!.y + canvas!.height * 0.65)
    await page.mouse.down()
    await page.mouse.move(canvas!.x + canvas!.width * 0.6, canvas!.y + canvas!.height * 0.7, { steps: 10 })
    await page.mouse.up()
    await expect(map.getByRole('status')).toHaveText('服务点位')
    expect(await boxes()).not.toEqual(before)
    await map.getByRole('button', { name: '定位电脑位置', exact: true }).click()
    await context.setGeolocation({ latitude: 31.231, longitude: 121.474, accuracy: 35 })
    await expect(map.getByRole('status')).toHaveText('电脑位置')
    if (process.env.LIVE_MAP_TILES === '1') {
      await expect(map).toHaveAttribute('data-map-state', 'ready', { timeout: 25000 })
      await page.screenshot({
        path: `qa/computer-map/real-${path!.startsWith('/user/send') ? 'send' : path!.startsWith('/user/orders') ? 'detail' : 'stations'}.png`,
        fullPage: true,
      })
    }
    await map.getByRole('button', { name: '停止电脑定位', exact: true }).click()
    await expect(map).toHaveAttribute('data-location-state', 'stopped')
    expect(await boxes()).not.toEqual(before)
  }
})

test('定位拒绝不伪造位置，底图失败提供重试', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (_success: unknown, fail: (error: { code: number }) => void) => {
          queueMicrotask(() => fail({ code: 1 }))
        },
      },
    })
  })
  let fail = true
  await page.route('https://tile.openstreetmap.org/**', (route) =>
    fail ? route.fulfill({ status: 503, body: 'Unavailable' }) : route.fallback(),
  )
  await page.goto('/user/stations')
  const map = page.locator('.computer-map')
  await expect(map.locator('.geo-route-marker')).toHaveCount(2)
  await expect(map).toHaveAttribute('data-map-state', 'error')
  await map.getByRole('button', { name: '定位电脑位置', exact: true }).click()
  await expect(map).toHaveAttribute('data-location-state', 'denied')
  await expect(map).toHaveAttribute('data-map-state', 'error')
  await expect(map.locator('.leaflet-overlay-pane path')).toHaveCount(0)
  fail = false
  await map.getByRole('button', { name: '重新加载底图' }).click()
  await expect(map).toHaveAttribute('data-map-state', 'ready')
  await expect(map.getByRole('status')).toHaveText('定位权限未允许')
})

test('已配置高德但 SDK 请求失败时明确报错，不回退街道图', async ({ page }) => {
  await page.route('**/_map/config', (route) =>
    route.fulfill({ json: { provider: 'amap', key: 'test-invalid-key', serviceHost: '/_AMapService' } }),
  )
  await page.route('https://webapi.amap.com/maps?*', (route) => route.abort('connectionfailed'))
  await page.goto('/user/stations')
  const map = page.locator('.computer-map')
  await expect(map).toHaveAttribute('data-map-provider', 'amap')
  await expect(map).toHaveAttribute('data-map-state', 'error')
  await expect(map.getByRole('status')).toContainText('高德地图加载失败')
  await expect(map.locator('.leaflet-container')).toHaveCount(0)
  await expect(map.getByRole('button', { name: '重新加载底图' })).toBeVisible()
})
