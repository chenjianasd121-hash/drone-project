// One-time import of the approved user/operator project. Source files are read-only.
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import ts from 'typescript'
import { isolateDeliveryStyles } from './isolate-delivery-styles.mjs'

const source = path.resolve('../用户和运营调度/web/web')
const root = path.resolve('.')
const moduleRoot = path.join(root, 'src/modules/delivery')
if (fs.existsSync(moduleRoot)) throw new Error('Delivery module already exists; do not overwrite hand edits')
const hashes = []
function files(directory) {
  return fs
    .readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory() ? files(path.join(directory, entry.name)) : [path.join(directory, entry.name)],
    )
}
function write(file, content) {
  if (!path.resolve(file).startsWith(root + path.sep)) throw new Error('Destination outside project')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
}
function remember(file, bytes) {
  hashes.push({
    path: path.relative(source, file).replaceAll('\\', '/'),
    sha256: createHash('sha256').update(bytes).digest('hex'),
  })
}
function rewrite(text) {
  return text.replaceAll('@/', '@/modules/delivery/').replaceAll('/assets/', '/delivery-assets/')
}
const excluded = [
  'App.vue',
  'main.ts',
  'auto-imports.d.ts',
  'components.d.ts',
  'router/index.ts',
  'router/meta.d.ts',
  'stores/session.ts',
]
for (const file of files(path.join(source, 'src'))) {
  const relative = path.relative(path.join(source, 'src'), file).replaceAll('\\', '/')
  const bytes = fs.readFileSync(file)
  remember(file, bytes)
  if (
    excluded.includes(relative) ||
    relative.startsWith('views/ops/') ||
    /^views\/user\/(?!SendParcelView.vue$|send-parcel-view.css$)/.test(relative) ||
    [
      'views/public/AboutView.vue',
      'components/StaticMediaPanel.vue',
      'components/StatusTag.vue',
      'components/user/DeliveryResultHeader.vue',
    ].includes(relative)
  )
    continue
  let content = rewrite(bytes.toString('utf8'))
  if (
    [
      'styles/tokens.css',
      'styles/base.css',
      'styles/element-plus.css',
      'styles/workspace-layout.css',
    ].includes(relative)
  ) {
    content = isolateDeliveryStyles(content)
  }
  write(path.join(moduleRoot, relative), content)
}
for (const file of files(path.join(source, 'public/assets'))) {
  const bytes = fs.readFileSync(file)
  remember(file, bytes)
  write(
    path.join(root, 'public/delivery-assets', path.relative(path.join(source, 'public/assets'), file)),
    bytes,
  )
}
const originalRoutes = fs.readFileSync(path.join(source, 'src/router/index.ts'), 'utf8')
const syntax = ts.createSourceFile('routes.ts', originalRoutes, ts.ScriptTarget.Latest, true)
let initializer
syntax.forEachChild((node) => {
  if (ts.isVariableStatement(node))
    for (const decl of node.declarationList.declarations)
      if (decl.name.getText(syntax) === 'routes') initializer = decl.initializer
})
if (!initializer || !ts.isArrayLiteralExpression(initializer)) throw new Error('Route inventory not found')
const routes = initializer.elements.filter(
  (node) =>
    !node.properties?.some(
      (prop) => prop.name?.getText(syntax) === 'path' && prop.initializer?.text === '/:pathMatch(.*)*',
    ),
)
write(
  path.join(moduleRoot, 'router/routes.ts'),
  `import type { RouteRecordRaw } from 'vue-router'\nimport RoleLayout from '@/modules/delivery/layouts/RoleLayout.vue'\nexport const deliveryRoutes: RouteRecordRaw[] = [\n${routes.map((node) => rewrite(node.getText(syntax))).join(',\n')}\n]\n`,
)
for (const group of ['unit', 'e2e'])
  for (const file of files(path.join(source, 'tests', group))) {
    write(
      path.join(root, 'tests', group, 'delivery', path.basename(file)),
      rewrite(fs.readFileSync(file, 'utf8')),
    )
  }
for (const name of ['fidelity-pages.json', 'fidelity-assets.json']) {
  const entries = JSON.parse(fs.readFileSync(path.join(source, 'docs', name), 'utf8'))
  const mapped = entries.map((entry) =>
    name === 'fidelity-assets.json'
      ? { ...entry, url: entry.url.replace('/assets/', '/delivery-assets/') }
      : {
          ...entry,
          ...(entry.implementation
            ? { implementation: entry.implementation.replace(/^src\//, 'src/modules/delivery/') }
            : {}),
        },
  )
  write(path.join(root, 'docs', `delivery-${name}`), JSON.stringify(mapped, null, 2))
}
write(path.join(root, 'docs/delivery-source-snapshot.json'), JSON.stringify(hashes, null, 2))
write(path.join(root, 'scripts/run-e2e.mjs'), fs.readFileSync(path.join(source, 'scripts/run-e2e.mjs')))
console.log(`Imported delivery module and assets; recorded ${hashes.length} source hashes`)
