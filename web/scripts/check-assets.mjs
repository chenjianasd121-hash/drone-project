import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'

const manifest = JSON.parse(fs.readFileSync('src/generated/asset-manifest.json', 'utf8'))
for (const item of manifest) {
  const source = fs.readFileSync(path.resolve('..', item.source))
  const target = fs.readFileSync(path.join('public', item.url))
  for (const bytes of [source, target]) {
    if (createHash('sha256').update(bytes).digest('hex') !== item.sha256)
      throw new Error(`Asset changed: ${item.source}`)
  }
}
console.log(`${manifest.length} original asset references: byte-for-byte verified`)
const brandHash = (file) => createHash('sha256').update(fs.readFileSync(file)).digest('hex')
if (brandHash('../logo.png') !== brandHash('public/logo.png'))
  throw new Error('Shared logo differs from the supplied source')
console.log('Shared logo.png matches the supplied source byte-for-byte')
