import type {} from '@amap/amap-jsapi-types'
import { load } from '@amap/amap-jsapi-loader'
import type { ComputerPosition } from '../composables/useComputerLocation'

export type AmapMap = AMap.Map
export type AmapCircleMarker = AMap.CircleMarker
export type AmapCircle = AMap.Circle
export type AmapApi = typeof AMap

declare global {
  interface Window {
    _AMapSecurityConfig?: { serviceHost: string }
  }
}
let sdk: Promise<typeof AMap> | undefined

export function loadAmap(key: string, serviceHost: string): Promise<typeof AMap> {
  if (!sdk) {
    const proxy = new URL(serviceHost, window.location.origin)
    if (proxy.origin !== window.location.origin || proxy.pathname !== '/_AMapService')
      throw new Error('地图代理配置无效')
    window._AMapSecurityConfig = { serviceHost: proxy.href }
    sdk = load({ key, version: '2.0', plugins: ['AMap.MoveAnimation'] }).catch(() => {
      sdk = undefined
      throw new Error('高德地图加载失败，请检查 Key、授权域名或网络')
    })
  }
  return sdk
}

export function convertComputerPosition(api: typeof AMap, position: ComputerPosition): Promise<AMap.LngLat> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('定位坐标转换超时')), 12000)
    api.convertFrom(
      [position.longitude, position.latitude],
      'gps',
      (status: string, result: { locations?: AMap.LngLat[] }) => {
        clearTimeout(timeout)
        if (status === 'complete' && result.locations?.[0]) resolve(result.locations[0])
        else reject(new Error('定位坐标转换失败，请检查地图服务权限'))
      },
    )
  })
}
