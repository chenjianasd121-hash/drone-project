// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { amapUpstream, publicMapConfig } from '../../../scripts/map-server'

const secrets = { key: 'test-public-key', securityCode: 'test-private-code' }
describe('map credentials and fixed proxy', () => {
  it('returns only the public JS key and local proxy address', () => {
    expect(publicMapConfig(secrets)).toEqual({
      provider: 'amap',
      key: secrets.key,
      serviceHost: '/_AMapService',
    })
    expect(JSON.stringify(publicMapConfig(secrets)).includes(secrets.securityCode)).toBe(false)
    expect(publicMapConfig({})).toEqual({ provider: 'osm' })
    expect(publicMapConfig({ key: 'partial' })).toEqual({ provider: 'unavailable' })
  })
  it('adds credentials on the server and overrides user supplied keys', () => {
    const target = amapUpstream(
      '/_AMapService/v3/assistant/coordinate/convert?key=untrusted&jscode=untrusted&locations=121,31',
      secrets,
    )!
    expect(target.origin).toBe('https://restapi.amap.com')
    expect(target.searchParams.get('key')).toBe(secrets.key)
    expect(target.searchParams.get('jscode')).toBe(secrets.securityCode)
    expect(target.searchParams.get('locations')).toBe('121,31')
  })
  it('rejects arbitrary hosts, invalid paths and missing credentials', () => {
    for (const path of [
      'https://example.com',
      '/_AMapService//evil.test/x',
      '/_AMapService/../../outside',
      '/_AMapService/v3/%2f%2fevil.test',
    ])
      expect(amapUpstream(path, secrets)).toBeUndefined()
    expect(amapUpstream('/_AMapService/v4/map/styles', {})).toBeUndefined()
    expect(amapUpstream('/_AMapService/v4/map/styles', secrets)?.origin).toBe('https://webapi.amap.com')
  })
})
