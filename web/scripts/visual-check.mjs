import { chromium } from '@playwright/test'
import fs from 'node:fs'
const browser = await chromium.launch({ channel: 'msedge', headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
await page.goto('http://127.0.0.1:5177/admin/login')
await page.waitForLoadState('networkidle')
await page.screenshot({ path: 'test-results/login.png', fullPage: true })
await page.locator('#admin-account input, input#admin-account').fill('demo_admin')
await page.locator('#admin-password input, input#admin-password').fill('CloudWing2026!')
await page.locator('#admin-captcha input, input#admin-captcha').fill('ZK9P')
await page.getByRole('button', { name: '安全登录管理后台' }).click()
await page.waitForURL('**/admin/overview')
await page.locator('[data-page="overview"]').waitFor()
await page.waitForLoadState('networkidle')
await page.screenshot({ path: 'test-results/overview.png', fullPage: true })
const routeIds = [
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
const results = []
const menu = {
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
const tabs = {
  'settings-basic': '基础信息',
  'settings-delivery': '配送业务规则',
  'settings-notifications': '通知设置',
  'settings-security': '账号安全',
  'settings-data': '日志与数据',
  'settings-status': '系统状态',
}
for (const id of routeIds) {
  await page
    .locator('.sidebar')
    .getByRole('button', { name: menu[id] || '系统设置', exact: true })
    .click()
  if (id === 'applications') await page.getByRole('button', { name: /注册申请/ }).click()
  if (id === 'agent-health') await page.getByRole('button', { name: '服务状态', exact: true }).first().click()
  if (id === 'node-inspection')
    await page.getByRole('button', { name: '配置核验', exact: true }).first().click()
  if (tabs[id] && id !== 'settings-basic')
    await page.getByRole('button', { name: tabs[id], exact: true }).click()
  await page.locator(`[data-page="${id}"]`).waitFor()
  await page.waitForLoadState('networkidle')
  const result = await page.evaluate(() => ({
    width: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    height: document.documentElement.scrollHeight,
    brokenImages: [...document.images]
      .filter((img) => !img.complete || !img.naturalWidth)
      .map((img) => img.src),
    heading: document.querySelector('h1')?.textContent,
  }))
  await page.screenshot({ path: `test-results/${id}.png`, fullPage: true })
  results.push({ id, ...result })
}
fs.writeFileSync('test-results/visual-scan.json', JSON.stringify({ errors, results }, null, 2))
console.log(JSON.stringify({ errors, results }, null, 2))
await browser.close()
