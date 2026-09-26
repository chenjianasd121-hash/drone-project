import fs from 'node:fs/promises'
import path from 'node:path'
import readline from 'node:readline/promises'
import { chromium, expect } from '@playwright/test'

// This check uses real HTTP/MySQL. Only image answers are entered by the test operator.
const origin = process.env.E2E_BASE_URL || 'http://127.0.0.1:5173'
const config = JSON.parse(
  await fs.readFile(new URL('../../server/.local/cloudwing.json', import.meta.url), 'utf8'),
)
const usernames = config.account_usernames || {
  user: 'demo_user',
  operator: 'demo_operator',
  admin: 'demo_admin',
}
const output = path.resolve('qa/live-auth')
await fs.mkdir(output, { recursive: true })
const input = readline.createInterface({ input: process.stdin, output: process.stdout })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await context.newPage()
const errors = []
const checks = []
page.on('pageerror', (error) => errors.push(error.message))
const mark = (name) => {
  checks.push(name)
  console.log('PASS', name)
}
async function submit(name, status = 200) {
  const response = page.waitForResponse(
    (r) => r.url().endsWith('/auth/login') && r.request().method() === 'POST',
  )
  await page.getByRole('button', { name, exact: true }).click()
  expect((await response).status()).toBe(status)
}
async function savedRole(role) {
  const saved = await page.evaluate(() => JSON.parse(sessionStorage.getItem('cloudwing.auth.v1')))
  const response = await context.request.get(origin + '/api/v1/auth/me', {
    headers: { Authorization: 'Bearer ' + saved.access_token },
  })
  expect(response.status()).toBe(200)
  expect((await response.json()).roles).toContain(role)
  expect(Object.keys(saved).sort()).toEqual(['access_token', 'expires_at'])
}
try {
  await page.goto(origin + '/user/orders')
  await expect(page).toHaveURL(/\/login\?redirect=/)
  await page.getByPlaceholder('手机号或账号').fill(usernames.user)
  await page.getByPlaceholder('登录密码', { exact: true }).fill('wrong-password')
  await page.getByPlaceholder('验证码', { exact: true }).fill('1234')
  await submit('登录用户端', 401)
  expect(await page.evaluate(() => sessionStorage.getItem('cloudwing.auth.v1'))).toBeNull()
  await page.getByPlaceholder('登录密码', { exact: true }).fill(config.accounts.user)
  await page.getByPlaceholder('验证码', { exact: true }).fill('0000')
  await submit('登录用户端', 400)
  await page.getByRole('button', { name: '获取验证码', exact: true }).click()
  await expect(page.getByPlaceholder('验证码', { exact: true })).toHaveValue('1234')
  await submit('登录用户端')
  await expect(page).toHaveURL(origin + '/')
  await expect(page.locator('.workspace-person')).toContainText(usernames.user)
  await savedRole('USER')
  await page.reload()
  await expect(page.locator('.workspace-person')).toContainText(usernames.user)
  await page.screenshot({ path: path.join(output, 'user-workspace.png'), fullPage: true })
  mark('USER password + fixed SMS + server identity + refresh')
  await page.locator('.workspace-logout').click()
  await page.getByRole('button', { name: '确认退出登录', exact: true }).click()
  expect(await page.evaluate(() => sessionStorage.getItem('cloudwing.auth.v1'))).toBeNull()
  mark('USER logout clears token')

  for (const [role, username, password, destination] of [
    ['OPERATOR', usernames.operator, config.accounts.operator, '/ops'],
    ['ADMIN', usernames.admin, config.accounts.admin, '/admin/overview'],
  ]) {
    const admin = role === 'ADMIN'
    await page.goto(origin + (admin ? '/admin/login' : '/ops/login'))
    const image = page.getByAltText('图形验证码', { exact: true })
    await expect(image).toBeVisible()
    const before = await image.getAttribute('src')
    await image.click()
    await expect(image).toBeVisible()
    await expect.poll(() => image.getAttribute('src')).not.toBe(before)
    for (const width of [1440, 1366, 390]) {
      await page.setViewportSize({ width, height: 900 })
      await page.screenshot({
        path: path.join(output, role.toLowerCase() + '-' + width + '.png'),
        fullPage: true,
      })
      const bounds = await image.boundingBox()
      expect(bounds.width).toBeGreaterThan(60)
      expect(bounds.x).toBeGreaterThanOrEqual(0)
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width)
    }
    await page.setViewportSize({ width: 1440, height: 900 })
    const screenshot = path.join(output, role.toLowerCase() + '-captcha.png')
    await image.screenshot({ path: screenshot })
    console.log('CAPTCHA_IMAGE', screenshot)
    const code = (await input.question('Enter ' + role + ' image code: ')).trim()
    await page.locator(admin ? '#admin-account' : 'input[name="account"]').fill(username)
    await page.locator(admin ? '#admin-password' : 'input[name="password"]').fill(password)
    await page.locator(admin ? '#admin-captcha' : 'input[name="verification-code"]').fill(code)
    await submit(admin ? '安全登录管理后台' : '登录运营工作台')
    await expect(page).toHaveURL(origin + destination)
    await savedRole(role)
    await page.reload()
    await expect(page).toHaveURL(origin + destination)
    await expect(page.locator(admin ? '.admin-account' : '.workspace-person')).toContainText(username)
    mark(role + ' real image login + refresh + database name')
    await page.goto(origin + (admin ? '/ops/workbench' : '/admin/users'))
    await expect(page).toHaveURL(/\/403$/)
    await page.goto(origin + destination)
    if (admin) {
      await page.getByRole('button', { name: '退出登录', exact: true }).click()
      await page.locator('.el-message-box').getByRole('button', { name: '退出登录', exact: true }).click()
    } else {
      await page.locator('.workspace-logout').click()
      await page.getByRole('button', { name: '确认退出', exact: true }).click()
    }
    expect(await page.evaluate(() => sessionStorage.getItem('cloudwing.auth.v1'))).toBeNull()
    await page.goto(origin + destination)
    await expect(page).toHaveURL(/\/login\?redirect=/)
    mark(role + ' role isolation + logout + protected redirect')
  }
  expect(errors).toEqual([])
  await fs.writeFile(
    path.join(output, 'result.json'),
    JSON.stringify({ passed: true, origin, checks, errors }, null, 2),
  )
  console.log('REAL AUTH BROWSER CHECK PASSED')
} finally {
  input.close()
  await browser.close()
}
