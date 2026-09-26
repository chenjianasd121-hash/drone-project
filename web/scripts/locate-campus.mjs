import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
import path from 'node:path'

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  ...(process.env.HTTPS_PROXY
    ? { proxy: { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' } }
    : {}),
})
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } })
  await page.goto('http://127.0.0.1:5173/login')
  const results = await page.evaluate(async () => {
    const config = await (await fetch('/_map/config')).json()
    const adapter = await import('/src/modules/delivery/maps/amap.ts')
    const api = await adapter.loadAmap(config.key, config.serviceHost)
    await new Promise((resolve) => api.plugin('AMap.PlaceSearch', resolve))
    const search = new api.PlaceSearch({ city: '河源', citylimit: true, pageSize: 50, extensions: 'all' })
    const rows = []
    for (const keyword of ['河源职业技术学院工商管理学院', '河源职业技术学院-电信实训楼', '河源职院实训楼']) {
      const result = await new Promise((resolve) =>
        search.search(keyword, (status, data) => resolve({ status, data })),
      )
      rows.push({
        keyword,
        status: result.status,
        info: result.data?.info,
        pois: result.data?.poiList?.pois?.map((p) => ({
          id: p.id,
          name: p.name,
          longitude: p.location?.lng,
          latitude: p.location?.lat,
          address: p.address,
          city: p.cityname,
          district: p.adname,
        })),
      })
    }
    return rows
  })
  await fs.mkdir(path.resolve('../tmp/campus-map'), { recursive: true })
  await fs.writeFile(path.resolve('../tmp/campus-map/poi-results.json'), JSON.stringify(results, null, 2))
  console.log(JSON.stringify(results, null, 2))
  await page.evaluate(async () => {
    const container = document.createElement('div')
    container.style.cssText = 'position:fixed;inset:0;z-index:999999;background:white'
    document.body.append(container)
    const map = new window.AMap.Map(container, {
      center: [114.737984, 23.753775],
      zoom: 17,
      isHotspot: true,
      layers: [new window.AMap.TileLayer.Satellite(), new window.AMap.TileLayer.RoadNet()],
    })
    window.campusInspectionMap = map
    window.campusPicked = []
    map.on('hotspotclick', (event) =>
      window.campusPicked.push({
        source: 'amap-hotspot',
        id: event.id,
        name: event.name,
        longitude: event.lnglat?.lng,
        latitude: event.lnglat?.lat,
      }),
    )
    map.on('click', (event) =>
      window.campusPicked.push({
        source: 'amap-map-click',
        longitude: event.lnglat?.lng,
        latitude: event.lnglat?.lat,
      }),
    )
    await new Promise((resolve) => map.on('complete', resolve))
  })
  await page.waitForTimeout(2000)
  await page.screenshot({ path: path.resolve('../tmp/campus-map/campus.png') })
  await page.evaluate(() => {
    const map = window.campusInspectionMap
    map.setZoomAndCenter(19, map.containerToLngLat(new window.AMap.Pixel(520, 650)), true)
  })
  await page.waitForTimeout(2000)
  await page.screenshot({ path: path.resolve('../tmp/campus-map/training-area.png') })
  await page.mouse.click(851, 653)
  await page.waitForTimeout(600)
  const picked = await page.evaluate(() => window.campusPicked)
  await fs.writeFile(path.resolve('../tmp/campus-map/training-picked.json'), JSON.stringify(picked, null, 2))
  console.log('Training building map selection:', JSON.stringify(picked))
} finally {
  await browser.close()
}
