import { expect, test, type Page } from '../fixtures'

const workspaceModule =
  /\/(?:src\/modules\/delivery\/views\/fidelity\/WorkspaceView\.vue|assets\/WorkspaceView-[^/]+\.js)(?:\?|$)/

async function login(page: Page) {
  await page.goto('/login')
  await page.getByPlaceholder('手机号或账号', { exact: true }).fill('13800000001')
  await page.getByPlaceholder('登录密码', { exact: true }).fill('demo123')
  await page.getByPlaceholder('验证码', { exact: true }).fill('1234')
  await page.getByRole('button', { name: '登录用户端', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
}

test('desktop home navigation opens all four original pages without reloading', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await login(page)
  let documents = 0
  page.on('request', (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) documents++
  })
  for (const [label, url, content] of [
    ['我要寄件', /\/user\/send$/, '.send-parcel-page'],
    ['配送追踪', /\/user\/orders$/, '[data-fidelity="user-orders"]'],
    ['服务站点', /\/user\/stations$/, '[data-fidelity="user-stations"]'],
    ['关于我们', /\/about$/, '[data-fidelity="about"]'],
  ] as const) {
    await page
      .getByRole('navigation', { name: '主导航', exact: true })
      .getByRole('button', { name: label, exact: true })
      .click()
    await expect(page).toHaveURL(url)
    await expect(page.locator(content)).toBeVisible()
    await expect(
      page
        .getByRole('navigation', { name: '主导航', exact: true })
        .getByRole('button', { name: label, exact: true }),
    ).toHaveAttribute('aria-current', 'page')
  }
  expect(documents).toBe(0)
  expect(errors).toEqual([])
})

test('a cached missing ESM export recovers on the requested navigation', async ({ page }) => {
  await login(page)
  await page.route('**/__navigation-gcoord-fixture.js', (route) =>
    route.fulfill({ contentType: 'application/javascript', body: 'export default { GCJ02: "GCJ02" };' }),
  )
  await page.route(
    workspaceModule,
    (route) =>
      route.fulfill({
        contentType: 'application/javascript',
        body: 'import { GCJ02 } from "/__navigation-gcoord-fixture.js"; export default { name: GCJ02 };',
      }),
    { times: 1 },
  )
  let documents = 0
  page.on('request', (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) documents++
  })
  await page
    .getByRole('navigation', { name: '主导航', exact: true })
    .getByRole('button', { name: '我要寄件', exact: true })
    .click()
  await expect(page).toHaveURL(/\/user\/send$/)
  await expect(page.locator('.send-parcel-page')).toBeVisible()
  expect(documents).toBe(1)
  await page
    .getByRole('navigation', { name: '主导航', exact: true })
    .getByRole('button', { name: '服务站点', exact: true })
    .click()
  await expect(page.locator('[data-fidelity="user-stations"]')).toBeVisible()
  expect(documents).toBe(1)
})

test('unrelated navigation errors show feedback without a reload', async ({ page }) => {
  await login(page)
  await page.route(workspaceModule, (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: 'throw new Error("unrelated page initialization failure"); export default {};',
    }),
  )
  let documents = 0
  page.on('request', (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) documents++
  })
  await page
    .getByRole('navigation', { name: '主导航', exact: true })
    .getByRole('button', { name: '我要寄件', exact: true })
    .click()
  await expect(page.getByText('页面打开失败，请稍后重试', { exact: true })).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
  expect(documents).toBe(0)
})
