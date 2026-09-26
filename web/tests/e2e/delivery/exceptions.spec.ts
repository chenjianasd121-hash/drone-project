import { expect, test, type Page } from '../fixtures'
import { installExceptionFixture } from './exceptions-fixture'

async function login(page: Page) {
  await page.goto('/ops/login')
  await page.getByPlaceholder('手机号或账号', { exact: true }).fill('operator')
  await page.getByPlaceholder('登录密码', { exact: true }).fill('demo123')
  await page.getByPlaceholder('图形验证码', { exact: true }).fill('7P3K')
  await page.getByRole('button', { name: '登录运营工作台' }).click()
  await expect(page).toHaveURL(/\/ops$/)
  await page.goto('/ops/exceptions')
}

for (const width of [1366, 1920, 2560]) {
  test('real-API exception layout, filters and linked mission ' + width, async ({ page }) => {
    const state = await installExceptionFixture(page)
    await page.setViewportSize({ width, height: 1080 })
    await login(page)
    await expect(page.getByTestId('exception-pending')).toHaveText('6')
    await expect(page.locator('.detail-panel')).toHaveAttribute('data-exception-id', 'exception-1')
    await expect(page.locator('.detail-data')).toContainText('28%')
    await expect(page.locator('.mini-map .geo-route-marker')).toHaveCount(3)
    await expect(page.locator('#operator')).toHaveValue('李运营')
    await page.getByRole('button', { name: '查看原始事件' }).click()
    await expect(page.getByRole('dialog')).toContainText('battery_remaining_pct')
    await page.getByRole('dialog').getByRole('button', { name: '关闭此对话框' }).click()
    await page.getByRole('button', { name: '异常下一页', exact: true }).click()
    await expect(page.locator('.exception-items .exception-item')).toHaveCount(1)
    await page.getByRole('button', { name: '异常上一页', exact: true }).click()
    await expect(page.locator('.exception-items .exception-item')).toHaveCount(5)
    await page.getByRole('button', { name: '筛选异常', exact: true }).click()
    await page.getByRole('combobox', { name: '异常类型', exact: true }).selectOption('VISION_FAILURE')
    await page.getByRole('button', { name: '应用筛选', exact: true }).click()
    await expect(page.locator('.exception-items .exception-item')).toHaveCount(1)
    await expect(page.locator('.detail-panel')).toHaveAttribute('data-exception-id', 'exception-2')
    await page.screenshot({ path: 'qa/exceptions/desktop-' + width + '.png', fullPage: true })
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)).toBe(false)
    const overlap = await page.locator('.mission-panel').evaluate((root) => {
      const map = root.querySelector('.mini-map')!.getBoundingClientRect()
      return [...root.querySelectorAll('.mission-data dd')].some((el) => {
        const range = document.createRange()
        range.selectNodeContents(el)
        return [...range.getClientRects()].some(
          (r) =>
            r.width > 0 &&
            Math.min(r.right, map.right) > Math.max(r.left, map.left) &&
            Math.min(r.bottom, map.bottom) > Math.max(r.top, map.top),
        )
      })
    })
    expect(overlap).toBe(false)
    expect(state.posts).toHaveLength(0)
    await page.getByRole('button', { name: '进入任务监控', exact: true }).click()
    await expect(page).toHaveURL(new RegExp('/ops/missions/' + state.mission.mission_id))
  })
}

test('draft survives reload and formal disposal changes status without a flight command', async ({
  page,
}) => {
  const state = await installExceptionFixture(page)
  await login(page)
  await expect(page.locator('.detail-panel')).toHaveAttribute('data-exception-id', 'exception-1')
  await page.getByLabel('处置方式', { exact: false }).selectOption('MONITOR')
  await page.locator('#disposal-description').fill('已联系现场安全员，继续核对')
  await page.getByRole('button', { name: '暂存记录', exact: true }).click()
  await expect(page.getByText('草稿已保存', { exact: true })).toBeVisible()
  expect(state.rows[0]!.status).toBe('PENDING')
  await page.reload()
  await expect(page.locator('#disposal-description')).toHaveValue('已联系现场安全员，继续核对')
  await page.getByRole('button', { name: '保存处置记录', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('勾选核对确认')
  await page.locator('#record-confirm').check()
  await page.getByRole('button', { name: '保存处置记录', exact: true }).click()
  await expect(page.locator('.detail-heading .pending-badge')).toHaveText('处理中')
  await page.locator('#disposal-method').selectOption('RESOLVED')
  await page.locator('#disposal-description').fill('已核对现场情况，异常处置完成')
  await page.locator('#record-confirm').check()
  await page.getByRole('button', { name: '保存处置记录', exact: true }).click()
  await expect(page.locator('.detail-heading .pending-badge')).toHaveText('已关闭')
  await expect(page.locator('#disposal-description')).toBeDisabled()
  expect(state.records).toHaveLength(2)
  expect(state.aborts).toBe(0)
  expect(state.posts.every((p) => !!p.key && !('operator_id' in p.body))).toBe(true)
})

test('background updates retain edited notes and flag a changed exception version', async ({ page }) => {
  const state = await installExceptionFixture(page)
  await login(page)
  await expect(page.locator('.detail-panel')).toHaveAttribute('data-exception-id', 'exception-1')
  await page.locator('#disposal-description').fill('未保存的现场核查记录')
  state.rows[0]!.version++
  await page.getByRole('button', { name: '刷新异常', exact: true }).click()
  await expect(page.locator('#disposal-description')).toHaveValue('未保存的现场核查记录')
  await expect(page.getByRole('button', { name: '保存处置记录', exact: true })).toBeDisabled()
  await expect(page.getByRole('alert')).toContainText('异常已被更新')
})

test('abort needs a reason and confirmation, and does not mark mission aborted on acceptance', async ({
  page,
}) => {
  const state = await installExceptionFixture(page)
  await login(page)
  await expect(page.getByRole('button', { name: '人工中止 Mission', exact: true })).toBeEnabled()
  await page.getByRole('button', { name: '人工中止 Mission', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: '确认人工中止任务？' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('button', { name: '确认中止', exact: true })).toBeDisabled()
  await dialog.locator('#termination-description').fill('现场安全员核实，申请中止模拟任务')
  await dialog.locator('#termination-confirm').check()
  await dialog.getByRole('button', { name: '确认中止', exact: true }).click()
  await expect(dialog).not.toBeVisible()
  await expect(page.locator('.exception-command')).toContainText('已受理')
  expect(state.aborts).toBe(1)
  expect(state.mission.status).toBe('EN_ROUTE')
  expect(state.posts.at(-1)!.body.expected_mission_version).toBe(3)
})

test('empty and failed APIs never display prototype alerts or enable unsafe actions', async ({ page }) => {
  const state = await installExceptionFixture(page)
  state.rows.splice(0)
  await login(page)
  await expect(page.getByTestId('exception-pending')).toHaveText('0')
  await expect(page.locator('.exception-items')).toContainText('暂无异常')
  await expect(page.getByRole('button', { name: '人工中止 Mission', exact: true })).toBeDisabled()
  await expect(page.locator('.detail-panel')).not.toContainText('UAV-01')
  state.unavailable = true
  await page.getByRole('button', { name: '刷新异常', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('服务暂时不可用')
})

test('paused telemetry expires and cannot authorize an abort', async ({ page }) => {
  await page.clock.install()
  await installExceptionFixture(page)
  await login(page)
  await expect(page.getByRole('button', { name: '人工中止 Mission', exact: true })).toBeEnabled()
  await page.getByRole('switch', { name: '自动刷新' }).click()
  await page.clock.fastForward(16000)
  await expect(page.locator('.detail-data')).toContainText('状态待刷新')
  await expect(page.getByRole('button', { name: '人工中止 Mission', exact: true })).toBeDisabled()
  await expect(page.locator('.detail-data')).not.toContainText('28%')
})

test('an old backend produces a clear module-not-loaded error', async ({ page }) => {
  await installExceptionFixture(page)
  await page.route('**/api/v1/exceptions?*', (route) =>
    route.fulfill({
      status: 404,
      json: {
        error_code: 'NOT_FOUND',
        message: 'Not found',
        request_id: 'test',
        occurred_at: new Date().toISOString(),
      },
    }),
  )
  await login(page)
  await expect(page.getByRole('alert')).toContainText('异常接口尚未加载')
  await expect(page.getByRole('button', { name: '保存处置记录', exact: true })).toBeDisabled()
})
