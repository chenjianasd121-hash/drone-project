import https from 'node:https'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { loadEnv, type Plugin } from 'vite'

export interface MapSecrets {
  key?: string
  securityCode?: string
}

export function publicMapConfig(secrets: MapSecrets) {
  if (!secrets.key && !secrets.securityCode) return { provider: 'osm' as const }
  if (!secrets.key || !secrets.securityCode) return { provider: 'unavailable' as const }
  return { provider: 'amap' as const, key: secrets.key, serviceHost: '/_AMapService' }
}

// Only official fixed hosts may receive the private JS security code.
export function amapUpstream(requestUrl: string, secrets: MapSecrets): URL | undefined {
  if (!secrets.key || !secrets.securityCode || !requestUrl.startsWith('/_AMapService/')) return
  const incoming = new URL(requestUrl, 'http://local.invalid')
  const path = incoming.pathname.slice('/_AMapService'.length)
  if (!/^\/v[345]\/[a-zA-Z0-9/_-]+$/.test(path)) return
  const target = new URL(
    path,
    path.startsWith('/v4/map/styles') ? 'https://webapi.amap.com' : 'https://restapi.amap.com',
  )
  target.search = incoming.search
  target.searchParams.set('key', secrets.key)
  target.searchParams.set('jscode', secrets.securityCode)
  return target
}

export function mapServer(mode: string): Plugin {
  const config = () => {
    const env = loadEnv(mode, process.cwd(), 'CLOUDWING_')
    return { key: env.CLOUDWING_AMAP_KEY, securityCode: env.CLOUDWING_AMAP_SECURITY_CODE }
  }
  function middleware(req: IncomingMessage, res: ServerResponse, next: () => void) {
    const url = req.url || ''
    if (url.split('?')[0] !== '/_map/config' && !url.startsWith('/_AMapService/')) return next()
    res.setHeader('Cache-Control', 'no-store')
    const reject = (status: number) => {
      if (res.writableEnded) return
      res.statusCode = status
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.end(JSON.stringify({ status: '0', info: 'MAP_SERVICE_UNAVAILABLE' }))
    }
    if (req.method !== 'GET') return reject(405)
    if (req.headers['sec-fetch-site'] === 'cross-site') return reject(403)
    if (
      req.headers.origin &&
      req.headers.origin !== `http://${req.headers.host}` &&
      req.headers.origin !== `https://${req.headers.host}`
    )
      return reject(403)
    const secrets = config()
    if (url.split('?')[0] === '/_map/config') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.end(JSON.stringify(publicMapConfig(secrets)))
      return
    }
    const upstream = amapUpstream(url, secrets)
    if (!upstream) return reject(404)
    // No user JWT, cookies, incoming authorization or arbitrary forwarding headers.
    const request = https.get(
      upstream,
      {
        headers: {
          Accept: '*/*',
          'User-Agent': 'CloudWing-Map-Proxy/1.0',
          Referer: `http://${req.headers.host}/`,
        },
        timeout: 12000,
      },
      (response) => {
        const chunks: Buffer[] = []
        let length = 0
        response.on('data', (chunk: Buffer) => {
          length += chunk.length
          if (length > 2 * 1024 * 1024) {
            request.destroy()
            reject(502)
          } else chunks.push(chunk)
        })
        response.on('end', () => {
          if (res.writableEnded) return
          res.statusCode = response.statusCode || 502
          res.setHeader('Content-Type', response.headers['content-type'] || 'application/json; charset=utf-8')
          // Never return an upstream diagnostic containing the security code.
          const body = Buffer.concat(chunks).toString('utf8').split(secrets.securityCode!).join('[redacted]')
          res.end(body)
        })
        response.on('error', () => reject(502))
      },
    )
    request.on('timeout', () => {
      request.destroy()
      reject(504)
    })
    request.on('error', () => reject(502))
    res.on('close', () => request.destroy())
  }
  return {
    name: 'cloudwing-map-service',
    configureServer(server) {
      server.middlewares.use(middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware)
    },
  }
}
