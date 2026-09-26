import fs from 'node:fs/promises'
import path from 'node:path'
import { chromium, expect } from '@playwright/test'

const origin = process.env.E2E_BASE_URL || 'http://127.0.0.1:5173'
const api = process.env.REGISTRATION_TEST_API
if (!api || !/^http:\/\/127\.0\.0\.1:\d+$/.test(api))
  throw new Error('Run through server/scripts/registration_check.py')
const output = path.resolve('qa/registration-live')
await fs.mkdir(output, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const results = []
try {
  for (const operator of [false, true]) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    // Forward to the isolated real Java/MySQL backend; do not fabricate API responses.
    await page.route('**/api/v1/**', async (route) => {
      const url = new URL(route.request().url())
      const response = await route.fetch({ url: api + url.pathname + url.search })
      await route.fulfill({ response })
    })
    const optionsResponse = page.waitForResponse((r) => r.url().endsWith('/auth/registration-options'))
    await page.goto(origin + '/register' + (operator ? '?role=operator' : ''))
    const options = await (await optionsResponse).json()
    expect(options.registration_enabled).toBe(true)
    const role = operator ? 'operator' : 'user'
    const phone = '13' + String(Date.now() % 1000000000).padStart(9, '0')
    const name = operator ? '真实注册联调运营' : '真实注册联调用户'
    await page.locator('#' + role + '-phone').fill(phone)
    await page.locator('#' + role + '-code').fill('1234')
    await page.locator('#' + role + '-password').fill('Register123')
    await page.locator('#' + role + '-confirm').fill('Register123')
    await page.locator('#' + role + '-name').fill(name)
    const select = page.locator(operator ? '#operator-station' : '#user-node')
    await select.click()
    const label = operator ? options.locations.stations[0].station_name : options.locations.nodes[0].node_name
    const option = page.getByRole('option', { name: label, exact: true }).first()
    await option.hover()
    await page.screenshot({
      animations: 'disabled',
      path: path.join(output, role + '-select.png'),
      fullPage: true,
    })
    await option.click()
    if (operator) await page.locator('#operator-authorization').fill('1234')
    const submit = page.getByRole('button', {
      name: operator ? '注册并进入运营端' : '注册并进入用户端',
      exact: true,
    })
    await expect(submit).toBeDisabled()
    await expect(submit).toHaveCSS('cursor', 'pointer')
    for (const title of ['用户服务协议', '隐私说明']) {
      await page.getByRole('button', { name: '《' + title + '》', exact: true }).click()
      const dialog = page.getByRole('dialog', { name: title, exact: true })
      await expect(dialog).toBeVisible()
      await expect(dialog.locator('h3')).toHaveCount(6)
      await page.screenshot({
        animations: 'disabled',
        path: path.join(output, role + '-' + (title === '用户服务协议' ? 'terms' : 'privacy') + '.png'),
      })
      await dialog.getByRole('button', { name: '关闭', exact: true }).last().click()
    }
    await expect(page.locator('#agreement')).not.toBeChecked()
    await page.locator('#agreement').check()
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 })
      await page.screenshot({
        animations: 'disabled',
        path: path.join(output, role + '-form-' + width + '.png'),
        fullPage: true,
      })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)
      expect(overflow).toBe(false)
    }
    await page.setViewportSize({ width: 1440, height: 900 })
    const registration = page.waitForResponse(
      (r) => r.url().endsWith('/auth/register') && r.request().method() === 'POST',
    )
    await submit.click()
    const response = await registration
    expect(response.status()).toBe(201)
    const created = await response.json()
    expect(created.roles).toEqual([operator ? 'OPERATOR' : 'USER'])
    await expect(page).toHaveURL(origin + (operator ? '/ops' : '/'))
    await expect(page.locator('.workspace-person')).toContainText(name)
    await page.reload()
    await expect(page.locator('.workspace-person')).toContainText(name)
    expect(errors).toEqual([])
    results.push({ role: created.roles[0], user_id: created.user_id, passed: true })
    console.log('PASS real registration, consent, profile, JWT session and reload:', created.roles[0])
    await context.close()
  }
  await fs.writeFile(path.join(output, 'result.json'), JSON.stringify({ passed: true, results }, null, 2))
} finally {
  await browser.close()
}
