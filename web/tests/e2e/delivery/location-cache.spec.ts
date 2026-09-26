import { expect, test, type Page } from '../fixtures'

const key = 'cloudwing.computer-location.v1'
const requestsKey = 'qa.location.requests'
const nextKey = 'qa.location.next'
const calls = (page: Page) => page.evaluate((key) => Number(sessionStorage.getItem(key) || 0), requestsKey)

async function expectComputerView(page: Page) {
  const map = page.locator('.computer-map')
  await expect(map).toHaveAttribute('data-map-zoom', '15')
  await expect(map.getByRole('button', { name: '定位电脑位置', exact: true })).toHaveClass(/active/)
  await expect
    .poll(async () => {
      const canvas = await map.locator('.computer-map-canvas').boundingBox()
      const dot = await map.locator('.leaflet-overlay-pane path.leaflet-interactive').boundingBox()
      if (!canvas || !dot) return Infinity
      return Math.hypot(
        dot.x + dot.width / 2 - canvas.x - canvas.width / 2,
        dot.y + dot.height / 2 - canvas.y - canvas.height / 2,
      )
    })
    .toBeLessThan(3)
}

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

test.beforeEach(async ({ page, context }) => {
  await context.grantPermissions(['geolocation'])
  await page.setViewportSize({ width: 1920, height: 1080 })
  // Deterministic browser-location responses; no real device or flight execution.
  await page.addInitScript(
    ({ requestsKey, nextKey }) => {
      Object.defineProperty(navigator.geolocation, 'getCurrentPosition', {
        configurable: true,
        value: (success: PositionCallback, failure: PositionErrorCallback, options: PositionOptions) => {
          sessionStorage.setItem(requestsKey, String(Number(sessionStorage.getItem(requestsKey) || 0) + 1))
          sessionStorage.setItem('qa.location.maximumAge', String(options.maximumAge))
          const next = JSON.parse(sessionStorage.getItem(nextKey) || '{}')
          queueMicrotask(() => {
            if (next.error) failure({ code: next.error } as GeolocationPositionError)
            else
              success({
                coords: { latitude: next.latitude ?? 23.7545, longitude: 114.7304, accuracy: 30 },
                timestamp: Date.now(),
              } as GeolocationPosition)
          })
        },
      })
    },
    { requestsKey, nextKey },
  )
})

for (const operator of [false, true]) {
  test(`${operator ? 'operator' : 'user'} reuses session location across navigation and reload`, async ({
    page,
  }) => {
    await login(page, operator)
    await page.goto(operator ? '/ops/workbench' : '/user/stations')
    const map = page.locator('.computer-map')
    await expect(map).toHaveAttribute('data-map-state', 'ready')
    await expect(map).toHaveAttribute('data-location-state', 'tracking')
    await expectComputerView(page)
    await expect.poll(() => calls(page)).toBe(1)
    const capturedAt = await map.getAttribute('data-location-captured-at')
    await page.getByRole('button', { name: operator ? '订单调度' : '我要寄件', exact: true }).click()
    await expect(page).toHaveURL(operator ? /\/ops\/orders/ : /\/user\/send/)
    await expect(map).toHaveAttribute('data-location-captured-at', capturedAt!)
    await expect(map).toHaveAttribute('data-location-state', /^(tracking|cached)$/)
    await expectComputerView(page)
    await expect.poll(() => calls(page)).toBe(1)
    await page.reload()
    await expect(map).toHaveAttribute('data-map-state', 'ready')
    await expect(map).toHaveAttribute('data-location-state', 'cached')
    await expectComputerView(page)
    await expect(map).toHaveAttribute('data-location-captured-at', capturedAt!)
    expect(await calls(page)).toBe(1)
    expect(await page.evaluate((key) => localStorage.getItem(key), key)).toBeNull()
  })
}

test('manual refresh updates the session cache, errors keep last position, and stop survives reload', async ({
  page,
}) => {
  await login(page)
  await page.goto('/user/stations')
  const map = page.locator('.computer-map')
  await expect(map).toHaveAttribute('data-location-state', 'tracking')
  await page.evaluate((nextKey) => sessionStorage.setItem(nextKey, JSON.stringify({ latitude: 24 })), nextKey)
  await map.getByRole('button', { name: '定位电脑位置', exact: true }).click()
  await expect(map).toHaveAttribute('data-location-latitude', '24')
  await expect.poll(() => calls(page)).toBe(2)
  expect(await page.evaluate((key) => JSON.parse(sessionStorage.getItem(key)!).position.latitude, key)).toBe(
    24,
  )
  expect(await page.evaluate(() => sessionStorage.getItem('qa.location.maximumAge'))).toBe('0')
  const capturedAt = await map.getAttribute('data-location-captured-at')
  await page.evaluate((nextKey) => sessionStorage.setItem(nextKey, JSON.stringify({ error: 3 })), nextKey)
  await map.getByRole('button', { name: '定位电脑位置', exact: true }).click()
  await expect(map).toHaveAttribute('data-location-state', 'unavailable')
  await expect(map).toHaveAttribute('data-location-captured-at', capturedAt!)
  await expect(map.getByRole('status')).toHaveText('上次位置 · 更新失败')
  await map.getByRole('button', { name: '停止电脑定位', exact: true }).click()
  await page.reload()
  await expect(map).toHaveAttribute('data-location-state', 'stopped')
  await expect(map).toHaveAttribute('data-location-latitude', '24')
  expect(await calls(page)).toBe(3)
  await page.screenshot({ path: 'qa/location-cache/stopped-session-1920.png', fullPage: true })
})

test('opening an empty route centers on the computer and late station data cannot move it away', async ({
  page,
}) => {
  let release!: () => void
  const pending = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route(/\/api\/v1\/(stations|nodes)\?/, async (route) => {
    await pending
    await route.fallback()
  })
  await login(page)
  await page.goto('/user/send')
  await expectComputerView(page)
  await expect(page.locator('.geo-route-marker')).toHaveCount(0)
  release()
  await expect(page.locator('.geo-route-marker')).toHaveCount(2)
  await expectComputerView(page)
  const count = await calls(page)
  await page.locator('.computer-map').getByRole('button', { name: '查看完整配送路线' }).click()
  await expect(
    page.locator('.computer-map').getByRole('button', { name: '定位电脑位置', exact: true }),
  ).not.toHaveClass(/active/)
  await page.reload()
  await expectComputerView(page)
  expect(await calls(page)).toBe(count)
  await page.screenshot({ path: 'qa/location-cache/automatic-center-send-1920.png', fullPage: true })
})

test('automatic refresh preserves map center and zoom even after manually locating', async ({ page }) => {
  await page.clock.install()
  await login(page)
  await page.goto('/user/stations')
  const map = page.locator('.computer-map')
  await expect(map).toHaveAttribute('data-location-state', 'tracking')
  await map.getByRole('button', { name: '定位电脑位置', exact: true }).click()
  await expect(map).toHaveAttribute('data-map-zoom', '15')
  const markers = () =>
    map.locator('.geo-route-marker').evaluateAll((elements) =>
      elements.map((element) => {
        const { x, y } = element.getBoundingClientRect()
        return [Math.round(x), Math.round(y)]
      }),
    )
  const before = await markers()
  expect(before.length).toBeGreaterThan(0)
  const count = await calls(page)
  await page.evaluate((nextKey) => sessionStorage.setItem(nextKey, JSON.stringify({ latitude: 24 })), nextKey)
  await page.clock.fastForward(5 * 60 * 1000 + 100)
  await expect(map).toHaveAttribute('data-location-latitude', '24')
  await expect(map).toHaveAttribute('data-map-zoom', '15')
  expect(await markers()).toEqual(before)
  expect(await calls(page)).toBe(count + 1)
})

test('an expired session fix displays immediately and is refreshed without a click', async ({ page }) => {
  await login(page)
  await page.evaluate(
    (key) =>
      sessionStorage.setItem(
        key,
        JSON.stringify({
          position: { latitude: 22, longitude: 114.73, accuracy: 30, capturedAt: Date.now() - 6 * 60 * 1000 },
          paused: false,
        }),
      ),
    key,
  )
  await page.goto('/user/stations')
  const map = page.locator('.computer-map')
  await expect(map).toHaveAttribute('data-location-latitude', '23.7545')
  await expect(map).toHaveAttribute('data-location-state', 'tracking')
  expect(await calls(page)).toBe(1)
})

test('revoking browser permission clears both the cache and computer-position overlays', async ({
  page,
  context,
}) => {
  await login(page)
  await page.goto('/user/stations')
  const map = page.locator('.computer-map')
  await expect(map).toHaveAttribute('data-location-state', 'tracking')
  await expect(map.locator('.leaflet-overlay-pane path')).toHaveCount(2)
  await context.clearPermissions()
  await expect(map).not.toHaveAttribute('data-location-latitude', /.+/)
  await expect(map.locator('.leaflet-overlay-pane path')).toHaveCount(0)
  await expect(map.locator('.geo-route-marker')).toHaveCount(2)
  expect(await page.evaluate((key) => sessionStorage.getItem(key), key)).toBeNull()
})
