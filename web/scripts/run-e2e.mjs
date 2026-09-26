import net from 'node:net'
import { spawn } from 'node:child_process'
import http from 'node:http'

const server = net.createServer()
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const port = server.address().port
await new Promise((resolve) => server.close(resolve))
const localBypass = [process.env.NO_PROXY || process.env.no_proxy || '', '127.0.0.1', 'localhost', '::1']
  .filter(Boolean)
  .join(',')
const origin = process.env.E2E_BASE_URL || `http://127.0.0.1:${port}`
const preview = process.env.E2E_BASE_URL
  ? null
  : spawn(
      process.execPath,
      [
        'node_modules/vite/bin/vite.js',
        'preview',
        '--host',
        '127.0.0.1',
        '--port',
        String(port),
        '--strictPort',
      ],
      { stdio: 'ignore', windowsHide: true },
    )
const exited = (child) =>
  child.exitCode !== null || child.signalCode !== null
    ? Promise.resolve()
    : new Promise((resolve) => child.once('exit', resolve))
try {
  if (preview) {
    let ready = false
    for (let i = 0; i < 80 && !ready; i++) {
      ready = await new Promise((resolve) => {
        const request = http.get(origin, (response) => {
          response.resume()
          resolve(response.statusCode === 200)
        })
        request.on('error', () => resolve(false))
      })
      if (!ready) await new Promise((resolve) => setTimeout(resolve, 100))
    }
    if (!ready) throw new Error('The test-owned production preview did not start')
  }
  const child = spawn(
    process.execPath,
    ['node_modules/@playwright/test/cli.js', 'test', ...process.argv.slice(2)],
    {
      stdio: 'inherit',
      windowsHide: true,
      env: {
        ...process.env,
        E2E_BASE_URL: origin,
        E2E_PREVIEW_PORT: String(port),
        NO_PROXY: localBypass,
        no_proxy: localBypass,
      },
    },
  )
  process.exitCode = await new Promise((resolve) => {
    child.once('error', () => resolve(1))
    child.once('exit', (code) => resolve(code ?? 1))
  })
} finally {
  if (preview) {
    preview.kill()
    await exited(preview)
  }
}
