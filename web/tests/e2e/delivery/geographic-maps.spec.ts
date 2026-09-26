import { expect, test, type Page } from '../fixtures'
import campus from '../../../../server/fixtures/campus-locations.json' with { type: 'json' }
test.use({ trace: 'off', screenshot: 'off' })

async function login(page: Page, operator = false) {
  await page.goto(operator ? '/ops/login' : '/login')
  await page.getByPlaceholder('手机号或账号', { exact: true }).fill(operator ? 'operator' : '13800000001')
  await page.getByPlaceholder('登录密码', { exact: true }).fill('demo123')
  await page
    .getByPlaceholder(operator ? '图形验证码' : '验证码', { exact: true })
    .fill(operator ? '7P3K' : '1234')
  await page.getByRole('button', { name: operator ? '登录运营工作台' : '登录用户端', exact: true }).click()
  await expect(page).toHaveURL(operator ? /\/ops$/ : /\/$/)
}

async function fixture(page: Page) {
  const station = { ...campus.station, status: 'ENABLED' }
  const node = { ...campus.node, april_tag_id: 8, status: 'ENABLED' }
  const second = {
    ...node,
    node_id: 'CAMPUS-N2',
    node_name: '校园测试节点',
    longitude_deg: node.longitude_deg + 0.002,
  }
  const now = new Date().toISOString()
  const orders = [node, second].map((n, i) => ({
    order_id: `map-o${i + 1}`,
    order_no: `MAP-ORDER-${i + 1}`,
    user_id: '13800000001',
    station_id: station.station_id,
    node_id: n.node_id,
    status: 'DELIVERING',
    active_mission_id: `map-m${i + 1}`,
    version: 2,
    created_at: now,
    updated_at: now,
    recipient_name: '地图测试收件人',
    recipient_phone: '13800000001',
    package_name: '测试包裹',
    package_type: '日用品',
    package_quantity: 1,
    package_weight_kg: 0.1,
  }))
  const missions = [node, second].map((n, i) => ({
    mission_id: `map-m${i + 1}`,
    order_id: orders[i]!.order_id,
    drone_id: `map-d${i + 1}`,
    agent_id: `map-a${i + 1}`,
    target_latitude_deg: n.latitude_deg,
    target_longitude_deg: n.longitude_deg,
    target_april_tag_id: 8,
    status: 'EN_ROUTE',
    config_version: 'v1',
    last_event_sequence: 1,
    version: 1,
    created_at: now,
    updated_at: now,
    start_command_id: null,
    is_reconciliation_required: false,
    has_event_gap: false,
  }))
  const state = {
    failTrack: false,
    missingTrack: false,
    longitude: (station.longitude_deg + node.longitude_deg) / 2,
  }
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url()),
      path = url.pathname.replace('/api/v1', '')
    if (path.startsWith('/auth/')) return route.fallback()
    const pageOf = (items: unknown[]) => ({
      items,
      total: items.length,
      total_pages: 1,
      page_no: 1,
      page_size: 100,
    })
    const send = (json: unknown) => route.fulfill({ json })
    if (path === '/stations') return send(pageOf([station]))
    if (path === '/nodes')
      return send(pageOf([node, second, { ...second, node_id: 'DISABLED', status: 'DISABLED' }]))
    if (path === '/orders')
      return send(
        pageOf(
          orders.filter(
            (o) => !url.searchParams.has('status') || o.status === url.searchParams.get('status'),
          ),
        ),
      )
    if (path === '/missions')
      return send(
        pageOf(
          missions.filter(
            (m) => !url.searchParams.has('status') || m.status === url.searchParams.get('status'),
          ),
        ),
      )
    if (path === '/drones')
      return send(
        pageOf(
          missions.map((m) => ({
            drone_id: m.drone_id,
            drone_name: m.drone_id,
            agent_id: m.agent_id,
            active_mission_id: m.mission_id,
            status: 'EXECUTING',
            is_online: true,
            flight_controller_type: 'SimulatedFlightController',
          })),
        ),
      )
    if (path === '/agents')
      return send(
        pageOf(
          missions.map((m) => ({
            agent_id: m.agent_id,
            drone_id: m.drone_id,
            active_mission_id: m.mission_id,
            status: 'BUSY',
            agent_version: 'test',
            is_online: true,
            is_reconciliation_required: false,
          })),
        ),
      )
    const order = orders.find((o) => path === `/orders/${o.order_id}`)
    if (order) return send(order)
    const mission = missions.find((m) => path.startsWith(`/missions/${m.mission_id}`))
    if (mission) {
      if (path.endsWith('/events')) return send([])
      if (path.endsWith('/track')) {
        if (state.failTrack)
          return route.fulfill({
            status: 503,
            json: { message: 'Track unavailable', error_code: 'UNAVAILABLE' },
          })
        return send(
          state.missingTrack
            ? []
            : [0, 1, 2].map((i) => ({
                track_point_id: `${mission.mission_id}-${i}`,
                mission_id: mission.mission_id,
                drone_id: mission.drone_id,
                longitude_deg:
                  state.longitude + (mission.mission_id === 'map-m2' ? 0.002 : 0) - (2 - i) * 0.00005,
                latitude_deg: (station.latitude_deg + node.latitude_deg) / 2,
                captured_at: new Date(Date.now() - (2 - i) * 1000).toISOString(),
                is_simulated: true,
                relative_altitude_m: 25,
                heading_deg: 0,
              })),
        )
      }
      return send(mission)
    }
    return route.fallback()
  })
  return state
}

for (const width of [1366, 1920, 2560]) {
  test(`service markers filter and open original node details ${width}`, async ({ page }) => {
    await fixture(page)
    await login(page)
    await page.setViewportSize({ width, height: 1080 })
    await page.goto('/user/stations')
    const map = page.locator('.computer-map')
    await expect(map).toHaveAttribute('data-map-state', 'ready')
    await expect(map.locator('.geo-route-marker')).toHaveCount(3)
    await page.getByRole('button', { name: '配送站', exact: true }).click()
    await expect(map.locator('.geo-route-node')).toHaveCount(0)
    await page.getByRole('button', { name: '收货节点', exact: true }).click()
    await expect(map.locator('.geo-route-station')).toHaveCount(0)
    await page.getByRole('button', { name: '全部', exact: true }).click()
    await page.getByRole('searchbox', { name: '搜索站点名称' }).fill('河源')
    await expect(map.locator('.geo-route-marker')).toHaveCount(2)
    await expect(map.locator('.geo-route-node')).toHaveAttribute('data-point-id', campus.node.node_id)
    await page.screenshot({ path: `qa/geographic-maps/stations-${width}.png`, fullPage: true })
    await map.getByRole('button', { name: campus.node.node_name, exact: true }).click()
    await expect(page.getByRole('dialog')).toContainText(campus.node.node_name)
    await page.getByRole('button', { name: '查看配送路线', exact: true }).click()
    await expect(map).toHaveAttribute('data-map-state', 'ready')
    await expect(map).toHaveAttribute('data-preview-count', '1')
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)).toBe(false)
  })

  test(`user and operator display the same returned drone coordinates ${width}`, async ({ page }) => {
    const state = await fixture(page)
    await login(page)
    await page.setViewportSize({ width, height: 1080 })
    await page.goto('/user/orders?order=map-o1')
    const map = page.locator('.computer-map')
    await expect(map).toHaveAttribute('data-map-state', 'ready')
    await expect(map.locator('.geo-route-drone')).toHaveAttribute('data-longitude', String(state.longitude))
    await expect(map).toHaveAttribute('data-track-count', '1')
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: `qa/geographic-maps/user-track-${width}.png`, fullPage: true })
    await login(page, true)
    await page.goto('/ops/missions/map-m1')
    await expect(map.locator('.geo-route-drone')).toHaveAttribute('data-longitude', String(state.longitude))
    await expect(map.locator('.geo-route-node')).toHaveAttribute('data-point-id', campus.node.node_id)
    const zoom = await map.getAttribute('data-map-zoom')
    state.longitude += 0.0001
    await expect(map.locator('.geo-route-drone')).toHaveAttribute('data-longitude', String(state.longitude))
    await expect(map).toHaveAttribute('data-map-zoom', zoom!)
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: `qa/geographic-maps/mission-${width}.png`, fullPage: true })
    await page.getByRole('combobox', { name: '选择配送任务', exact: true }).click()
    await page.getByRole('option', { name: /map-m2/ }).click()
    await expect(map.locator('.geo-route-node')).toHaveAttribute('data-point-id', 'CAMPUS-N2')
    await expect(map.locator('.geo-route-drone')).toHaveAttribute('data-point-id', 'map-d2')
    await expect(map.locator('[data-point-id="map-d1"]')).toHaveCount(0)
    await page.goto('/ops/missions/map-m1?variant=full')
    await expect(map.locator('.geo-route-drone')).toHaveAttribute('data-point-id', 'map-d1')
    await page.screenshot({ path: `qa/geographic-maps/mission-full-${width}.png`, fullPage: true })
    state.failTrack = true
    await expect(map.locator('.geo-route-drone')).toHaveCount(0)
    await expect(map.locator('.geo-route-station')).toHaveCount(1)
    await expect(map.getByRole('status')).toContainText('加载失败')
  })
}

test('operator overview and notifications show both actual missions', async ({ page }) => {
  await fixture(page)
  await login(page, true)
  await page.setViewportSize({ width: 1920, height: 1080 })
  for (const path of ['/ops/workbench', '/ops/workbench?drawer=notifications']) {
    await page.goto(path)
    const map = page.locator('.computer-map')
    await expect(map.locator('.geo-route-drone')).toHaveCount(2)
    await expect(map.locator('.geo-route-node')).toHaveCount(2)
    await expect(map.locator('.geo-route-station')).toHaveCount(1)
    await expect(map).toHaveAttribute('data-track-count', '2')
    await expect(
      page.locator('.map-canvas > .map-marker, .map-stage > .map-marker, .flight-routes'),
    ).toHaveCount(0)
    await page.screenshot({
      path: `qa/geographic-maps/${path.includes('?') ? 'notifications' : 'workbench'}.png`,
      fullPage: true,
    })
  }
})

test('no telemetry means no drone marker or flown track', async ({ page }) => {
  const state = await fixture(page)
  state.missingTrack = true
  await login(page, true)
  await page.goto('/ops/missions/map-m1')
  const map = page.locator('.computer-map')
  await expect(map.locator('.geo-route-marker')).toHaveCount(2)
  await expect(map.locator('.geo-route-drone')).toHaveCount(0)
  await expect(map).toHaveAttribute('data-track-count', '0')
  await expect(map.getByRole('status')).toHaveText('待位置回传')
})

test('paused polling still marks the last position as expired', async ({ page }) => {
  await fixture(page)
  await login(page, true)
  await page.goto('/ops/missions/map-m1')
  const map = page.locator('.computer-map')
  await expect(map.locator('.geo-route-drone')).toHaveCount(1)
  await page.getByRole('checkbox', { name: '自动刷新', exact: true }).uncheck()
  await page.clock.install()
  await page.clock.fastForward(17000)
  await expect(map.getByRole('status')).toContainText('已过期')
  await expect(map.locator('.geo-route-drone')).toHaveClass(/geo-route-stale/)
})

test('selecting another station updates the preview and its detail panel together', async ({ page }) => {
  await fixture(page)
  await page.route('**/api/v1/stations?*', (route) =>
    route.fulfill({
      json: {
        items: [
          { ...campus.station, status: 'ENABLED' },
          {
            ...campus.station,
            station_id: 'CAMPUS-S2',
            station_name: '校园测试配送站',
            longitude_deg: campus.station.longitude_deg + 0.001,
            status: 'ENABLED',
          },
        ],
        total: 2,
        total_pages: 1,
        page_no: 1,
        page_size: 100,
      },
    }),
  )
  await login(page)
  await page.goto(
    `/user/stations?station=${campus.station.station_id}&target=${campus.node.node_id}&preview=1`,
  )
  const map = page.locator('.computer-map')
  await expect(map).toHaveAttribute('data-preview-count', '1')
  await map.getByRole('button', { name: '校园测试配送站', exact: true }).click()
  await expect(page).toHaveURL(/station=CAMPUS-S2/)
  await expect(page.locator('.station-heading h2')).toHaveText('校园测试配送站')
  await expect(map.locator('[data-point-id="CAMPUS-S2"]')).toHaveAttribute('aria-pressed', 'true')
  await expect(map).toHaveAttribute('data-preview-count', '1')
})
