import { chromium } from '@playwright/test'
import fs from 'node:fs'
const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto('http://127.0.0.1:5177/admin/login')
  await page.locator('#admin-account').fill('demo_admin')
  await page.locator('#admin-password').fill('CloudWing2026!')
  await page.locator('#admin-captcha').fill('ZK9P')
  await page.getByRole('button', { name: '安全登录管理后台' }).click()
  await page.locator('[data-page="overview"]').waitFor()
  const results = []
  async function inspect(name) {
    await page.waitForTimeout(150)
    const result = await page.evaluate(() => {
      const overflowing = [...document.querySelectorAll('.admin-page-main *')]
        .filter((element) => {
          const box = element.getBoundingClientRect()
          return (
            box.width &&
            box.right > innerWidth + 1 &&
            !element.closest('.el-table,.table-scroll,.el-select-dropdown')
          )
        })
        .slice(0, 18)
        .map((element) => ({
          tag: element.tagName,
          class: element.className,
          text: element.textContent.slice(0, 70),
          parent: element.parentElement.className,
          right: element.getBoundingClientRect().right,
          parentDisplay: getComputedStyle(element.parentElement).display,
          parentColumns: getComputedStyle(element.parentElement).gridTemplateColumns,
        }))
      return { overflowing, width: innerWidth, scrollWidth: document.documentElement.scrollWidth }
    })
    results.push({ name, ...result })
  }
  for (const tab of ['系统状态', '通知设置', '基础信息']) {
    await page.locator('.sidebar').getByRole('button', { name: '系统设置', exact: true }).click()
    if (tab !== '基础信息') await page.getByRole('button', { name: tab, exact: true }).click()
    await inspect(tab)
  }
  await page.locator('.sidebar').getByRole('button', { name: '收货节点管理', exact: true }).click()
  await page.getByRole('button', { name: '配置核验', exact: true }).first().click()
  await inspect('节点检查')
  fs.writeFileSync('test-results/layout-audit.json', JSON.stringify(results, null, 2))
  console.log(JSON.stringify(results, null, 2))
} finally {
  await browser.close()
}
