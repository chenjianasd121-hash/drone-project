import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import openapiTS, { astToString } from 'openapi-typescript'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const schema = new URL('../../contracts/openapi/cloudwing-api.json', import.meta.url)
const ast = await openapiTS(schema)
const outputs = {
  'api.ts': astToString(ast),
  'client.ts':
    "// Generated from the source OpenAPI; not enabled in the Mock application.\nimport createClient from 'openapi-fetch'\nimport type { paths } from './api'\nexport const createApiClient = (baseUrl: string, transport: typeof fetch) => createClient<paths>({ baseUrl, fetch: transport })\n",
  'state-machines.json': fs.readFileSync(path.join(root, 'contracts/state-machines.json'), 'utf8'),
}
const hashes = Object.fromEntries(
  [
    'contracts/openapi/cloudwing-api.json',
    'contracts/schemas/domain.json',
    'contracts/schemas/http.json',
    'contracts/state-machines.json',
  ].map((file) => [
    file,
    createHash('sha256')
      .update(fs.readFileSync(path.join(root, file)))
      .digest('hex'),
  ]),
)
outputs['source-hashes.json'] = JSON.stringify(hashes, null, 2) + '\n'
for (const [name, source] of Object.entries(outputs)) {
  const target = path.join(root, 'web/src/generated', name)
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== source)
      throw new Error(`Generated output drift: ${name}`)
  } else {
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, source)
  }
}
console.log('OpenAPI 3.1, external refs and shared state machines: OK')
