import { expect, test } from './fixtures'

for (const width of [1440, 390]) {
  test(`登录注册悬停与键盘焦点使用导航强调色 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const accent = await page
      .locator('.workspace-nav .current')
      .evaluate((node) => getComputedStyle(node).color)
    for (const name of ['登录', '注册']) {
      const link = page.locator('.workspace-guest').getByRole('link', { name, exact: true })
      await link.hover()
      await expect(link).toHaveCSS('color', accent)
      await link.focus()
      await expect(link).toHaveCSS('color', accent)
    }
  })
}

for (const operator of [false, true]) {
  test(`${operator ? '运营' : '用户'}登录忽略旧回跳并先进入首页`, async ({ page }) => {
    await page.goto(operator ? '/ops/login?redirect=/ops/workbench' : '/login?redirect=/user/orders')
    await page.getByPlaceholder('手机号或账号').fill(operator ? 'operator' : '13800000001')
    await page.getByPlaceholder('登录密码', { exact: true }).fill('demo123')
    await page
      .getByPlaceholder(operator ? '图形验证码' : '验证码', { exact: true })
      .fill(operator ? '7P3K' : '1234')
    await page.getByRole('button', { name: operator ? '登录运营工作台' : '登录用户端', exact: true }).click()
    await expect(page).toHaveURL(operator ? /\/ops$/ : /\/$/)
    await expect(page.locator('.workspace-nav [aria-current="page"]')).toHaveText('首页')
    await expect(page.locator('.workspace-guest')).toHaveCount(0)
    await page.reload()
    await expect(page.locator('.workspace-nav [aria-current="page"]')).toHaveText('首页')
  })
}

test('用户可手工填写固定验证码 1234，错误码不能登录', async ({ page }) => {
  await page.goto('/login')
  await page.getByPlaceholder('手机号或账号').fill('13800000001')
  await page.getByPlaceholder('登录密码', { exact: true }).fill('demo123')
  await page.getByPlaceholder('验证码', { exact: true }).fill('0000')
  await page.getByRole('button', { name: '登录用户端', exact: true }).click()
  await expect(page.getByText('短信验证码不正确', { exact: true })).toBeVisible()
  await expect(page).toHaveURL(/\/login$/)
  await page.getByPlaceholder('验证码', { exact: true }).fill('1234')
  await page.getByRole('button', { name: '登录用户端', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('.workspace-person')).toContainText('张同学')
})
