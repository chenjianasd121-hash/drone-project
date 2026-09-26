import fs from 'node:fs'
import path from 'node:path'
import postcss from 'postcss'

const dist = path.resolve('dist')
const legacyFonts = [
  path.join(dist, 'assets', '763146584cf07102.ttf'),
  path.join(dist, 'delivery-assets', 'fonts', 'NotoSansSC-VF.ttf'),
  path.join(dist, 'delivery-assets', 'user-send-error', 'fonts', 'NotoSansSC-VF.ttf'),
  path.join(dist, 'delivery-assets', 'user-send-success', 'fonts', 'NotoSansSC-VF.ttf'),
]
const fontCss = path.join(dist, 'delivery-assets', 'fonts', 'noto-sans-sc.css')
const canonicalFamily = 'Noto Sans SC'
const aliasPattern = fs.existsSync(fontCss)
  ? new RegExp(
      [...fs.readFileSync(fontCss, 'utf8').matchAll(/font-family:\s*'([^']+)'/g)]
        .map((match) => match[1])
        .filter((family) => family !== canonicalFamily)
        .map((family) => family.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        .join('|'),
      'i',
    )
  : null

let removedBytes = 0
for (const font of legacyFonts) {
  if (!fs.existsSync(font)) continue
  removedBytes += fs.statSync(font).size
  fs.rmSync(font)
}

for (const cssFile of walkCssFiles(dist)) {
  const source = fs.readFileSync(cssFile, 'utf8')
  const root = postcss.parse(source, { from: cssFile })
  let changed = false
  root.walkAtRules('font-face', (rule) => {
    if (!/(?:NotoSansSC-VF|763146584cf07102)\.ttf/i.test(rule.toString())) return
    rule.remove()
    changed = true
  })
  if (aliasPattern) {
    root.walkDecls(/^font-family$/i, (declaration) => {
      if (declaration.parent?.type === 'atrule' || declaration.value.includes(canonicalFamily)) return
      if (!aliasPattern.test(declaration.value)) return
      const separator = declaration.value.indexOf(',')
      declaration.value =
        separator === -1
          ? `${declaration.value}, '${canonicalFamily}'`
          : `${declaration.value.slice(0, separator)}, '${canonicalFamily}'${declaration.value.slice(separator)}`
      changed = true
    })
  }
  if (changed) fs.writeFileSync(cssFile, root.toString())
}

console.log(`Removed ${(removedBytes / 1024 / 1024).toFixed(2)} MiB of unreferenced TTF copies from dist.`)

function* walkCssFiles(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name)
    if (entry.isDirectory()) yield* walkCssFiles(target)
    else if (entry.isFile() && entry.name.endsWith('.css')) yield target
  }
}
