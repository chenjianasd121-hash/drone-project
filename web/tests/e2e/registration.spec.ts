import { expect, test } from './fixtures'

test('协议弹窗不代勾同意，注册按钮使用手形并严格限制未同意提交', async ({ page }) => {
  await page.goto('/register')
  const submit = page.getByRole('button', { name: '注册并进入用户端', exact: true })
  await expect(submit).toBeDisabled()
  await expect(submit).toHaveCSS('cursor', 'pointer')
  for (const title of ['用户服务协议', '隐私说明']) {
    await page.getByRole('button', { name: '《' + title + '》', exact: true }).click()
    const dialog = page.getByRole('dialog', { name: title, exact: true })
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('h3')).toHaveCount(6)
    await dialog.getByRole('button', { name: '关闭', exact: true }).last().click()
    await expect(page.locator('#agreement')).not.toBeChecked()
  }
  await page.locator('#agreement').check()
  await expect(submit).toBeEnabled()
})

for (const width of [1440, 390]) {
  test('注册下拉框按主题显示并可选择节点 ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/register')
    await page.locator('#user-node').click()
    const option = page.getByRole('option', { name: '清河村服务点', exact: true })
    await expect(option).toBeVisible()
    await expect(page.locator('.el-popper.registration-select-dropdown:visible')).toHaveCSS(
      'border-radius',
      '6px',
    )
    await option.click()
    await expect(page.locator('#user-form .registration-select')).toContainText('清河村服务点')
    const logo = page.locator('header img.app-logo').first()
    await expect(logo).toHaveAttribute('src', '/logo.png')
    expect(await logo.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(1000)
  })
}

test('运营邀请码由服务端检查，注册成功后进入运营首页', async ({ page }) => {
  await page.goto('/register?role=operator')
  await page.locator('#operator-name').fill('新运营人员')
  await page.locator('#operator-phone').fill('13900009991')
  await page.locator('#operator-code').fill('1234')
  await page.locator('#operator-password').fill('Register123')
  await page.locator('#operator-confirm').fill('Register123')
  await page.locator('#operator-station').click()
  await page.getByRole('option', { name: '清河村配送站', exact: true }).click()
  await page.locator('#operator-authorization').fill('wrong')
  await page.locator('#agreement').check()
  await page.getByRole('button', { name: '注册并进入运营端', exact: true }).click()
  await expect(page.getByText('运营邀请码或授权码不正确', { exact: true })).toBeVisible()
  await expect(page.locator('#operator-name')).toHaveValue('新运营人员')
  await page.locator('#operator-authorization').fill('1234')
  await page.getByRole('button', { name: '注册并进入运营端', exact: true }).click()
  await expect(page).toHaveURL(/\/ops$/)
  await expect(page.locator('.workspace-person')).toContainText('新运营人员')
})

test('注册服务不可用时不回退假数据', async ({ page }) => {
  await page.route('**/auth/registration-options', (route) =>
    route.fulfill({
      status: 503,
      json: {
        error_code: 'UNAVAILABLE',
        message: 'Unavailable',
        request_id: 'test',
        occurred_at: new Date().toISOString(),
      },
    }),
  )
  await page.goto('/register')
  await expect(page.getByRole('alert')).toContainText('暂时无法读取注册配置')
  await page.locator('#agreement').check()
  await expect(page.getByRole('button', { name: '注册并进入用户端', exact: true })).toBeDisabled()
})
