import { expect, test, type Page } from '../fixtures'

async function navigate(page: Page, path: string) {
  await page.evaluate((url) => {
    window.history.pushState({}, '', url)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, path)
  await expect(page).toHaveURL(new RegExp(path.split('?')[0]! + '(?:\\?|$)'))
  const states: Record<string, string> = {
    '/user/send': '.send-parcel-page',
    '/user/send?state=error': '.send-parcel-page',
    '/user/orders': '[data-fidelity="user-orders"]',
    '/user/orders?order=CYXD20260902001': '[data-fidelity="user-detail"]',
    '/user/orders/demo/success': '[data-fidelity="user-success"]',
    '/user/stations': '[data-fidelity="user-stations"]',
    '/user/stations?node=NODE-001': '[data-fidelity="user-node"]',
    '/user/profile': '[data-fidelity="user-profile"]',
    '/user/profile?section=notifications': '[data-fidelity="user-notifications"]',
    '/about': '[data-fidelity="about"]',
    '/': '.home-page',
    '/user/orders?dialog=logout': '[data-fidelity="user-logout"]',
    '/ops/workbench': '[data-fidelity="ops-workbench"]',
    '/ops/workbench?drawer=notifications': '[data-fidelity="ops-notifications"]',
    '/ops': '[data-fidelity="ops-home"]',
    '/ops/orders': '[data-fidelity="ops-orders"]',
    '/ops/orders?dialog=create-mission': '[data-fidelity="ops-orders"]',
    '/ops/missions': '[data-fidelity="ops-mission"]',
    '/ops/missions?variant=full': '[data-fidelity="ops-mission-full"]',
    '/ops/exceptions': '[data-fidelity="ops-exceptions"]',
    '/ops/exceptions?dialog=handle': '[data-fidelity="ops-exception-confirm"]',
  }
  await page.locator(states[path]!).waitFor()
  await page.locator('[data-workspace-header]').waitFor()
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready)
  await expect
    .poll(() =>
      page.evaluate(() => Array.from(document.images).every((img) => img.complete && img.naturalWidth > 0)),
    )
    .toBe(true)
}
async function login(page: Page, operator = false) {
  await page.goto(operator ? '/ops/login' : '/login')
  await page.getByPlaceholder('手机号或账号', { exact: true }).fill(operator ? 'operator' : '13800000001')
  await page.getByPlaceholder('登录密码', { exact: true }).fill('demo123')
  await page
    .getByPlaceholder(operator ? '图形验证码' : '验证码', { exact: true })
    .fill(operator ? '7P3K' : '1234')
  await page.getByRole('button', { name: operator ? '登录运营工作台' : '登录用户端' }).click()
  await expect(page).toHaveURL(operator ? /\/ops$/ : /\/$/)
  await page
    .locator('.workspace-nav')
    .getByRole('button', { name: operator ? '运营工作台' : '配送追踪', exact: true })
    .click()
  await expect(page).toHaveURL(operator ? /\/ops\/workbench/ : /\/user\/orders/)
  await page.waitForLoadState('networkidle')
}
async function headerGeometry(page: Page) {
  return page.locator('[data-workspace-header]').evaluate((header) => {
    const box = (el: Element) => {
      const { x, y, width, height } = el.getBoundingClientRect()
      return [x, y, width, height].map((n) => Math.round(n))
    }
    return [
      box(header),
      ...Array.from(
        header.querySelectorAll(
          '.workspace-brand, .workspace-nav, .workspace-nav button, .workspace-account',
        ),
      ).map(box),
    ]
  })
}
async function checkPage(page: Page, name: string) {
  await expect(page.locator('.breadcrumb, .breadcrumbs, [aria-label="面包屑"]')).toHaveCount(0)
  await expect(page.locator('[data-workspace-header]')).toHaveCount(1)
  const failures = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    brokenImages: Array.from(document.images)
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.src),
    overlap: Array.from(document.querySelectorAll('.workspace-nav button')).some(
      (el, i, all) =>
        i > 0 && all[i - 1]!.getBoundingClientRect().right > el.getBoundingClientRect().left + 1,
    ),
  }))
  expect(failures, name).toEqual({ overflow: false, brokenImages: [], overlap: false })
}
for (const width of [1440, 1920, 2560, 390]) {
  test(`两端共用运营导航样式 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 })
    await page.goto('/login')
    const loginHeaderHeight = await page
      .locator('header')
      .evaluate((header) => header.getBoundingClientRect().height)
    const appearance = () =>
      page.locator('[data-workspace-header]').evaluate((header) => {
        const styles = (selector: string, properties: string[], pseudo?: string) => {
          const element = selector ? header.querySelector(selector)! : header
          const css = getComputedStyle(element, pseudo)
          return Object.fromEntries(properties.map((property) => [property, css.getPropertyValue(property)]))
        }
        return {
          header: styles('', [
            'padding-left',
            'padding-right',
            'color',
            'background-color',
            'box-shadow',
            'font-family',
          ]),
          logo: styles('.workspace-brand', ['width']),
          logoSource: header.querySelector('img')!.getAttribute('src'),
          navigation: styles('.workspace-nav', [
            'font-size',
            'font-weight',
            'gap',
            'margin-left',
            'margin-right',
          ]),
          active: styles('.workspace-nav .current', ['color']),
          underline: styles('.workspace-indicator', ['height', 'bottom', 'left', 'background-color']),
          avatar: styles('.workspace-avatar', ['width', 'height']),
          notification: styles('.workspace-notification', ['width', 'height']),
          badge: styles('.workspace-notification span', [
            'display',
            'text-align',
            'background-color',
            'font-size',
            'width',
            'height',
            'right',
            'top',
          ]),
          account: styles('.workspace-person', ['font-size', 'font-weight', 'gap']),
          logout: styles('.workspace-logout', ['font-size', 'font-weight', 'color']),
        }
      })
    await login(page, true)
    const baseline = await appearance()
    if (width > 1200) expect((await headerGeometry(page))[0]![3]).toBe(loginHeaderHeight)
    if (process.env.CAPTURE_NAVIGATION_REPORT) {
      await expect(page.locator('.el-message')).toHaveCount(0)
      await page
        .locator('[data-workspace-header]')
        .screenshot({ path: `qa/navigation-current/${width}-operator.png` })
    }
    await login(page)
    await navigate(page, '/user/send')
    expect(await appearance()).toEqual(baseline)
    if (width > 1200) expect((await headerGeometry(page))[0]![3]).toBe(loginHeaderHeight)
    await expect(
      page.locator('.workspace-nav').getByRole('button', { name: '我要寄件', exact: true }),
    ).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('.workspace-nav').getByRole('button', { name: '运营工作台' })).toHaveCount(0)
    if (process.env.CAPTURE_NAVIGATION_REPORT) {
      await expect(page.locator('.el-message')).toHaveCount(0)
      await page
        .locator('[data-workspace-header]')
        .screenshot({ path: `qa/navigation-current/${width}-user.png` })
    }
  })
  test(`用户端导航和页面边界 ${width}`, async ({ page }) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await login(page)
    await navigate(page, '/user/send')
    const baseline = await headerGeometry(page)
    for (const route of [
      '/user/send',
      '/user/send?state=error',
      '/user/orders',
      '/user/orders?order=CYXD20260902001',
      '/user/orders/demo/success',
      '/user/stations',
      '/user/stations?node=NODE-001',
      '/user/profile',
      '/user/profile?section=notifications',
      '/about',
      '/',
      '/user/orders?dialog=logout',
    ]) {
      await navigate(page, route)
      await checkPage(page, route)
      expect(await headerGeometry(page), route).toEqual(baseline)
      if (
        process.env.CAPTURE_LAYOUT_REPORT &&
        ['/user/send', '/user/orders', '/user/profile'].includes(route)
      )
        await page.screenshot({
          path: `qa/layout-current/${width}-${route.split('/').pop()}.png`,
          fullPage: true,
        })
    }
    expect(errors).toEqual([])
  })
  test(`运营端导航和页面边界 ${width}`, async ({ page }) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await login(page, true)
    const baseline = await headerGeometry(page)
    for (const route of [
      '/ops/workbench',
      '/ops/workbench?drawer=notifications',
      '/ops',
      '/ops/orders',
      '/ops/orders?dialog=create-mission',
      '/ops/missions',
      '/ops/missions?variant=full',
      '/ops/exceptions',
      '/ops/exceptions?dialog=handle',
    ]) {
      await navigate(page, route)
      await checkPage(page, route)
      expect(await headerGeometry(page), route).toEqual(baseline)
      if (
        process.env.CAPTURE_LAYOUT_REPORT &&
        ['/ops/workbench', '/ops/orders', '/ops/exceptions'].includes(route)
      )
        await page.screenshot({
          path: `qa/layout-current/${width}-${route.split('/').pop()}.png`,
          fullPage: true,
        })
    }
    expect(errors).toEqual([])
  })
  test(`登录注册布局统一 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 })
    const measure = (selector: string) =>
      page.locator(selector).evaluate((el) => {
        const r = el.getBoundingClientRect()
        return [r.x, r.y, r.width, r.height].map((n) => Math.round(n))
      })
    await page.goto('/login')
    await page.evaluate(() => document.fonts.ready)
    const userLogin = await measure('.login-card')
    const header = await measure('header')
    await page.getByRole('link', { name: '调度运营', exact: true }).click()
    await expect(page).toHaveURL(/\/ops\/login/)
    expect(await measure('.login-card')).toEqual(userLogin)
    expect(await measure('header')).toEqual(header)
    await expect(page.getByText('管理专用通道')).toHaveCount(0)
    if (process.env.CAPTURE_LAYOUT_REPORT)
      await page.screenshot({ path: `qa/layout-current/${width}-login.png`, fullPage: true })
    await page.goto('/register?role=operator')
    await page.evaluate(() => document.fonts.ready)
    const operatorCard = await measure('.registration-card')
    const background = await page
      .locator('.registration-scene')
      .evaluate((el) => [
        getComputedStyle(el).backgroundImage,
        getComputedStyle(el, '::before').backgroundImage,
        getComputedStyle(el, '::after').backgroundImage,
      ])
    await page.locator('#choose-user').click()
    expect((await measure('.registration-card')).slice(0, 3)).toEqual(operatorCard.slice(0, 3))
    expect(
      await page
        .locator('.registration-scene')
        .evaluate((el) => [
          getComputedStyle(el).backgroundImage,
          getComputedStyle(el, '::before').backgroundImage,
          getComputedStyle(el, '::after').backgroundImage,
        ]),
    ).toEqual(background)
    if (width >= 1440) expect(await measure('.registration-card')).toEqual(operatorCard)
    if (process.env.CAPTURE_LAYOUT_REPORT)
      await page.screenshot({ path: `qa/layout-current/${width}-register.png`, fullPage: true })
  })
}
test('统一工程提供管理员登录入口但不提供管理员注册', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('link', { name: '管理员登录', exact: true }).click()
  await expect(page.locator('#admin-account')).toBeVisible()
  await expect(page.getByRole('heading', { name: '管理专用通道' })).toBeVisible()
  await page.getByRole('button', { name: '返回首页', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { name: /让包裹/ })).toBeVisible()
  await page.goto('/admin/register')
  await expect(page.getByRole('heading', { name: '页面不存在或暂不可用' })).toBeVisible()
})

test('两端导航铃铛打开各自通知并同步已读角标', async ({ page }) => {
  for (const operator of [false, true]) {
    await login(page, operator)
    if (operator) {
      await page.locator('.workspace-nav').getByRole('button', { name: '订单调度', exact: true }).click()
      await expect(page).toHaveURL(/\/ops\/orders$/)
    }
    const bell = page.locator('.workspace-notification')
    await expect(bell).toHaveAttribute('aria-label', '消息通知，3 条未读')
    const notificationUrl = page.url()
    await bell.click()
    if (operator) await expect(page).toHaveURL(notificationUrl)
    const panel = page.locator(
      operator
        ? '[data-fidelity="ops-notifications"] .notifications-drawer'
        : '[data-fidelity="user-notifications"]',
    )
    await panel.waitFor()
    await page.getByRole('button', { name: '全部标为已读', exact: true }).click()
    await expect(bell).toHaveAttribute('aria-label', '消息通知，0 条未读')
    await expect(bell.locator('span')).toHaveCount(0)
    if (operator) {
      await panel.getByRole('button', { name: '关闭消息通知', exact: true }).click()
      await expect(panel).toBeHidden()
      await expect(page).toHaveURL(notificationUrl)
    }
    await navigate(page, operator ? '/ops/workbench' : '/user/send')
    await expect(page.locator('.workspace-notification')).toHaveAttribute('aria-label', '消息通知，0 条未读')
  }
})
