import { expect, test, type Page } from './fixtures'
import fs from 'node:fs'

async function installAdminData(page: Page, active = false) {
  const at = new Date().toISOString()
  const meta = { created_at: at, updated_at: at, version: 0 }
  const stations = [
    {
      ...meta,
      station_id: 'S-CAMPUS',
      station_name: '河源校区配送站',
      latitude_deg: 23.7545,
      longitude_deg: 114.7304,
      status: 'ENABLED',
    },
    {
      ...meta,
      station_id: 'S-NORTH',
      station_name: '北区配送站',
      latitude_deg: 23.759,
      longitude_deg: 114.735,
      status: 'ENABLED',
    },
  ]
  const nodes = [
    {
      ...meta,
      node_id: 'N-CAMPUS',
      node_name: '工商学院收货节点',
      station_id: 'S-CAMPUS',
      latitude_deg: 23.75718,
      longitude_deg: 114.73137,
      april_tag_id: 8,
      status: 'ENABLED',
    },
    {
      ...meta,
      node_id: 'N-NORTH',
      node_name: '北区收货节点',
      station_id: 'S-NORTH',
      latitude_deg: 23.76,
      longitude_deg: 114.736,
      april_tag_id: 9,
      status: 'DISABLED',
    },
  ]
  const drone = {
    ...meta,
    drone_id: 'D-CAMPUS',
    drone_name: '校区模拟无人机',
    station_id: 'S-CAMPUS',
    agent_id: 'A-CAMPUS',
    status: 'AVAILABLE',
    active_mission_id: active ? 'M-CAMPUS' : null,
    is_online: true,
    is_enabled: true,
    is_reconciliation_required: false,
    flight_controller_type: 'SimulatedFlightController',
  }
  const agent = {
    ...meta,
    agent_id: 'A-CAMPUS',
    agent_name: '校区 Agent',
    drone_id: drone.drone_id,
    status: 'ONLINE',
    is_online: true,
    is_healthy: true,
    agent_type: 'SIMULATION',
    agent_version: '1.0',
    config_version: 'v1',
    is_enabled: true,
  }
  const mission = {
    ...meta,
    mission_id: 'M-CAMPUS',
    order_id: 'O-CAMPUS',
    drone_id: drone.drone_id,
    agent_id: agent.agent_id,
    status: 'EN_ROUTE',
    target_latitude_deg: nodes[0]!.latitude_deg,
    target_longitude_deg: nodes[0]!.longitude_deg,
    target_april_tag_id: 8,
    config_version: 'v1',
    has_event_gap: false,
    is_reconciliation_required: false,
    last_event_sequence: 4,
    start_command_id: 'C-START',
  }
  const order = {
    ...meta,
    order_id: 'O-CAMPUS',
    order_no: 'CW-CAMPUS',
    station_id: 'S-CAMPUS',
    node_id: 'N-CAMPUS',
    user_id: 'test-user',
    recipient_name: '测试用户',
    recipient_phone: '13800000000',
    package_quantity: 1,
    package_type: '文具',
    package_name: '测试包裹',
    package_weight_kg: 1,
    status: 'DELIVERING',
    active_mission_id: mission.mission_id,
  }
  const paged = (items: unknown[]) => ({
    items,
    total: items.length,
    total_pages: items.length ? 1 : 0,
    page_no: 1,
    page_size: 100,
  })
  await page.route('https://tile.openstreetmap.org/**', (route) =>
    route.fulfill({
      contentType: 'image/png',
      body: fs.readFileSync('public/delivery-assets/user-order-detail/map-base.png'),
      headers: { 'Access-Control-Allow-Origin': '*' },
    }),
  )
  await page.route('**/api/v1/admin/**', (route) => {
    const path = new URL(route.request().url()).pathname
    const items = path.endsWith('/stations')
      ? stations
      : path.endsWith('/nodes')
        ? nodes
        : path.endsWith('/drones')
          ? [drone]
          : path.endsWith('/agents')
            ? [agent]
            : []
    if (path.endsWith('/overview'))
      return route.fulfill({
        json: {
          user_count: 1,
          operator_count: 1,
          station_count: 2,
          node_count: 2,
          drone_count: 1,
          agent_count: 1,
          mission_count: active ? 1 : 0,
          audit_count: 0,
        },
      })
    if (path.includes('/settings/'))
      return route.fulfill({ json: { section: path.split('/').at(-1), values: {}, version: 0 } })
    return route.fulfill({ json: paged(items) })
  })
  await page.route(/\/api\/v1\/drones(?:\?|$)/, (route) => route.fulfill({ json: paged([drone]) }))
  await page.route(/\/api\/v1\/agents(?:\?|$)/, (route) => route.fulfill({ json: paged([agent]) }))
  await page.route('**/api/v1/orders/O-CAMPUS', (route) => route.fulfill({ json: order }))
  await page.route('**/api/v1/missions/M-CAMPUS', (route) => route.fulfill({ json: mission }))
  let points = 0
  await page.route('**/api/v1/missions/M-CAMPUS/track?*', (route) => {
    points++
    return route.fulfill({
      json: [
        {
          track_point_id: 'P-' + points,
          mission_id: mission.mission_id,
          drone_id: drone.drone_id,
          latitude_deg: 23.755,
          longitude_deg: points > 1 ? 114.731 : 114.7305,
          captured_at: new Date().toISOString(),
          is_simulated: true,
        },
      ],
    })
  })
}

async function login(page: Page) {
  await page.goto('/admin/login')
  await page.locator('#admin-account').fill('demo_admin')
  await page.locator('#admin-password').fill('CloudWing2026!')
  await page.locator('#admin-captcha').fill('ZK9P')
  await page.getByRole('button', { name: '安全登录管理后台' }).click()
  await expect(page).toHaveURL(/\/admin\/overview$/)
}

test.beforeEach(async ({ page, context }) => {
  await context.grantPermissions(['geolocation'])
  await page.addInitScript(() => {
    Object.defineProperty(navigator.geolocation, 'getCurrentPosition', {
      value: (success: PositionCallback) => {
        sessionStorage.setItem(
          'qa.admin-location-calls',
          String(Number(sessionStorage.getItem('qa.admin-location-calls') || 0) + 1),
        )
        queueMicrotask(() =>
          success({
            coords: { latitude: 23.7545, longitude: 114.7304, accuracy: 30 },
            timestamp: Date.now(),
          } as GeolocationPosition),
        )
      },
      configurable: true,
    })
  })
})

for (const width of [1440, 1920]) {
  test(`administrator maps share cached location and render database points ${width}`, async ({ page }) => {
    test.setTimeout(120000)
    await page.setViewportSize({ width, height: 1080 })
    await installAdminData(page)
    await login(page)
    let captured: string | null = null
    for (const view of ['overview', 'stations', 'nodes']) {
      if (view !== 'overview') await page.goto(`/admin/${view}`)
      const map = page.locator('.computer-map')
      await expect(map).toHaveAttribute('data-map-state', 'ready')
      await expect(map.locator('.geo-route-station')).toHaveCount(2)
      await expect(map.locator('.geo-route-node')).toHaveCount(2)
      await expect(map.locator('.geo-route-drone')).toHaveCount(0)
      const current = await map.getAttribute('data-location-captured-at')
      expect(current).toBeTruthy()
      if (captured) expect(current).toBe(captured)
      captured = current
      await expect(map.locator('.geo-route-station img').first()).toHaveAttribute(
        'src',
        '/delivery-assets/user-order-detail/map-origin.svg',
      )
      await map.getByRole('button', { name: '查看完整配送路线' }).click()
      await map.scrollIntoViewIfNeeded()
      await expect(map).toHaveAttribute('data-map-state', 'ready')
      const assets = await map
        .locator('.geo-route-marker img')
        .evaluateAll((images) =>
          images.every(
            (image) => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0,
          ),
        )
      expect(assets).toBe(true)
      await page.screenshot({
        path: `qa/admin-maps/${process.env.LIVE_AMAP === '1' ? 'amap' : 'fixture'}-${view}-${width}.png`,
        fullPage: true,
      })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
    }
    await page.reload()
    await expect(page.locator('.computer-map')).toHaveAttribute('data-location-captured-at', captured!)
    expect(await page.evaluate(() => Number(sessionStorage.getItem('qa.admin-location-calls')))).toBe(1)
    await page.getByRole('combobox', { name: '定位地图点位' }).click()
    await page.getByRole('option', { name: '北区收货节点 (N-NORTH)', exact: true }).click()
    await expect(page.locator('.geo-route-node.geo-route-selected')).toHaveAttribute(
      'data-point-id',
      'N-NORTH',
    )
    await expect(page.locator('.admin-map-summary').first()).toContainText('北区收货节点')
    await expect(
      page.locator('.computer-map').getByRole('button', { name: '定位电脑位置', exact: true }),
    ).not.toHaveClass(/active/)
  })
}

test('overview marker updates with telemetry instead of a fixed prototype drone', async ({ page }) => {
  await installAdminData(page, true)
  await login(page)
  const marker = page.locator('.geo-route-drone')
  await expect(marker).toHaveCount(1)
  await expect(marker).toHaveAttribute('data-point-id', 'D-CAMPUS')
  await expect(marker).toHaveAttribute('data-longitude', '114.731', { timeout: 16000 })
  await expect(page.locator('.live-overview')).toContainText('M-CAMPUS')
  await expect(page.locator('.live-overview')).not.toContainText('MIS-20260903-008')
})

test('settings and create dialogs use the same input focus styling', async ({ page }) => {
  test.setTimeout(120000)
  await installAdminData(page)
  await login(page)
  for (const view of [
    'settings-basic',
    'settings-delivery',
    'settings-notifications',
    'settings-security',
    'settings-data',
  ]) {
    await page.goto(`/admin/${view}`)
    const input = page.locator('.prototype-control.el-input input:not([disabled]):not([readonly])').first()
    if (await input.count()) {
      await input.click()
      expect(await input.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none')
      expect(
        await input.evaluate((el) => getComputedStyle(el.closest('.prototype-control')!).borderTopColor),
      ).toBe('rgb(255, 80, 20)')
    }
  }
  for (const [view, action] of [
    ['users', '新建用户'],
    ['drones', '新增无人机'],
    ['agents', '注册 Agent'],
    ['nodes', '新增收货节点'],
  ]) {
    await page.goto(`/admin/${view}`)
    await page.getByRole('button', { name: action!, exact: true }).click()
    const dialog = page.locator('.prototype-modal').last()
    await expect(dialog).toBeVisible()
    const input = dialog.locator('.prototype-control.el-input input:not([disabled]):not([readonly])').first()
    await input.click()
    expect(await input.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none')
    expect(await input.evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe('0px')
    await page.screenshot({ path: `qa/admin-maps/dialog-${view}.png`, fullPage: true })
  }
})

test('administrator inputs and select search fields have one orange focus frame', async ({ page }) => {
  test.setTimeout(120000)
  await installAdminData(page)
  await login(page)
  for (const view of ['users', 'operators', 'agents', 'drones', 'stations', 'nodes', 'missions', 'logs']) {
    await page.goto(`/admin/${view}`)
    const search = page.locator('.prototype-control.el-input input').first()
    if (await search.count()) {
      await search.click()
      const styles = await search.evaluate((input) => {
        const root = input.closest('.prototype-control')!
        const parent = root.parentElement!
        const frame = parent.matches('.search-field,.select-field,.date-field,.search-box,.date-range')
          ? parent
          : root
        return {
          outline: getComputedStyle(input).outlineStyle,
          border: getComputedStyle(input).borderTopWidth,
          outer: getComputedStyle(frame).borderTopColor,
        }
      })
      expect(styles).toEqual({ outline: 'none', border: '0px', outer: 'rgb(255, 80, 20)' })
    }
    const select = page.locator('.prototype-control.el-select').first()
    if (await select.count()) {
      await select.click()
      const inner = select.locator('.el-select__input')
      expect(
        await inner.evaluate((input) => ({
          outline: getComputedStyle(input).outlineStyle,
          border: getComputedStyle(input).borderTopWidth,
        })),
      ).toEqual({ outline: 'none', border: '0px' })
      await inner.press('Escape')
    }
    if (view === 'users' || view === 'agents')
      await page.screenshot({ path: `qa/admin-maps/controls-${view}.png`, fullPage: true })
  }
})
