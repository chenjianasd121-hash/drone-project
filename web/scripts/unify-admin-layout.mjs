// One-time structural migration; keeps page-specific markup and CSS ancestors intact.
import fs from 'node:fs'
import { parse } from '@vue/compiler-sfc'
import { baseParse } from '@vue/compiler-dom'
const manifest = JSON.parse(fs.readFileSync('src/generated/page-manifest.json', 'utf8'))
for (const entry of manifest.filter((entry) => !entry.parent && entry.id !== 'login')) {
  let source = fs.readFileSync(entry.file, 'utf8')
  if (source.includes('admin-page-main')) continue
  const template = parse(source).descriptor.template
  const ast = baseParse(template.content)
  const edits = []
  const frames = new Set()
  function addClass(node, className) {
    const attr = node.props.find((prop) => prop.type === 6 && prop.name === 'class')
    if (attr?.value)
      edits.push({
        start: attr.value.loc.start.offset + 1,
        end: attr.value.loc.end.offset - 1,
        text: `${attr.value.content} ${className}`,
      })
    else
      edits.push({
        start: node.loc.start.offset + node.tag.length + 1,
        end: node.loc.start.offset + node.tag.length + 1,
        text: ` class="${className}"`,
      })
  }
  function visit(node, ancestors = []) {
    if (['AdminSidebar', 'AdminTopbar'].includes(node.tag)) {
      edits.push({ start: node.loc.start.offset, end: node.loc.end.offset, text: '' })
      for (const ancestor of ancestors.slice(1)) frames.add(ancestor)
    }
    if (node.tag === 'main') addClass(node, 'admin-page-main')
    for (const child of node.children || []) visit(child, node.tag ? [...ancestors, node] : ancestors)
  }
  visit(ast)
  for (const frame of frames) addClass(frame, 'admin-page-frame')
  let content = template.content
  for (const edit of edits.sort((a, b) => b.start - a.start))
    content = content.slice(0, edit.start) + edit.text + content.slice(edit.end)
  source = source.slice(0, template.loc.start.offset) + content + source.slice(template.loc.end.offset)
  source = source.replace(/^import Admin(?:Sidebar|Topbar) from .*\r?\n/gm, '')
  fs.writeFileSync(entry.file, source)
}
console.log('Moved 19 admin pages into the shared layout')
