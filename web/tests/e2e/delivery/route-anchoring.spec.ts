import { expect, test } from '../fixtures'
import campus from '../../../../server/fixtures/campus-locations.json' with { type: 'json' }

test.use({ trace: 'off', screenshot: 'off' })
test.beforeEach(async ({ page, context }) => {
  await context.grantPermissions(['geolocation'])
  await context.setGeolocation({ longitude: 121.4737, latitude: 31.2304, accuracy: 30 })
  await page.route('**/api/v1/stations?*', (route) =>
    route.fulfill({
      json: {
        page_no: 1,
        page_size: 100,
        total: 2,
        total_pages: 1,
        items: [
          {
            station_id: 'SIM-STATION-1',
            station_name: 'Simulation station',
            longitude_deg: 114.3,
            latitude_deg: 30.5,
            status: 'ENABLED',
          },
          {
            station_id: campus.station.station_id,
            station_name: campus.station.station_name,
            longitude_deg: campus.station.longitude_deg,
            latitude_deg: campus.station.latitude_deg,
            status: 'ENABLED',
          },
        ],
      },
    }),
  )
  await page.route('**/api/v1/nodes?*', (route) =>
    route.fulfill({
      json: {
        page_no: 1,
        page_size: 100,
        total: 2,
        total_pages: 1,
        items: [
          {
            node_id: 'SIM-NODE-1',
            node_name: 'Simulation node',
            longitude_deg: 114.301,
            latitude_deg: 30.501,
            april_tag_id: 7,
            status: 'ENABLED',
          },
          {
            node_id: campus.node.node_id,
            node_name: campus.node.node_name,
            longitude_deg: campus.node.longitude_deg,
            latitude_deg: campus.node.latitude_deg,
            april_tag_id: 8,
            status: 'ENABLED',
          },
        ],
      },
    }),
  )
  await page.goto('/login')
  await page.getByPlaceholder('手机号或账号').fill('13800000001')
  await page.getByPlaceholder('登录密码').fill('demo123')
  await page.getByPlaceholder('验证码', { exact: true }).fill('1234')
  await page.getByRole('button', { name: '登录用户端', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
})

for (const width of [1366, 1920, 2560]) {
  test(`校园站点选项与地理锚定连线 ${width}`, async ({ page, context }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.setViewportSize({ width, height: 1080 })
    await page.goto('/user/send')
    const map = page.locator('.computer-map')
    await expect(map).toHaveAttribute('data-map-state', 'ready', { timeout: 40000 })
    await expect(map.locator('.geo-route-marker')).toHaveCount(0)
    await expect(map).toHaveAttribute('data-location-state', /^(tracking|cached)$/)
    await page.getByRole('combobox', { name: '起飞配送站', exact: true }).click()
    await page
      .getByRole('option', {
        name: `${campus.station.station_name} (${campus.station.station_id})`,
        exact: true,
      })
      .click()
    await page.getByRole('combobox', { name: '收货节点', exact: true }).click()
    await page
      .getByRole('option', { name: `${campus.node.node_name} (${campus.node.node_id})`, exact: true })
      .click()
    await expect(map).toHaveAttribute('data-route-station', campus.station.station_id)
    await expect(map).toHaveAttribute('data-route-node', campus.node.node_id)
    await expect(map.locator('.geo-route-marker')).toHaveCount(2)
    await expect(page.locator('.route-map > .map-drone, .route-map > .map-route')).toHaveCount(0)
    const bounds = () =>
      map.locator('.geo-route-marker').evaluateAll((elements) =>
        elements.map((element) => {
          const r = element.getBoundingClientRect()
          return {
            x: r.x,
            y: r.y,
            width: r.width,
            height: r.height,
            id: (element as HTMLElement).dataset.pointId,
          }
        }),
      )
    await page.evaluate(() => document.fonts.ready)
    const before = await bounds()
    const canvas = (await map.boundingBox())!
    for (const box of before) {
      expect(box.x).toBeGreaterThanOrEqual(canvas.x)
      expect(box.y).toBeGreaterThanOrEqual(canvas.y)
      expect(box.x + box.width).toBeLessThanOrEqual(canvas.x + canvas.width)
      expect(box.y + box.height).toBeLessThanOrEqual(canvas.y + canvas.height)
    }
    const z = Number(await map.getAttribute('data-map-zoom'))
    await page.getByRole('button', { name: '放大地图', exact: true }).click()
    await expect(map).toHaveAttribute('data-map-zoom', String(z + 1))
    expect(
      (await bounds()).some((b, i) => Math.abs(b.x - before[i]!.x) > 3 || Math.abs(b.y - before[i]!.y) > 3),
    ).toBe(true)
    await page.getByRole('button', { name: '查看完整配送路线' }).click()
    const restored = await bounds()
    for (const [i, b] of restored.entries()) {
      expect(b.width).toBe(before[i]!.width)
      expect(b.height).toBe(before[i]!.height)
    }
    await context.setGeolocation({ latitude: 39.9, longitude: 116.4, accuracy: 50 })
    const afterLocation = await bounds()
    for (const [i, b] of afterLocation.entries()) {
      expect(Math.abs(b.x - restored[i]!.x)).toBeLessThan(2)
      expect(Math.abs(b.y - restored[i]!.y)).toBeLessThan(2)
    }
    await page.screenshot({
      path: `qa/campus-route/${process.env.LIVE_AMAP === '1' ? 'amap' : 'fixture'}-${width}.png`,
      fullPage: true,
    })
    await page.getByRole('combobox', { name: '收货节点', exact: true }).click()
    await page.getByRole('option', { name: 'Simulation node (SIM-NODE-1)', exact: true }).click()
    await expect(map).toHaveAttribute('data-route-node', 'SIM-NODE-1')
    await expect(map.locator('.geo-route-node')).toHaveAttribute('data-point-id', 'SIM-NODE-1')
    await expect(map.locator('.geo-route-marker')).toHaveCount(2)
    expect(errors).toEqual([])
  })
}
