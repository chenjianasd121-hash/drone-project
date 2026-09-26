// Mechanical compatibility pass for the imported source, run once after importing.
import fs from 'node:fs'
import { ESLint } from 'eslint'
import { parse } from '@vue/compiler-sfc'
const lint = new ESLint()
const results = await lint.lintFiles(['src/modules/delivery'])
for (const result of results) {
  if (!result.filePath.endsWith('.vue')) continue
  let source = fs.readFileSync(result.filePath, 'utf8')
  const missing = new Set(
    result.messages
      .filter((message) => message.ruleId === 'no-undef')
      .map((message) => message.message.match(/^'([^']+)'/)?.[1]),
  )
  const imports = []
  for (const [module, known] of [
    ['vue', ['ref', 'reactive', 'computed', 'onMounted']],
    ['vue-router', ['useRoute', 'useRouter']],
  ]) {
    const names = known.filter((name) => missing.has(name))
    if (names.length) imports.push(`import { ${names.join(', ')} } from '${module}'`)
  }
  if (imports.length)
    source = source.replace('<script setup lang="ts">', '<script setup lang="ts">\n' + imports.join('\n'))
  const template = parse(source).descriptor.template
  if (template) {
    const content = template.content.replace(
      /[\u00a0\u2000-\u200b\u202f\u3000]/g,
      (char) => `&#${char.codePointAt(0)};`,
    )
    source = source.slice(0, template.loc.start.offset) + content + source.slice(template.loc.end.offset)
  }
  fs.writeFileSync(result.filePath, source)
}
