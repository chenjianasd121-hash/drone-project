import { expect, test } from '../fixtures'

test.beforeEach(async ({ page }) => {
  await page.goto('/login')
  await page.getByPlaceholder('手机号或账号').fill('13800000001')
  await page.getByPlaceholder('登录密码').fill('demo123')
  await page.getByPlaceholder('验证码', { exact: true }).fill('1234')
  await page.getByRole('button', { name: '登录用户端', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
  await page.locator('.workspace-nav').getByRole('button', { name: '配送追踪', exact: true }).click()
  await expect(page.locator('[data-fidelity="user-orders"]')).toBeVisible()
})

test('原稿订单筛选与查询保持可操作', async ({ page }) => {
  await page.getByRole('button', { name: '已完成', exact: true }).click()
  await expect(page.locator('.order-card')).toHaveCount(1)
  await expect(page.locator('.order-card')).toContainText('CYXD20260831012')
  await page.getByRole('button', { name: '全部订单', exact: true }).click()
  await expect(page.locator('.order-card')).toHaveCount(4)
  await page.getByRole('textbox', { name: '搜索订单号或收货节点' }).fill('不存在的订单')
  await page.getByRole('button', { name: '查询订单', exact: true }).click()
  await expect(page.locator('.order-card')).toHaveCount(0)
})

test('接口节点可打开和关闭详情', async ({ page }) => {
  await page.locator('header').getByRole('button', { name: '服务站点', exact: true }).click()
  await expect(page.locator('[data-fidelity="user-stations"]')).toBeVisible()
  await page.getByRole('button', { name: 'NODE-001', exact: true }).first().click()
  const dialog = page.locator('#node-drawer')
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: '关闭节点详情', exact: true }).click()
  await expect(dialog).toBeHidden()
})

test('原稿错误表单可以修正后提交', async ({ page }) => {
  await page.evaluate(() => {
    history.pushState({}, '', '/user/send?state=error')
    dispatchEvent(new PopStateEvent('popstate'))
  })
  await expect(page.locator('.send-parcel-page')).toBeVisible()
  const submit = page.getByRole('button', { name: '提交订单', exact: true })
  await expect(submit).toBeDisabled()
  await page.getByPlaceholder('请输入收件人姓名').fill('测试收件人')
  await page.getByPlaceholder('请输入联系电话').fill('13800001234')
  await page.getByPlaceholder('请输入包裹名称').fill('测试资料')
  await page.locator('#weight').fill('1.2')
  await page.getByRole('checkbox').check()
  await expect(submit).toBeEnabled()
  await submit.click()
  await expect(page.locator('[data-fidelity="user-success"]')).toBeVisible()
})

test('个人资料与消息状态跨页面保留', async ({ page }) => {
  await page.locator('header .workspace-person').click()
  await expect(page.locator('[data-fidelity="user-profile"]')).toBeVisible()
  await page.locator('#nickname').fill('页面测试昵称')
  await page.getByRole('button', { name: '保存', exact: true }).click()
  await page.getByRole('button', { name: '消息通知', exact: true }).click()
  await expect(page.locator('[data-fidelity="user-notifications"]')).toBeVisible()
  await page.getByRole('button', { name: '全部标为已读', exact: true }).click()
  await expect(page.locator('.read-message')).toHaveCount(3)
  await page.getByRole('button', { name: '个人资料', exact: true }).click()
  await expect(page.locator('#nickname')).toHaveValue('页面测试昵称')
})
