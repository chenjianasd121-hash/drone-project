import { expect, test, type Page } from './fixtures'

async function move(page: Page, path: string) {
  await page.evaluate((url) => {
    history.pushState({}, '', url)
    dispatchEvent(new PopStateEvent('popstate'))
  }, path)
}
async function adminLogin(page: Page, destination = 'overview') {
  await page.locator('#admin-account').fill('demo_admin')
  await page.locator('#admin-password').fill('CloudWing2026!')
  await page.locator('#admin-captcha').fill('ZK9P')
  await page.getByRole('button', { name: '安全登录管理后台' }).click()
  await expect(page.locator(`[data-page="${destination}"]`)).toBeVisible()
}
test('官网入口与三个角色在同一应用内切换，样式和权限正确隔离', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /让包裹/ })).toBeVisible()
  await page.locator('.workspace-guest').getByRole('link', { name: '登录', exact: true }).click()
  await page.getByRole('link', { name: '管理员登录', exact: true }).click()
  await adminLogin(page)
  await expect(page.locator('html')).toHaveAttribute('data-app-surface', 'admin')
  await move(page, '/login')
  await page.getByPlaceholder('手机号或账号').fill('13800000001')
  await page.getByPlaceholder('登录密码', { exact: true }).fill('demo123')
  await page.getByPlaceholder('验证码', { exact: true }).fill('1234')
  await page.getByRole('button', { name: '登录用户端' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('.workspace-nav [aria-current="page"]')).toHaveText('首页')
  await expect(page.locator('html')).toHaveAttribute('data-app-surface', 'delivery')
  await expect(page.locator('.admin-layout')).toHaveCount(0)
  await move(page, '/admin/users')
  await expect(page).toHaveURL(/\/403$/)
  await move(page, '/ops/login')
  await page.getByPlaceholder('手机号或账号', { exact: true }).fill('operator')
  await page.getByPlaceholder('登录密码', { exact: true }).fill('demo123')
  await page.getByPlaceholder('图形验证码', { exact: true }).fill('7P3K')
  await page.getByRole('button', { name: '登录运营工作台' }).click()
  await expect(page).toHaveURL(/\/ops$/)
  await expect(page.locator('.workspace-nav [aria-current="page"]')).toHaveText('首页')
  await move(page, '/user/orders')
  await expect(page).toHaveURL(/\/403$/)
  await move(page, '/admin/login')
  await adminLogin(page)
  await expect(page.locator('html')).toHaveAttribute('data-app-surface', 'admin')
  await expect(page.locator('.workspace-header')).toHaveCount(0)
  await move(page, '/ops/workbench')
  await expect(page).toHaveURL(/\/403$/)
})
test('直接访问三个工作区各自回到正确登录页，刷新恢复身份', async ({ page }) => {
  for (const [path, login] of [
    ['/user/orders', '/login'],
    ['/ops/workbench', '/ops/login'],
    ['/admin/users', '/admin/login'],
  ]) {
    await page.goto(path!)
    await expect(page).toHaveURL((url) => url.pathname === login)
    expect(new URL(page.url()).pathname).toBe(login)
    expect(new URL(page.url()).searchParams.get('redirect')).toBe(path)
  }
  await adminLogin(page, 'users')
  await page.reload()
  await expect(page).toHaveURL(/\/admin\/users$/)
})

for (const width of [1440, 390]) {
  test(`管理员登录可返回普通登录页 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/admin/login?redirect=/admin/users')
    const back = page.getByRole('link', { name: '返回用户登录', exact: true })
    await expect(back).toBeVisible()
    await expect(back).toHaveAttribute('href', '/login')
    await back.scrollIntoViewIfNeeded()
    const box = await back.boundingBox()
    expect(box!.x).toBeGreaterThanOrEqual(0)
    expect(box!.x + box!.width).toBeLessThanOrEqual(width)
    if (process.env.CAPTURE_ADMIN_RETURN) {
      await page.evaluate(() => document.fonts.ready)
      await page.locator('.login-card').screenshot({ path: `qa/admin-return/${width}.png` })
    }
    if (width === 1440) {
      await back.focus()
      await page.keyboard.press('Enter')
    } else await back.click()
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('heading', { name: '登录云翼乡递' })).toBeVisible()
    await expect(page.locator('.identity-option.selected')).toHaveText('普通用户')
    await page.getByRole('link', { name: '管理员登录', exact: true }).click()
    await expect(page.locator('#admin-account')).toBeVisible()
    await page.getByRole('button', { name: '返回首页', exact: true }).click()
    await expect(page).toHaveURL(/\/$/)
  })
}
