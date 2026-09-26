import { expect, test, type Page } from './fixtures'
import manifest from '../../src/generated/page-manifest.json' with { type: 'json' }

async function login(page: Page) {
  await page.goto('/admin/login')
  await page.locator('#admin-account').fill('demo_admin')
  await page.locator('#admin-password').fill('CloudWing2026!')
  await page.locator('#admin-captcha').fill('ZK9P')
  await page.getByRole('button', { name: '安全登录管理后台' }).click()
  await expect(page.locator('[data-page="overview"]')).toBeVisible()
}
async function navigate(page: Page, id: string) {
  const menu: Record<string, string> = {
    overview: '总览',
    users: '普通用户管理',
    operators: '调度运营管理',
    applications: '调度运营管理',
    roles: '角色权限管理',
    drones: '无人机设备',
    agents: 'Agent 管理',
    'agent-health': 'Agent 管理',
    stations: '配送站管理',
    nodes: '收货节点管理',
    'node-inspection': '收货节点管理',
    missions: 'Mission 管理',
    logs: '系统日志',
  }
  const tabs: Record<string, string> = {
    'settings-delivery': '配送业务规则',
    'settings-notifications': '通知设置',
    'settings-security': '账号安全',
    'settings-data': '日志与数据',
    'settings-status': '系统状态',
  }
  await page
    .locator('.sidebar')
    .getByRole('button', { name: menu[id] || '系统设置', exact: true })
    .click()
  if (id === 'applications') await page.getByRole('button', { name: /注册申请/ }).click()
  if (id === 'agent-health') await page.getByRole('button', { name: '服务状态', exact: true }).first().click()
  if (id === 'node-inspection')
    await page.getByRole('button', { name: '配置核验', exact: true }).first().click()
  if (tabs[id]) await page.getByRole('button', { name: tabs[id], exact: true }).click()
  await expect(page.locator(`[data-page="${id}"]`)).toBeVisible()
}
const pages = [
  'overview',
  'users',
  'operators',
  'applications',
  'roles',
  'drones',
  'agents',
  'agent-health',
  'stations',
  'nodes',
  'node-inspection',
  'missions',
  'logs',
  'settings-basic',
  'settings-delivery',
  'settings-notifications',
  'settings-security',
  'settings-data',
  'settings-status',
]

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 1366, height: 768 },
]) {
  test(`all admin pages fill ${viewport.width}x${viewport.height} without broken assets`, async ({
    page,
  }) => {
    test.setTimeout(180000)
    await page.setViewportSize(viewport)
    const errors: string[] = []
    const external: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('request', (request) => {
      if (
        /^https?:/.test(request.url()) &&
        !request.url().startsWith(process.env.E2E_BASE_URL || 'http://127.0.0.1:5173')
      )
        external.push(request.url())
    })
    await login(page)
    for (const id of pages) {
      await navigate(page, id)
      await page.evaluate(() => document.fonts.ready)
      const dimensions = await page.evaluate(() => ({
        width: innerWidth,
        scroll: document.documentElement.scrollWidth,
        root: document.querySelector('[data-page]')!.getBoundingClientRect().width,
        content: document.querySelector('.admin-content')!.getBoundingClientRect().width,
        sidebar: document.querySelector('.admin-sidebar')!.getBoundingClientRect().width,
      }))
      expect(dimensions.scroll, `${id} horizontal overflow`).toBeLessThanOrEqual(dimensions.width + 1)
      expect(dimensions.root).toBeCloseTo(dimensions.content, 0)
      expect(dimensions.content + dimensions.sidebar).toBeCloseTo(dimensions.width, 0)
      expect(dimensions.sidebar).toBeCloseTo(241.875, 0)
      await expect(page.locator('.breadcrumb, .breadcrumbs, [aria-label="当前位置"]')).toHaveCount(0)
      const typeSizes = await page.evaluate(() => ({
        title: getComputedStyle(document.querySelector('.admin-page-main h1')!).fontSize,
        toolbar: document.querySelector('.admin-toolbar')!.getBoundingClientRect().height,
        navFonts: [...document.querySelectorAll('.admin-nav-item')].map(
          (item) => getComputedStyle(item).fontSize,
        ),
        table: document.querySelector('.el-table')
          ? getComputedStyle(document.querySelector('.el-table')!).fontSize
          : null,
      }))
      expect(typeSizes.title, `${id} heading size`).toBe('24.375px')
      expect(typeSizes.toolbar).toBeCloseTo(51.5625, 0)
      expect(typeSizes.navFonts).toEqual(['15.9375px', ...Array(10).fill('13.125px')])
      if (typeSizes.table) expect(typeSizes.table, `${id} table size`).toBe('13.125px')
      expect(
        await page.evaluate(() =>
          [...document.images].filter((img) => !img.complete || !img.naturalWidth).map((img) => img.src),
        ),
        `${id} assets`,
      ).toEqual([])
    }
    expect(errors).toEqual([])
    expect(external).toEqual([])
  })
}

test('login, route protection, logout and session restore', async ({ page }) => {
  await page.goto('/admin/users')
  await expect(page).toHaveURL(/admin\/login/)
  await login(page)
  await page.getByRole('button', { name: '退出登录', exact: true }).click()
  await page.getByRole('button', { name: '取消', exact: true }).click()
  await expect(page.locator('[data-page="overview"]')).toBeVisible()
  await page.reload()
  await expect(page.locator('[data-page="overview"]')).toBeVisible()
  expect(await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length }))).toEqual(
    { local: 0, session: 1 },
  )
  await page.getByRole('button', { name: '退出登录', exact: true }).click()
  await page.locator('.el-message-box').getByRole('button', { name: '退出登录', exact: true }).click()
  await expect(page).toHaveURL(/admin\/login/)
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0)
})

test('user search, pagination, create and cancel', async ({ page }) => {
  await login(page)
  await navigate(page, 'users')
  const search = page.getByRole('textbox', { name: '搜索姓名、手机号或用户编号' })
  await search.fill('没有此用户')
  await page.getByRole('button', { name: '查询', exact: true }).click()
  await expect(page.getByText('暂无符合条件的记录')).toBeVisible()
  await page.getByRole('button', { name: '重置', exact: true }).click()
  await expect(page.getByText('USR-0001', { exact: true })).toBeVisible()
  await page.locator('.el-pager').getByText('2', { exact: true }).click()
  await expect(page.getByText('USR-DEMO-0006', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '新建用户', exact: true }).click()
  await expect(page.locator('.prototype-dialog')).toBeVisible()
  await page.locator('.prototype-dialog input[data-field="f0"]').fill('迁移测试用户')
  await page.locator('.prototype-dialog input[data-field="f1"]').fill('13800001234')
  await page.locator('.prototype-dialog label[data-field="f14"]').click()
  await page.locator('.prototype-dialog').getByRole('button', { name: '创建账号', exact: true }).click()
  await expect(page.locator('.prototype-dialog')).toContainText('账号创建成功')
  await expect(page.locator('.prototype-dialog')).toContainText('迁移测试用户')
  await page.keyboard.press('Escape')
  await page.locator('.el-pager').getByText('1', { exact: true }).click()
  await expect(page.getByText('迁移测试用户', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '新建用户', exact: true }).click()
  await page.locator('.prototype-dialog').getByRole('button', { name: '取消', exact: true }).click()
  await expect(page.locator('.prototype-dialog')).toHaveCount(0)
})

test('delivery settings save uses confirmation and survives route navigation', async ({ page }) => {
  await login(page)
  await navigate(page, 'settings-delivery')
  const first = page
    .locator('[data-page="settings-delivery"] .prototype-control input:not([disabled])')
    .first()
  await first.fill('2.5')
  await page.getByRole('button', { name: '保存配送业务规则', exact: true }).click()
  await expect(page.locator('.prototype-dialog')).toBeVisible()
  await page.locator('.prototype-dialog label[data-field="f6"]').click()
  await page.locator('.prototype-dialog').getByRole('button', { name: '确认保存', exact: true }).click()
  await expect(page.locator('.prototype-dialog')).toContainText('保存成功')
  await page.keyboard.press('Escape')
  await navigate(page, 'overview')
  await navigate(page, 'settings-delivery')
  await expect(
    page.locator('[data-page="settings-delivery"] .prototype-control input:not([disabled])').first(),
  ).toHaveValue('2.5')
})

test('register a drone and Agent using the supplied dialogs', async ({ page }) => {
  await login(page)
  await navigate(page, 'drones')
  await page.getByRole('button', { name: '新增无人机', exact: true }).click()
  await page.locator('.prototype-dialog label[data-field="f19"]').click()
  await page.locator('.prototype-dialog').getByRole('button', { name: '登记设备', exact: true }).click()
  await expect(page.locator('.prototype-dialog')).toContainText('设备登记成功')
  await page.keyboard.press('Escape')
  await expect(page.locator('.el-table').first()).toContainText('UAV-05')
  await navigate(page, 'agents')
  await page.getByRole('button', { name: '注册 Agent', exact: true }).click()
  await page.locator('.prototype-dialog label[data-field="f20"]').click()
  await page.locator('.prototype-dialog').getByRole('button', { name: '注册 Agent', exact: true }).click()
  await expect(page.locator('.prototype-dialog')).toContainText('Agent注册成功')
  await page.keyboard.press('Escape')
  await expect(page.locator('.el-table').first()).toContainText('AGENT-05')
})

test('create a receiving node with coordinate validation', async ({ page }) => {
  await login(page)
  await navigate(page, 'nodes')
  await page.getByRole('button', { name: '新增收货节点', exact: true }).click()
  await page.locator('.prototype-dialog input[data-field="f4"]').fill('测试收货节点')
  await page.locator('.prototype-dialog input[data-field="f8"]').fill('演示场地东侧')
  await page.locator('.prototype-dialog input[data-field="f9"]').fill('99')
  await page.locator('.prototype-dialog label[data-field="f24"]').click()
  await page.locator('.prototype-dialog').getByRole('button', { name: '创建收货节点', exact: true }).click()
  await expect(page.getByText('经纬度不在有效范围内')).toBeVisible()
  await page.locator('.prototype-dialog input[data-field="f9"]').fill('24.726018')
  await page.locator('.prototype-dialog').getByRole('button', { name: '创建收货节点', exact: true }).click()
  await expect(page.locator('.prototype-dialog')).toContainText('收货节点创建成功')
  await expect(page.locator('.prototype-dialog')).toContainText('测试收货节点')
  await page.keyboard.press('Escape')
  await expect(page.locator('.el-table').first()).toContainText('测试收货节点')
})

test('review an operator application and update the account list', async ({ page }) => {
  await login(page)
  await navigate(page, 'applications')
  await page.getByRole('button', { name: '审核', exact: true }).first().click()
  await expect(page.locator('.prototype-dialog')).toBeVisible()
  await page.locator('.prototype-dialog input[data-field="f0"]').fill('OP-REVIEW-TEST')
  await page.locator('.prototype-dialog textarea[data-field="f13"]').fill('演示核验通过')
  await page.locator('.prototype-dialog label[data-field="f14"]').click()
  await page.locator('.prototype-dialog').getByRole('button', { name: '审核通过', exact: true }).click()
  await expect(page.locator('.prototype-dialog')).toHaveCount(0)
  await expect(page.locator('.el-table').first()).toContainText('已通过')
  await navigate(page, 'operators')
  await expect(page.locator('.el-table').first()).toContainText('OP-REVIEW-TEST')
})

test('registration switch saves only after security confirmation', async ({ page }) => {
  await login(page)
  await navigate(page, 'settings-security')
  const registration = page.getByRole('switch', { name: '允许普通用户注册' })
  await expect(registration).toHaveAttribute('aria-checked', 'false')
  await registration.locator('..').click()
  await page.getByRole('button', { name: '保存账号安全设置', exact: true }).first().click()
  await page.locator('.prototype-dialog input[data-field="f3"]').fill('CloudWing2026!')
  await page.locator('.prototype-dialog input[data-field="f4"]').fill('7K9P')
  await page.locator('.prototype-dialog label[data-field="f8"]').click()
  await page.locator('.prototype-dialog').getByRole('button', { name: '确认保存', exact: true }).click()
  await expect(page.locator('.prototype-dialog')).toContainText('保存成功')
  await page.keyboard.press('Escape')
  await navigate(page, 'overview')
  await navigate(page, 'settings-security')
  await expect(page.getByRole('switch', { name: '允许普通用户注册' })).toHaveAttribute('aria-checked', 'true')
})

test('all supplied dialog states fit the smallest desktop viewport', async ({ page }) => {
  test.setTimeout(180000)
  await page.setViewportSize({ width: 1366, height: 768 })
  await login(page)
  for (const entry of manifest.filter((entry) => entry.parent)) {
    await page.evaluate((id) => {
      const root = document.querySelector('#app') as HTMLElement & {
        __vue_app__: {
          config: { globalProperties: { $pinia: { _s: Map<string, { open(id: string): void }> } } }
        }
      }
      root.__vue_app__.config.globalProperties.$pinia._s.get('workspace')!.open(id)
    }, entry.id)
    const dialog = page.locator('.prototype-dialog')
    await expect(dialog).toBeVisible()
    await page.waitForTimeout(350)
    const box = await dialog.boundingBox()
    expect(box, entry.id).not.toBeNull()
    expect(box!.x, entry.id).toBeGreaterThanOrEqual(-1)
    expect(box!.y, entry.id).toBeGreaterThanOrEqual(-1)
    expect(box!.x + box!.width, entry.id).toBeLessThanOrEqual(1367)
    expect(box!.y + box!.height, entry.id).toBeLessThanOrEqual(769)
    await dialog.getByRole('button').last().scrollIntoViewIfNeeded()
    if (process.env.CAPTURE_ADMIN_DIALOGS)
      await page.screenshot({ path: `test-results/dialog-${entry.id}.png` })
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  }
})
