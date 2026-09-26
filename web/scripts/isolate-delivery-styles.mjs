import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import postcss from 'postcss'
import selectorParser from 'postcss-selector-parser'

export function isolateDeliveryStyles(input) {
  const stylesheet = postcss.parse(input)
  stylesheet.walkRules((rule) => {
    rule.selector = selectorParser((selectors) => {
      selectors.each((selector) => {
        const root = selector.nodes.find(
          (node) =>
            (node.type === 'tag' && node.value === 'html') ||
            (node.type === 'pseudo' && node.value === ':root'),
        )
        if (root) {
          const condition = selectorParser().astSync(':where([data-app-surface="delivery"])').first.first
          selector.insertAfter(root, condition.clone())
        } else {
          const prefix = selectorParser().astSync(':where(html[data-app-surface="delivery"])').first.first
          selector.prepend(selectorParser.combinator({ value: ' ' }))
          selector.prepend(prefix.clone())
        }
      })
    }).processSync(rule.selector)
  })
  return stylesheet.toString()
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  for (const file of ['tokens.css', 'base.css', 'element-plus.css', 'workspace-layout.css']) {
    const original = fs.readFileSync(path.resolve('../用户和运营调度/web/web/src/styles', file), 'utf8')
    fs.writeFileSync(
      path.resolve('src/modules/delivery/styles', file),
      isolateDeliveryStyles(original.replaceAll('/assets/', '/delivery-assets/')),
    )
  }
}
