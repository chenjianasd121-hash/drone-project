import { chromium } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
import { pages } from './pages.mjs'
const browser = await chromium.launch({ channel: 'msedge', headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const results = []
for (const [id, relative] of pages) {
  await page.goto(pathToFileURL(path.resolve('../ui/成品/成品/管理员', relative)).href)
  await page.evaluate(() => document.fonts.ready)
  const result = await page.evaluate(() => {
    const html = getComputedStyle(document.documentElement)
    const body = getComputedStyle(document.body)
    return {
      u: html.getPropertyValue('--u'),
      m: html.getPropertyValue('--m'),
      d: html.getPropertyValue('--d'),
      fontSize: html.fontSize,
      bodyFontSize: body.fontSize,
      sidebar: document.querySelector('.sidebar')?.getBoundingClientRect().width,
      background: body.backgroundColor,
      scrollWidth: document.documentElement.scrollWidth,
    }
  })
  await page.screenshot({ path: `test-results/reference-${id}.png`, fullPage: true })
  results.push({ id, ...result })
}
fs.writeFileSync('test-results/reference-metrics.json', JSON.stringify(results, null, 2))
console.log(JSON.stringify(results, null, 2))
await browser.close()
