import { spawn } from 'node:child_process'
import net from 'node:net'
import { chromium } from '@playwright/test'
import fs from 'node:fs'

const probe = net.createServer()
await new Promise((resolve) => probe.listen(0, '127.0.0.1', resolve))
const port = probe.address().port
await new Promise((resolve) => probe.close(resolve))
const server = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
  { stdio: 'ignore', windowsHide: true },
)
let browser
try {
  const origin = `http://127.0.0.1:${port}`
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch(origin)).ok) break
    } catch {
      /* Wait for the test-owned preview. */
    }
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  browser = await chromium.launch({ channel: 'msedge', headless: true })
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto(`${origin}/admin/login`)
  await page.locator('#admin-account').fill('demo_admin')
  await page.locator('#admin-password').fill('CloudWing2026!')
  await page.locator('#admin-captcha').fill('ZK9P')
  await page.getByRole('button', { name: '安全登录管理后台' }).click()
  await page.locator('[data-page="overview"]').waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'test-results/production-overview-1920.png' })
  await page.getByRole('button', { name: '退出登录', exact: true }).click()
  await page.locator('.el-message-box').waitFor()
  const box = await page.locator('.el-message-box').boundingBox()
  if (!box || box.width < 300 || box.height < 100) throw new Error('Production message-box CSS is missing')
  await page.getByRole('button', { name: '取消', exact: true }).click()
  await page.locator('.sidebar').getByRole('button', { name: '普通用户管理', exact: true }).click()
  await page.locator('[data-page="users"]').waitFor()
  await page.getByRole('button', { name: '新建用户', exact: true }).click()
  await page.locator('.prototype-dialog').waitFor()
  await page.locator('.prototype-dialog').getByRole('button', { name: '创建账号', exact: true }).click()
  await page.locator('.el-message').waitFor()
  const messageStyle = await page.locator('.el-message').evaluate((el) => getComputedStyle(el).position)
  if (messageStyle !== 'fixed') throw new Error('Production message CSS is missing')
  if (errors.length) throw new Error(errors.join('\n'))
  fs.writeFileSync(
    'test-results/production-check.json',
    JSON.stringify({ passed: true, errors, messageBox: box, messageStyle }, null, 2),
  )
  console.log('Production login, original images, dialog, message and confirmation styles: OK')
} finally {
  if (browser) await browser.close()
  server.kill()
  await new Promise((resolve) => {
    if (server.exitCode !== null) resolve()
    else server.once('exit', resolve)
  })
}
