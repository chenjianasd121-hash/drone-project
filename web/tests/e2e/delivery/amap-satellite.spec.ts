import { expect, test } from '../fixtures'
import fs from 'node:fs'

test.use({ trace: 'off', screenshot: 'off' })
test.skip(process.env.LIVE_AMAP !== '1', 'Explicit real AMap acceptance only')

for (const operator of [false, true]) {
  test(`高德卫星影像真实加载与坐标转换 ${operator ? '运营' : '用户'}`, async ({ page, context }) => {
    test.setTimeout(180000)
    await context.grantPermissions(['geolocation'])
    await context.setGeolocation({ latitude: 31.2304, longitude: 121.4737, accuracy: 30 })
    await page.setViewportSize({ width: 1920, height: 1080 })
    const code = fs
      .readFileSync('.env.local', 'utf8')
      .match(/^CLOUDWING_AMAP_SECURITY_CODE=(.+)$/m)?.[1]
      ?.trim()
    expect(!!code).toBe(true)
    const config = await page.request.get('/_map/config')
    const text = await config.text()
    expect(text.includes(code!)).toBe(false)
    expect((JSON.parse(text) as { provider: string }).provider).toBe('amap')
    let imagery = 0
    const conversions: string[] = []
    page.on('response', async (response) => {
      const url = new URL(response.url())
      if (
        url.hostname.endsWith('autonavi.com') &&
        response.ok() &&
        /image\/(jpeg|png|webp)/.test(response.headers()['content-type'] || '')
      )
        imagery++
      if (url.pathname.startsWith('/_AMapService/') && url.pathname.includes('convert')) {
        const body = await response.text().catch(() => '')
        if (body.includes('locations')) conversions.push('returned')
      }
    })
    await page.goto(operator ? '/ops/login' : '/login')
    await page.getByPlaceholder('手机号或账号', { exact: true }).fill(operator ? 'operator' : '13800000001')
    await page.getByPlaceholder('登录密码', { exact: true }).fill('demo123')
    await page
      .getByPlaceholder(operator ? '图形验证码' : '验证码', { exact: true })
      .fill(operator ? '7P3K' : '1234')
    await page.getByRole('button', { name: operator ? '登录运营工作台' : '登录用户端', exact: true }).click()
    await expect(page).toHaveURL(operator ? /\/ops$/ : /\/$/)
    const paths = operator
      ? ['/ops/workbench', '/ops/orders', '/ops/missions']
      : ['/user/send', '/user/orders?order=CYXD20260902001', '/user/stations']
    for (const [index, path] of paths.entries()) {
      await page.goto(path)
      const map = page.locator('.computer-map')
      await expect(map).toHaveAttribute('data-map-provider', 'amap', { timeout: 30000 })
      await expect(map).toHaveAttribute('data-map-state', 'ready', { timeout: 40000 })
      await expect(map).toHaveAttribute('data-map-zoom', '16', { timeout: 30000 })
      await expect(map.getByRole('button', { name: '定位电脑位置', exact: true })).toHaveClass(/active/)
      await map.getByRole('button', { name: '定位电脑位置', exact: true }).click()
      await expect(map).toHaveAttribute('data-map-zoom', '16', { timeout: 30000 })
      await expect(map.getByRole('status')).toHaveText('电脑位置')
      await expect(map.locator('.amap-logo')).toBeVisible()
      await page.getByRole('button', { name: '放大地图', exact: true }).click()
      await expect(map).toHaveAttribute('data-map-zoom', '17')
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({
        path: `qa/amap-satellite/${operator ? 'operator' : 'user'}-${index}.png`,
        fullPage: true,
      })
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)).toBe(false)
    }
    expect(imagery).toBeGreaterThan(0)
    expect(conversions.length).toBeGreaterThan(0)
  })
}
