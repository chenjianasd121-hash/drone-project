import { expect, test, type Page } from '../fixtures'

async function login(page: Page, operator: boolean) {
  await page.goto(operator ? '/ops/login' : '/login')
  await page.getByPlaceholder('手机号或账号', { exact: true }).fill(operator ? 'operator' : '13800000001')
  await page.getByPlaceholder('登录密码', { exact: true }).fill('demo123')
  await page
    .getByPlaceholder(operator ? '图形验证码' : '验证码', { exact: true })
    .fill(operator ? '7P3K' : '1234')
  await page.getByRole('button', { name: operator ? '登录运营工作台' : '登录用户端' }).click()
  await expect(page).toHaveURL(operator ? /\/ops$/ : /\/$/)
  await page
    .locator('.workspace-nav')
    .getByRole('button', { name: operator ? '运营工作台' : '配送追踪', exact: true })
    .click()
  await expect(page).toHaveURL(operator ? /\/ops\/workbench/ : /\/user\/orders/)
  await page.locator('.workspace-indicator').waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForLoadState('networkidle')
}

async function aligned(page: Page) {
  await expect
    .poll(() =>
      page.locator('.workspace-nav').evaluate((nav) => {
        const indicator = nav.querySelector<HTMLElement>('.workspace-indicator')!
        const selected = nav.querySelector('[aria-current="page"]')!
        const line = indicator.getBoundingClientRect()
        const target = selected.getBoundingClientRect()
        return (
          getComputedStyle(indicator).opacity === '1' &&
          Math.abs(line.left - target.left) < 0.5 &&
          Math.abs(line.width - target.width) < 0.5
        )
      }),
    )
    .toBe(true)
}

async function inspectMotion(page: Page, captureName?: string) {
  const motion = await page.locator('.workspace-indicator').evaluate((el) => {
    const animation = el.getAnimations()[0]
    if (!animation) return null
    const effect = animation.effect as KeyframeEffect
    const frames = effect.getKeyframes()
    const duration = Number(effect.getTiming().duration)
    animation.pause()
    animation.currentTime = duration / 2
    const midpoint = el.getBoundingClientRect().left
    animation.currentTime = 0
    const start = el.getBoundingClientRect().left
    animation.currentTime = duration
    const end = el.getBoundingClientRect().left
    animation.currentTime = duration / 2
    return { start, midpoint, end, duration, frames: frames.length }
  })
  if (motion && captureName && process.env.CAPTURE_NAVIGATION_MOTION) {
    for (const progress of [0, 0.5]) {
      await page.locator('.workspace-indicator').evaluate((el, currentTime) => {
        el.getAnimations()[0]!.currentTime = currentTime
      }, motion.duration * progress)
      await page
        .locator('.workspace-header')
        .screenshot({ path: `qa/navigation-motion/${captureName}-${progress}.png` })
    }
  }
  await page
    .locator('.workspace-indicator')
    .evaluate((el) => el.getAnimations().forEach((animation) => animation.finish()))
  if (motion && captureName && process.env.CAPTURE_NAVIGATION_MOTION) {
    await page.locator('.workspace-header').screenshot({ path: `qa/navigation-motion/${captureName}-1.png` })
  }
  return motion
}

for (const operator of [false, true]) {
  const role = operator ? '运营' : '用户'
  test(`${role}导航选中条跨页面滑动、前进后退及快速切换`, async ({ page }) => {
    await login(page, operator)
    await aligned(page)
    await expect(page.locator('.workspace-indicator')).toHaveCount(1)
    expect(await page.locator('.workspace-indicator').evaluate((el) => el.getAnimations().length)).toBe(0)
    const target = operator ? '订单调度' : '我要寄件'
    await page.locator('.workspace-nav').getByRole('button', { name: target, exact: true }).click()
    await page.locator(operator ? '[data-fidelity="ops-orders"]' : '.send-parcel-page').waitFor()
    const motion = await inspectMotion(page, operator ? 'operator-desktop' : 'user-desktop')
    expect(motion).not.toBeNull()
    expect(motion!.duration).toBe(340)
    expect(motion!.frames).toBe(2)
    expect(Math.abs(motion!.end - motion!.start)).toBeGreaterThan(30)
    expect(motion!.midpoint).toBeGreaterThan(Math.min(motion!.start, motion!.end))
    expect(motion!.midpoint).toBeLessThan(Math.max(motion!.start, motion!.end))
    await aligned(page)

    await page.goBack()
    await page
      .locator(operator ? '[data-fidelity="ops-workbench"]' : '[data-fidelity="user-orders"]')
      .waitFor()
    expect(await inspectMotion(page)).not.toBeNull()
    await aligned(page)
    await page.goForward()
    await page.locator(operator ? '[data-fidelity="ops-orders"]' : '.send-parcel-page').waitFor()
    await aligned(page)

    const next = operator ? '任务监控' : '服务站点'
    await page.locator('.workspace-nav').getByRole('button', { name: next, exact: true }).click()
    await page
      .locator(operator ? '[data-fidelity="ops-mission"]' : '[data-fidelity="user-stations"]')
      .waitFor()
    await page.locator('.workspace-nav').getByRole('button', { name: target, exact: true }).click()
    await page.locator(operator ? '[data-fidelity="ops-orders"]' : '.send-parcel-page').waitFor()
    await aligned(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await aligned(page)
    await page.locator('.workspace-nav').getByRole('button', { name: next, exact: true }).click()
    await page
      .locator(operator ? '[data-fidelity="ops-mission"]' : '[data-fidelity="user-stations"]')
      .waitFor()
    const narrowMotion = await inspectMotion(page, operator ? 'operator-narrow' : 'user-narrow')
    expect(narrowMotion).not.toBeNull()
    await aligned(page)
  })

  test(`${role}导航遵守减少动态效果且无选中项不显示条`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await login(page, operator)
    await page
      .locator('.workspace-nav')
      .getByRole('button', { name: operator ? '订单调度' : '我要寄件', exact: true })
      .click()
    await page.locator(operator ? '[data-fidelity="ops-orders"]' : '.send-parcel-page').waitFor()
    await aligned(page)
    expect(await page.locator('.workspace-indicator').evaluate((el) => el.getAnimations().length)).toBe(0)
    if (!operator) {
      await page.locator('.workspace-person').click()
      await page.locator('[data-fidelity="user-profile"]').waitFor()
      await expect(page.locator('.workspace-indicator')).toHaveCSS('opacity', '0')
      await page.locator('.workspace-nav').getByRole('button', { name: '配送追踪', exact: true }).click()
      await page.locator('[data-fidelity="user-orders"]').waitFor()
      await aligned(page)
    }
  })
}
