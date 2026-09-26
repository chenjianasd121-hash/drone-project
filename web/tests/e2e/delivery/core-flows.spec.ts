import { expect, test } from '../fixtures'

test('公开首页与登录提示弹窗', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /让包裹/ })).toBeVisible()
  await page.getByRole('button', { name: '立即寄件' }).click()
  await expect(page.getByRole('heading', { name: '登录后即可寄件' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('heading', { name: '登录后即可寄件' })).toBeHidden()
  await page.getByRole('textbox', { name: '订单号或运单号' }).fill('CW20260908001')
  await page.getByRole('button', { name: '查订单' }).click()
  await expect(page.getByRole('heading', { name: '登录后查看我的配送订单' })).toBeVisible()
})

test('普通用户登录后查看接口订单详情', async ({ page }) => {
  await page.goto('/login')
  await page.getByPlaceholder('手机号或账号').fill('13800000001')
  await page.getByPlaceholder('登录密码').fill('demo123')
  await expect(page.getByPlaceholder('登录密码')).toHaveAttribute('type', 'password')
  await page.getByRole('button', { name: '显示密码' }).click()
  await expect(page.getByPlaceholder('登录密码')).toHaveAttribute('type', 'text')
  await page.getByRole('button', { name: '获取验证码' }).click()
  await expect(page.getByPlaceholder('验证码')).toHaveValue('1234')
  await page.getByRole('button', { name: '登录用户端' }).click()
  await expect(page).toHaveURL(/\/$/)
  await page.locator('.workspace-nav').getByRole('button', { name: '配送追踪', exact: true }).click()
  await expect(page).toHaveURL(/\/user\/orders/)
  await page.getByRole('button', { name: '查看配送详情' }).first().click()
  await expect(page.locator('[data-fidelity="user-detail"]')).toBeVisible()
  await expect(page.getByText('测试收件人', { exact: true })).toBeVisible()
})

test('运营登录、工作台和调度确认', async ({ page }) => {
  await page.goto('/ops/login')
  await page.getByPlaceholder('手机号或账号', { exact: true }).fill('operator')
  await page.getByPlaceholder('登录密码').fill('demo123')
  await page.getByPlaceholder('图形验证码', { exact: true }).fill('7P3K')
  await page.getByRole('button', { name: '登录运营工作台' }).click()
  await expect(page).toHaveURL(/\/ops$/)
  await page.locator('.workspace-nav').getByRole('button', { name: '运营工作台', exact: true }).click()
  await expect(page).toHaveURL(/\/ops\/workbench/)
  await expect(page.getByRole('heading', { name: '运营工作台' })).toBeVisible()
  await page.getByRole('button', { name: '立即调度' }).first().click()
  await page.getByRole('button', { name: '确认订单', exact: true }).click()
  const confirm = page.getByRole('dialog', { name: '确认订单', exact: true })
  await expect(confirm).toBeVisible()
  const dialogBox = await confirm.boundingBox()
  expect(dialogBox).not.toBeNull()
  expect(dialogBox!.y).toBeGreaterThanOrEqual(0)
  expect(dialogBox!.height).toBeLessThan(850)
  await page.screenshot({ path: 'qa/ops-original-restored/order-confirmation-1440.png' })
  await confirm.getByRole('textbox', { name: '操作原因' }).fill('测试核对')
  await confirm.getByRole('checkbox').check()
  await confirm.getByRole('button', { name: '确认通过' }).click()
  await expect(page.getByTestId('order-status')).toHaveText('待分配')
  await expect(page.locator('dialog')).toBeHidden()
  await page.getByRole('radio', { name: '选择 SIM-DRONE-1' }).check()
  await page.getByRole('button', { name: '创建 Mission 并进入确认' }).click()
  const assign = page.getByRole('dialog', { name: '确认创建 Mission' })
  await assign.getByRole('checkbox').check()
  await assign.getByRole('button', { name: '确认创建 Mission', exact: true }).click()
  await expect(page).toHaveURL(/\/ops\/missions\/mission-/)
  await expect(page.getByRole('button', { name: '开始模拟配送' })).toBeEnabled()
  const pageBeforeLogout = page.url()
  await page.getByRole('button', { name: '退出登录', exact: true }).click()
  const logoutDialog = page.getByRole('dialog', { name: '确认退出登录?' })
  await expect(logoutDialog).toBeVisible()
  await expect(logoutDialog).toContainText('订单调度')
  expect(page.url()).toBe(pageBeforeLogout)
  await logoutDialog.getByRole('button', { name: '确认退出登录' }).click()
  await expect(page).toHaveURL(/\/ops\/login/)
})

test('用户身份不能进入运营工作区', async ({ page }) => {
  await page.goto('/login')
  await page.getByPlaceholder('手机号或账号').fill('13800000001')
  await page.getByPlaceholder('登录密码').fill('demo123')
  await page.getByPlaceholder('验证码').fill('1234')
  await page.getByRole('button', { name: '登录用户端' }).click()
  await expect(page).toHaveURL(/\/$/)
  await page.locator('.workspace-nav').getByRole('button', { name: '配送追踪', exact: true }).click()
  await expect(page).toHaveURL(/\/user\/orders/)
  await page.evaluate(() => {
    window.history.pushState({}, '', '/ops/workbench')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
  await expect(page).toHaveURL(/\/403/)
  await expect(page.getByRole('heading', { name: '权限不足' })).toBeVisible()
})

test('寄件成功后运营工作台读取同一份 HTTP 测试订单', async ({ page }) => {
  await page.goto('/login')
  await page.getByPlaceholder('手机号或账号').fill('13800000001')
  await page.getByPlaceholder('登录密码').fill('demo123')
  await page.getByPlaceholder('验证码').fill('1234')
  await page.getByRole('button', { name: '登录用户端' }).click()
  await expect(page).toHaveURL(/\/$/)
  await page.locator('header').getByRole('button', { name: '我要寄件', exact: true }).click()
  await page.getByPlaceholder('请输入收件人姓名').fill('端到端测试用户')
  await page.getByPlaceholder('请输入联系电话').fill('13800138000')
  await page.getByPlaceholder('请输入包裹名称').fill('测试资料')
  await page.getByPlaceholder('请输入重量').fill('1')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: '提交订单' }).click()
  await expect(page.getByRole('heading', { name: '订单提交成功' })).toBeVisible()
  const orderId = new URL(page.url()).pathname.split('/')[3]
  const pageBeforeLogout = page.url()
  await page.getByRole('button', { name: '退出登录' }).click()
  await expect(page.getByRole('dialog', { name: '确认退出登录?' })).toBeVisible()
  expect(page.url()).toBe(pageBeforeLogout)
  await page.getByRole('button', { name: '确认退出登录' }).click()
  await page.getByRole('link', { name: '调度运营' }).click()
  await page.getByPlaceholder('手机号或账号', { exact: true }).fill('operator')
  await page.getByPlaceholder('登录密码', { exact: true }).fill('demo123')
  await page.getByPlaceholder('图形验证码', { exact: true }).fill('7P3K')
  await page.getByRole('button', { name: '登录运营工作台' }).click()
  await expect(page).toHaveURL(/\/ops$/)
  await page.locator('.workspace-nav').getByRole('button', { name: '运营工作台', exact: true }).click()
  await expect(page.getByText('CW-' + orderId, { exact: true })).toBeVisible()
})

test('注册身份切换保留表单并遵守注册开放配置', async ({ page }) => {
  await page.goto('/register')
  await expect(page).toHaveURL(/\/register/)
  await expect(page.getByRole('button', { name: '注册并进入用户端' })).toBeDisabled()
  await page.locator('#choose-operator').click()
  await expect(page).toHaveURL(/\/register\?role=operator/)
  await expect(page.getByRole('button', { name: '注册并进入运营端' })).toBeVisible()
  await page.locator('#choose-user').click()
  await expect(page).toHaveURL(/\/register$/)
  const userRegistration = page.locator('#user-form')
  await userRegistration.getByPlaceholder('请输入11位手机号码').fill('13800138000')
  await userRegistration.getByRole('button', { name: '获取验证码' }).click()
  await expect(userRegistration.getByPlaceholder('请输入短信验证码')).toHaveValue('1234')
  await userRegistration.getByPlaceholder('请设置8-18位密码，含字母+数字').fill('demo1234')
  await userRegistration.getByRole('button', { name: '显示设置密码' }).click()
  await expect(userRegistration.getByPlaceholder('请设置8-18位密码，含字母+数字')).toHaveAttribute(
    'type',
    'text',
  )
  await userRegistration.getByPlaceholder('请再次输入密码').fill('demo1234')
  await userRegistration.getByPlaceholder('请输入您的姓名或常用称呼').fill('注册流程测试用户')
  await page.getByRole('checkbox').check()
  await userRegistration.dispatchEvent('submit')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('.workspace-person')).toContainText('注册流程测试用户')
})

test('普通用户完成身份验证、设置新密码并返回登录页', async ({ page }) => {
  await page.goto('/forgot-password/verify')
  await expect(page.getByRole('heading', { name: '找回密码' })).toBeVisible()
  const identityCard = await page.locator('.identity-card').boundingBox()
  expect(identityCard?.width).toBeGreaterThan(510)
  await expect(page.locator('.identity-card .card-heading h2')).toHaveCSS('font-size', '27px')
  const sendCode = page.getByRole('button', { name: '获取验证码' })
  const nextStep = page.getByRole('button', { name: '下一步' })
  await expect(sendCode).toBeDisabled()
  await expect(nextStep).toBeDisabled()
  await page.getByPlaceholder('请输入注册时绑定的手机号').fill('13800138000')
  await page.getByPlaceholder('请输入图形验证码').fill('7K9P')
  await expect(sendCode).toBeEnabled()
  await sendCode.click()
  await expect(page.getByPlaceholder('请输入4位短信验证码')).toHaveValue('1234')
  await expect(nextStep).toBeEnabled()
  await nextStep.click()
  await expect(page).toHaveURL(/\/forgot-password$/)
  await expect(page.getByRole('heading', { name: '设置新密码' })).toBeVisible()
  const passwordCard = await page.locator('.password-card').boundingBox()
  expect(passwordCard?.width).toBeGreaterThan(540)
  const newPassword = page.getByPlaceholder('请输入新的登录密码')
  const confirmPassword = page.getByPlaceholder('请再次输入新的登录密码')
  const submit = page.getByRole('button', { name: '确认重置密码' })
  await expect(submit).toBeDisabled()
  await newPassword.fill('demo1234')
  await page.getByRole('button', { name: '显示新密码' }).click()
  await expect(newPassword).toHaveAttribute('type', 'text')
  await confirmPassword.fill('demo1234')
  await expect(submit).toBeEnabled()
  await submit.click()
  await expect(page).toHaveURL(/\/password-reset-success/)
  await expect(page.getByRole('heading', { name: '密码重置成功' })).toBeVisible()
  await page.getByRole('button', { name: '返回登录' }).click()
  await expect(page).toHaveURL(/\/login/)
})

test('不能绕过身份验证直接进入设置新密码', async ({ page }) => {
  await page.goto('/forgot-password')
  await expect(page).toHaveURL(/\/forgot-password\/verify$/)
  await expect(page.getByRole('heading', { name: '找回密码' })).toBeVisible()
})

test('个人中心各栏目保持统一导航和内容尺寸', async ({ page }) => {
  await page.setViewportSize({ width: 2048, height: 1104 })
  await page.goto('/login')
  await page.getByPlaceholder('手机号或账号').fill('13800000001')
  await page.getByPlaceholder('登录密码').fill('demo123')
  await page.getByPlaceholder('验证码').fill('1234')
  await page.getByRole('button', { name: '登录用户端' }).click()
  await expect(page).toHaveURL(/\/$/)

  const readShell = () =>
    page.evaluate(() => {
      const required = (selector: string) => {
        const element = document.querySelector<HTMLElement>(selector)
        if (!element) throw new Error(`Missing account-shell element: ${selector}`)
        return element
      }
      const box = (selector: string) => {
        const element = required(selector)
        const rect = element.getBoundingClientRect()
        return { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
      }
      const horizontalBox = (selector: string) => {
        const rect = box(selector)
        return { x: rect.x, y: rect.y, width: rect.width }
      }
      const size = (selector: string) => {
        const rect = box(selector)
        return { width: rect.width, height: rect.height }
      }
      const style = (selector: string) => {
        const value = getComputedStyle(required(selector))
        return {
          color: value.color,
          background: value.backgroundImage,
          fontSize: value.fontSize,
          gap: value.gap,
          lineHeight: value.lineHeight,
          padding: value.padding,
        }
      }
      const layout = getComputedStyle(required('.account-layout'))
      const sidebar = box('.user-account-sidebar')
      const relativeBox = (selector: string) => {
        const value = box(selector)
        return {
          x: value.x - sidebar.x,
          y: value.y - sidebar.y,
          width: value.width,
          height: value.height,
        }
      }

      return {
        headerHeight: box('.workspace-header').height,
        layout: horizontalBox('.account-layout'),
        layoutStyle: {
          columns: layout.gridTemplateColumns,
          gap: layout.gap,
          padding: layout.padding,
        },
        sidebar: { x: sidebar.x, y: sidebar.y, width: sidebar.width },
        avatar: relativeBox('.user-account-avatar'),
        name: { box: relativeBox('.user-account-summary h2'), style: style('.user-account-summary h2') },
        phone: style('.user-account-phone'),
        role: style('.user-account-role'),
        nav: relativeBox('.user-account-nav'),
        navItems: Array.from(document.querySelectorAll<HTMLElement>('.user-account-nav-item')).map(
          (element) => {
            const rect = element.getBoundingClientRect()
            return {
              x: rect.x - sidebar.x,
              y: rect.y - sidebar.y,
              width: rect.width,
              height: rect.height,
            }
          },
        ),
        dividers: Array.from(document.querySelectorAll<HTMLElement>('.user-account-divider')).map(
          (element) => {
            const rect = element.getBoundingClientRect()
            return {
              x: rect.x - sidebar.x,
              y: rect.y - sidebar.y,
              width: rect.width,
              height: rect.height,
            }
          },
        ),
        inactiveLink: style('.user-account-link:not(.active)'),
        activeLink: style('.user-account-link.active'),
        inactiveIcon: size('.user-account-link:not(.active) img'),
        activeIcon: size('.user-account-link.active img'),
        content: horizontalBox('.account-content, .messages-page'),
      }
    })

  await page.goto('/user/profile')
  await page.locator('.account-layout').waitFor()
  const profileShell = await readShell()
  await page.goto('/user/profile?section=notifications')
  await page.locator('.account-layout').waitFor()
  const notificationShell = await readShell()

  expect(profileShell.dividers).toHaveLength(3)
  expect(profileShell.dividers.map((divider) => divider.y)).toEqual(
    profileShell.navItems.slice(1).map((item) => item.y),
  )
  expect(notificationShell).toEqual(profileShell)
})
