import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const baseline = process.argv.includes('--baseline-admin')
const origin = process.env.MERGED_ORIGIN || 'http://127.0.0.1:5177'
const out = path.resolve('qa/merge-current')
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const results = []
const selectedIds = process.env.MERGE_VISUAL_IDS?.split(',')
async function login(page, role, base) {
  await page.goto(base + (role === 'ADMIN' ? '/admin/login' : role === 'OPERATOR' ? '/ops/login' : '/login'))
  if (role === 'ADMIN') {
    await page.locator('#admin-account').fill('demo_admin')
    await page.locator('#admin-password').fill('CloudWing2026!')
    await page.locator('#admin-captcha').fill('ZK9P')
    await page.getByRole('button', { name: '安全登录管理后台' }).click()
    await page.locator('[data-page="overview"]').waitFor()
  } else {
    await page
      .getByPlaceholder(role === 'OPERATOR' ? '运营账号' : '手机号或账号', { exact: true })
      .fill(role === 'OPERATOR' ? 'operator' : '13800000001')
    await page.getByPlaceholder('登录密码', { exact: true }).fill('demo123')
    await page
      .getByPlaceholder(role === 'OPERATOR' ? '图形验证码' : '验证码', { exact: true })
      .fill(role === 'OPERATOR' ? '7P3K' : '2468')
    await page
      .locator(role === 'OPERATOR' ? '[data-fidelity="ops-workbench"]' : '[data-fidelity="user-orders"]')
      .waitFor({ state: 'hidden' })
    await page.getByRole('button', { name: role === 'OPERATOR' ? '登录运营工作台' : '登录用户端' }).click()
    await page
      .locator(role === 'OPERATOR' ? '[data-fidelity="ops-workbench"]' : '[data-fidelity="user-orders"]')
      .waitFor()
  }
}
async function navigate(page, url) {
  await page.evaluate((destination) => {
    history.pushState({}, '', destination)
    dispatchEvent(new PopStateEvent('popstate'))
  }, url)
  await page.waitForFunction(
    (destination) =>
      document.querySelector('#app')?.__vue_app__?.config.globalProperties.$router.currentRoute.value
        .fullPath === destination,
    url,
  )
  await page.waitForTimeout(350)
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready)
  if (await page.locator('.el-message').count())
    await page.locator('.el-message').first().waitFor({ state: 'detached' })
  await page.waitForTimeout(400)
}
async function compare(page, old, current) {
  return page.evaluate(
    async ({ old, current }) => {
      const load = (src) =>
        new Promise((resolve) => {
          const image = new Image()
          image.onload = () => resolve(image)
          image.src = src
        })
      const a = await load(old),
        b = await load(current)
      const canvas = document.createElement('canvas')
      canvas.width = a.width
      canvas.height = a.height
      const context = canvas.getContext('2d')
      context.drawImage(a, 0, 0)
      const aa = context.getImageData(0, 0, a.width, a.height).data
      context.clearRect(0, 0, a.width, a.height)
      context.drawImage(b, 0, 0)
      const bb = context.getImageData(0, 0, a.width, a.height).data
      let changed = 0
      for (let i = 0; i < aa.length; i += 4)
        if (
          Math.max(
            Math.abs(aa[i] - bb[i]),
            Math.abs(aa[i + 1] - bb[i + 1]),
            Math.abs(aa[i + 2] - bb[i + 2]),
          ) > 25
        )
          changed++
      return { changed, ratio: changed / (a.width * a.height) }
    },
    {
      old: 'data:image/png;base64,' + old.toString('base64'),
      current: 'data:image/png;base64,' + current.toString('base64'),
    },
  )
}
try {
  for (const width of [1440, 1920]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, locale: 'zh-CN' })
    await login(page, 'ADMIN', origin)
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
    for (const id of pages) {
      if (selectedIds && !selectedIds.includes(id)) continue
      await navigate(page, `/admin/${id}`)
      await page.locator(`[data-page="${id}"]`).waitFor()
      const file = path.join(out, `admin-${width}-${id}.png`)
      if (baseline) await page.screenshot({ path: file })
      else {
        const diff = await compare(page, fs.readFileSync(file), await page.screenshot())
        results.push({ role: 'ADMIN', width, id, ...diff })
      }
    }
    await page.close()
  }
  if (!baseline) {
    const inventory = JSON.parse(fs.readFileSync('docs/delivery-fidelity-pages.json', 'utf8'))
    const entries = Array.isArray(inventory) ? inventory : Object.values(inventory).flat()
    for (const width of [1440, 1920]) {
      const bases = ['http://127.0.0.1:4183', origin]
      const pages = []
      const roles = [null, null]
      for (const base of bases) {
        const page = await browser.newPage({ viewport: { width, height: 1000 }, locale: 'zh-CN' })
        await page.goto(base, { waitUntil: 'networkidle' })
        pages.push(page)
      }
      for (const entry of entries) {
        if (selectedIds && !selectedIds.includes(entry.id)) continue
        if (['user-login', 'ops-login'].includes(entry.id)) continue
        const pair = []
        for (const [index, base] of bases.entries()) {
          const page = pages[index]
          if (entry.role !== 'PUBLIC' && roles[index] !== entry.role) {
            await login(page, entry.role, base)
            roles[index] = entry.role
          } else if (entry.role === 'PUBLIC' && roles[index]) {
            await page.goto(base, { waitUntil: 'networkidle' })
            roles[index] = null
          }
          await navigate(page, entry.path)
          if (entry.implementation?.includes('/fidelity/'))
            await page.locator(`[data-fidelity="${entry.id}"]`).waitFor()
          else if (entry.id === 'home') await page.locator('.home-page').waitFor()
          else if (entry.id === 'user-send') await page.locator('.send-parcel-page').waitFor()
          else if (entry.id === 'register') await page.locator('.register-page').waitFor()
          const image = await page.screenshot()
          pair.push(image)
          if (pair.length === 2)
            results.push({
              role: entry.role,
              width,
              id: entry.id,
              ...(await compare(page, pair[0], pair[1])),
            })
        }
      }
      for (const page of pages) await page.close()
    }
    const resultFile = path.join(out, 'visual-results.json')
    const previous =
      selectedIds && fs.existsSync(resultFile) ? JSON.parse(fs.readFileSync(resultFile, 'utf8')) : []
    const merged = new Map(previous.map((entry) => [`${entry.role}:${entry.width}:${entry.id}`, entry]))
    for (const entry of results) merged.set(`${entry.role}:${entry.width}:${entry.id}`, entry)
    fs.writeFileSync(resultFile, JSON.stringify([...merged.values()], null, 2))
    console.log(JSON.stringify(results))
  } else console.log('Captured 38 admin reference screenshots')
} finally {
  await browser.close()
}
