import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
const entries = JSON.parse(fs.readFileSync('docs/delivery-fidelity-assets.json', 'utf8'))
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
for (const entry of entries) {
  const source = fs.readFileSync(path.resolve('../ui/成品/成品', entry.source))
  const target = fs.readFileSync(path.join('public', entry.url))
  if (hash(source) !== entry.sha256 || hash(target) !== entry.sha256)
    throw new Error(`Asset drift: ${entry.source}`)
}
const originals = JSON.parse(fs.readFileSync('docs/delivery-source-snapshot.json', 'utf8'))
// Vite refreshes these declarations when the original preview loads components.
const authored = originals.filter(
  (entry) => !['src/components.d.ts', 'src/auto-imports.d.ts'].includes(entry.path),
)
for (const entry of authored) {
  const bytes = fs.readFileSync(path.resolve('../用户和运营调度/web/web', entry.path))
  if (hash(bytes) !== entry.sha256) throw new Error(`Original project changed: ${entry.path}`)
}
console.log(
  `${entries.length} asset references verified; ${authored.length} original source/assets unchanged (generated declarations excluded)`,
)
