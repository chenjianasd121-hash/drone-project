// One-time, source-preserving HTML/CSS migration. Runtime uses compiled Vue SFCs.
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { parse } from 'parse5'
import postcss from 'postcss'
import selectorParser from 'postcss-selector-parser'
import { pages, dialogs } from './pages.mjs'

const root = path.resolve('../ui/成品/成品/管理员')
const assetMap = new Map()
const seeds = {}
const themes = new Map()
const sidebars = new Map()
const topbars = new Map()
const manifest = []
const components = []
const camel = (id) =>
  id
    .split('-')
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join('')
const hash = (s) => createHash('sha256').update(s).digest('hex')
const write = (file, value) => {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(
    file,
    typeof value === 'string'
      ? value.replace(/[\u00a0\u1680\u2000-\u200b\u202f\u205f\u3000\ufeff]/g, ' ')
      : value,
  )
}
const attrs = (node) => Object.fromEntries((node.attrs || []).map((a) => [a.name, a.value]))
const text = (node) => (node.nodeName === '#text' ? node.value : (node.childNodes || []).map(text).join(''))
const clean = (node) => text(node).replace(/\s+/g, ' ').trim()
const children = (node) => (node.childNodes || []).filter((n) => n.tagName)
const find = (node, predicate) =>
  predicate(node) ? node : (node.childNodes || []).map((n) => find(n, predicate)).find(Boolean)
const all = (node, predicate) => [
  ...(predicate(node) ? [node] : []),
  ...(node.childNodes || []).flatMap((n) => all(n, predicate)),
]
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const attrString = (a) =>
  Object.entries(a)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => {
      const value = String(v)
      const quote = value.includes('"') ? "'" : '"'
      const escaped = value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(quote === '"' ? /"/g : /'/g, quote === '"' ? '&quot;' : '&#39;')
      return ` ${k}=${quote}${escaped}${quote}`
    })
    .join('')
const voids = new Set(['input', 'img', 'br', 'hr', 'col', 'meta', 'link', 'source', 'wbr'])
const navigation = new Map([
  ['总览', 'overview'],
  ['普通用户管理', 'users'],
  ['调度运营管理', 'operators'],
  ['角色权限管理', 'roles'],
  ['无人机设备', 'drones'],
  ['Agent管理', 'agents'],
  ['配送站管理', 'stations'],
  ['收货节点管理', 'nodes'],
  ['Mission管理', 'missions'],
  ['系统日志', 'logs'],
  ['系统设置', 'settings-basic'],
  ['基础信息', 'settings-basic'],
  ['配送业务规则', 'settings-delivery'],
  ['通知设置', 'settings-notifications'],
  ['账号安全', 'settings-security'],
  ['日志与数据', 'settings-data'],
  ['系统状态', 'settings-status'],
  ['运营账号', 'operators'],
  ['注册申请2', 'applications'],
])

function asset(file, reference) {
  if (/^(data:|https?:|#)/.test(reference)) return reference
  const resolved = path.resolve(path.dirname(file), reference)
  if (!fs.existsSync(resolved)) throw new Error(`Missing asset: ${resolved}`)
  if (assetMap.has(resolved)) return assetMap.get(resolved)
  const bytes = fs.readFileSync(resolved)
  const sha256 = hash(bytes)
  const url = `/assets/${sha256.slice(0, 16)}${path.extname(resolved)}`
  write(`public${url}`, bytes)
  assetMap.set(resolved, url)
  manifest.push({ source: path.relative(path.resolve('..'), resolved).replaceAll('\\', '/'), url, sha256 })
  return url
}

function stylesheet(file) {
  const cssFile = path.join(path.dirname(file), 'styles.css')
  const source = fs.readFileSync(cssFile, 'utf8')
  const key = hash(source).slice(0, 10)
  if (themes.has(key)) return key
  const scope = `.prototype-page.theme-${key}`
  const ast = postcss.parse(source)
  ast.walkDecls((decl) => {
    if (decl.prop === 'font-size' && decl.value.includes('vw')) {
      decl.value = decl.value.replace(
        /clamp\(\s*([\d.]+)px\s*,\s*([\d.]+)vw\s*,\s*([\d.]+)px\s*\)/g,
        (_, min, value, max) => `${Math.max(Number(min), Math.min(Number(max), Number(value) * 14.4))}px`,
      )
    }
    decl.value = decl.value.replace(
      /url\(["']?([^"')]+)["']?\)/g,
      (_, url) => `url("${asset(cssFile, url)}")`,
    )
    // Scope rem sizing to the prototype, not the global HTML root.
    decl.value = decl.value.replace(
      /(-?[\d.]+)rem\b/g,
      (_, number) => `calc(${number} * var(--prototype-rem, 16px))`,
    )
    if (decl.prop === 'font-size' && decl.parent.selector?.includes(':root')) {
      decl.cloneBefore({ prop: '--prototype-rem' })
    }
  })
  ast.walkRules((rule) => {
    if (rule.parent.type === 'atrule' && /keyframes/.test(rule.parent.name)) return
    rule.selector = selectorParser((selectors) => {
      selectors.each((selector) => {
        let hasRoot = false
        selector.walk((node) => {
          if (
            (node.type === 'pseudo' && node.value === ':root') ||
            (node.type === 'tag' && /^(html|body)$/.test(node.value))
          ) {
            const replacement = selectorParser()
              .astSync(scope)
              .first.nodes.map((n) => n.clone())
            node.replaceWith(...replacement)
            hasRoot = true
          } else if (node.type === 'tag' && ['input', 'select', 'textarea'].includes(node.value)) {
            const value = node.value
            node.replaceWith(
              ...selectorParser()
                .astSync(`:is(${value},.prototype-${value})`)
                .first.nodes.map((n) => n.clone()),
            )
          } else if (node.type === 'tag' && node.value === 'dialog') {
            node.replaceWith(selectorParser.className({ value: 'prototype-dialog' }))
          } else if (
            hasRoot &&
            node.type === 'pseudo' &&
            node.value === ':has' &&
            /^:has\(\.[a-z-]+-page\)$/.test(node.toString())
          ) {
            node.replaceWith(...node.nodes[0].nodes.map((n) => n.clone()))
          }
        })
        if (!hasRoot) {
          selector.prepend(selectorParser.combinator({ value: ' ' }))
          for (const node of selectorParser().astSync(scope).first.nodes.slice().reverse())
            selector.prepend(node.clone())
        }
      })
    }).processSync(rule.selector)
  })
  themes.set(key, source)
  write(`src/styles/prototypes/${key}.css`, ast.toString())
  return key
}

function prepare(id, relative, parent, next) {
  const file = path.join(root, relative)
  const document = parse(fs.readFileSync(file, 'utf8'))
  const body = find(document, (n) => n.tagName === 'body')
  const theme = stylesheet(file)
  const dialog = parent
    ? find(body, (n) => n.tagName === 'dialog' || ['dialog', 'alertdialog'].includes(attrs(n).role))
    : null
  if (parent && !dialog) throw new Error(`Missing dialog in ${relative}`)
  const seed = {
    id,
    parent,
    next,
    theme,
    bodyClass: attrs(body).class || '',
    fields: [],
    tables: [],
    initial: {},
    stats: [],
  }
  const context = {
    id,
    file,
    seed,
    dialog: !!parent,
    filter: false,
    table: false,
    row: null,
    inSidebar: false,
  }
  let template
  if (dialog) {
    const wrapperClasses = []
    let current = dialog.parentNode
    while (current && current !== body) {
      if (attrs(current).class) wrapperClasses.push(attrs(current).class)
      current = current.parentNode
    }
    const a = attrs(dialog)
    const size = (a.style || '').match(/--dw:([\d.]+)/)?.[1]
    const dialogAttrs = {
      ...a,
      class: `prototype-dialog ${a.class || ''}`,
      style: a.style,
      role: undefined,
      'aria-modal': undefined,
      tabindex: undefined,
    }
    template = `<PrototypeDialog :open="true" :drawer="${id === 'application-review'}" @close="page.closeDialog()" theme="${theme}" body-class="${esc(seed.bodyClass)}" outer-class="${esc(wrapperClasses.join(' '))}" width="${size || '760'}"><section${attrString(dialogAttrs)}>${renderChildren(dialog, context)}</section></PrototypeDialog>`
  } else {
    template = `<div class="prototype-page theme-${theme} ${esc(seed.bodyClass)}" data-page="${id}">${renderChildren(body, context)}<PrototypeDialogHost /></div>`
  }
  if (id === 'agent-create') seed.initial.f5 = 'MQTT 5 + HTTPS'
  seeds[id] = seed
  const imports = [
    "import { usePrototypePage } from '@/composables/usePrototypePage'",
    "import PrototypeControl from '@/components/PrototypeControl.vue'",
    ...(parent
      ? ["import PrototypeDialog from '@/components/PrototypeDialog.vue'"]
      : [
          "import AdminSidebar from '@/layouts/AdminSidebar.vue'",
          "import AdminTopbar from '@/layouts/AdminTopbar.vue'",
          "import PrototypeDialogHost from '@/components/PrototypeDialogHost.vue'",
        ]),
  ]
  const componentName = camel(id)
  const folder = parent ? 'dialogs' : id === 'login' ? '../auth' : 'pages'
  const target = `src/views/admin/${folder}/${componentName}.vue`
  const script = `${imports.filter((line) => template.includes(line.match(/import (\w+)/)?.[1] || '') || line.includes('usePrototypePage')).join('\n')}\nconst page = usePrototypePage('${id}')\n`
  write(target, `<script setup lang="ts">\n${script}</script>\n<template>\n${template}\n</template>\n`)
  components.push({ id, parent, next, relative, theme, component: componentName, file: target })
}

function renderChildren(node, ctx) {
  return (node.childNodes || []).map((child) => render(child, ctx)).join('')
}
function render(node, ctx) {
  if (node.nodeName === '#comment') return ''
  if (node.nodeName === '#text') {
    if (ctx.row && node.value.trim()) {
      const index = ctx.row.values.length
      ctx.row.values.push(node.value)
      return `{{ row.values[${index}] }}`
    }
    if (ctx.dialog && node.value.trim()) return `{{ page.display(${JSON.stringify(node.value)}) }}`
    if (
      ['agent-health', 'node-inspection'].includes(ctx.id) &&
      /^(未检查|未开始|待检查|待检测|检查尚未完成|等待连接|未连接)$/.test(node.value.trim())
    )
      return `{{ page.checks.value ? '模拟通过' : ${JSON.stringify(node.value)} }}`
    if (['agent-health', 'node-inspection'].includes(ctx.id) && node.value.trim())
      return `{{ page.display(${JSON.stringify(node.value)}) }}`
    const displayText = node.value
      .replace(/WebSocket连接/g, 'MQTT连接')
      .replace(/最近遥测：3 秒前/g, '最近遥测：演示数据')
    return esc(displayText).replace(/{{/g, '&#123;&#123;')
  }
  if (!node.tagName) return renderChildren(node, ctx)
  if (['script', 'style'].includes(node.tagName)) return ''
  let tag = node.tagName
  const original = attrs(node)
  const a = { ...original }
  if (a.novalidate !== undefined) a.novalidate = 'true'
  delete a.inert
  delete a['aria-disabled']
  for (const key of Object.keys(a)) if (key.startsWith('on')) delete a[key]
  const classes = original.class || ''
  const label = clean(node)
  const context = {
    ...ctx,
    filter:
      ctx.filter ||
      /(?:^|\s)(?:filters|filter-bar|filter-grid|list-filters|filter-form)(?:\s|$)/.test(classes),
  }
  if (
    ctx.id === 'settings-security' &&
    tag === 'span' &&
    label === '允许' &&
    clean(node.parentNode).startsWith('公开注册')
  ) {
    ctx.seed.initial.registrationAllowed = false
    ctx.seed.fields.push({
      key: 'registrationAllowed',
      label: '允许普通用户注册',
      type: 'switch',
      options: [],
      filter: false,
      required: false,
      locked: false,
      maxLength: 0,
    })
    return '<PrototypeControl v-model="page.form.registrationAllowed" mode="switch" aria-label="允许普通用户注册" />'
  }
  for (const name of ['src', 'poster']) if (a[name]) a[name] = asset(ctx.file, a[name])
  if (a.style)
    a.style = a.style
      .replace(/url\(["']?([^"')]+)["']?\)/g, (_, url) => `url("${asset(ctx.file, url)}")`)
      .replace(/([\d.]+)rem/g, 'calc($1 * var(--prototype-rem, 16px))')
  if (tag === 'aside' && classes.split(' ').includes('sidebar') && !ctx.inSidebar) {
    const template = render(node, { ...context, inSidebar: true })
    const key = hash(template).slice(0, 10)
    sidebars.set(key, template)
    return `<AdminSidebar variant="${key}" />`
  }
  if (tag === 'header' && classes.split(' ').includes('topbar') && !ctx.inHeader) {
    const template = render(node, { ...context, inHeader: true })
    const key = hash(template).slice(0, 10)
    topbars.set(key, template)
    return `<AdminTopbar variant="${key}" />`
  }
  if (tag === 'form') {
    a['@submit.prevent'] =
      ctx.id === 'login' ? 'page.login()' : context.filter ? 'page.query()' : 'page.submit()'
    delete a.action
  }
  if (tag === 'button' && context.filter && /^全部/.test(label)) {
    const options = /配送站/.test(label)
      ? [label, '学校配送服务站', '乡村综合服务站']
      : /版本/.test(label)
        ? [label, 'v0.1.6', 'v0.1.5']
        : /服务/.test(label)
          ? [label, '正常', '部分异常', '未配置']
          : /类型/.test(label)
            ? [label, '实机', '模拟']
            : [label, '在线', '离线', '正常', '已停用', '待审核', '已通过', '已拒绝']
    const select = {
      ...node,
      tagName: 'select',
      attrs: node.attrs.filter((a) => a.name !== 'type'),
      childNodes: options.map((option) => ({
        tagName: 'option',
        attrs: [],
        childNodes: [{ nodeName: '#text', value: option }],
      })),
    }
    return control(select, context, { ...a, type: undefined })
  }
  if (['input', 'select', 'textarea'].includes(tag) || ['checkbox', 'switch', 'radio'].includes(a.role))
    return control(node, context, a)
  if (tag === 'table' && !ctx.table) return table(node, context, a)
  if (tag === 'button' || tag === 'a') {
    const key = label.replace(/\s/g, '')
    const nav = navigation.get(key)
    const isNav =
      ctx.inSidebar ||
      /nav-item|settings-tab|tab-button/.test(classes) ||
      ['运营账号', '注册申请2'].includes(key)
    if (nav && isNav) {
      a['@click'] = `page.go('${nav}')`
      a.type = 'button'
      if (/disabled-warm|disabled-gray|disabled-save/.test(a.class || '')) {
        a.class = a.class.replace(/disabled-warm|disabled-gray|disabled-save/g, '')
        a[':class'] = '{ disabled: !page.canSubmit.value }'
      }
      delete a.disabled
    } else {
      const nearest = [
        node.parentNode,
        node.parentNode?.parentNode,
        node.parentNode?.parentNode?.parentNode,
      ].find((n) => n && find(n, (x) => /^h[123]$/.test(x.tagName)))
      const heading = nearest ? clean(find(nearest, (x) => /^h[123]$/.test(x.tagName))) : ''
      const actionLabel =
        label ||
        a['aria-label'] ||
        a.title ||
        (/close/.test(classes) ? '关闭' : /more/.test(classes) ? '更多' : '暂未提供原型')
      if (ctx.row)
        a['@click'] = `page.act(${JSON.stringify(actionLabel)}, row.id, ${JSON.stringify(heading)})`
      else a['@click'] = `page.act(${JSON.stringify(actionLabel)}, undefined, ${JSON.stringify(heading)})`
      delete a.disabled
      a.type = 'button'
      a.title ||= actionLabel
      a[':aria-disabled'] = `!page.isAvailable(${JSON.stringify(actionLabel)})`
      a[':title'] = `page.actionTitle(${JSON.stringify(actionLabel)})`
      delete a.title
      if (/primary|submit-check|login-button/.test(classes) || /确认保存|审核通过|创建账号/.test(label))
        a[':disabled'] = 'page.busy.value'
      if (tag === 'a') {
        tag = 'button'
        delete a.href
      }
    }
  }
  if (/\b(?:pagination|pager)\b/.test(classes) && !ctx.dialog) {
    return '<el-pagination class="prototype-pagination" background layout="total, sizes, prev, pager, next" :total="page.total.value" :page-size="page.pageSize.value" :current-page="page.pageNo.value" :page-sizes="[5, 10, 20]" @update:current-page="page.setPage" @update:page-size="page.setPageSize" />'
  }
  if (
    !ctx.dialog &&
    [
      'users',
      'operators',
      'applications',
      'drones',
      'agents',
      'stations',
      'nodes',
      'missions',
      'logs',
    ].includes(ctx.id) &&
    /^(共\s*\d+\s*(?:条|个|名|架))/.test(label) &&
    !children(node).length
  )
    return `<${tag}${attrString(a)}>{{ page.countLabel(${JSON.stringify(label)}) }}</${tag}>`
  if (a.id === 'selected-count' || a['data-selection-count'] !== undefined || classes === 'selected-count')
    return `<${tag}${attrString(a)}>{{ page.selected.value.length }}</${tag}>`
  // Preserve original statistics as deterministic initial counters; mutations update deltas.
  if (
    (tag === 'strong' || tag === 'b') &&
    /^\d+$/.test(label) &&
    node.parentNode &&
    all(node.parentNode, (n) => /^h[23]$/.test(n.tagName)).length &&
    !ctx.dialog
  ) {
    const index = ctx.seed.stats.length
    ctx.seed.stats.push({
      label: clean(find(node.parentNode, (n) => /^h[23]$/.test(n.tagName))),
      initial: Number(label),
    })
    return `<${tag}${attrString(a)}>{{ page.stat(${index}) }}</${tag}>`
  }
  if (ctx.id === 'login' && classes === 'captcha-code')
    return '<div class="captcha-code" :aria-label="page.captcha.value"><span v-for="(letter, i) in page.captcha.value" :key="i">{{ letter }}</span></div>'
  return `<${tag}${attrString(a)}>${voids.has(tag) ? '' : renderChildren(node, context) + `</${tag}>`}`
}

function control(node, ctx, a) {
  const tag = node.tagName
  const type = a.role || a.type || (tag === 'select' ? 'select' : tag === 'textarea' ? 'textarea' : 'text')
  if (type === 'hidden') return ''
  const parentText = clean(node.parentNode)
  const label = a['aria-label'] || a.placeholder || parentText.slice(0, 70) || a.name || '选项'
  const selection = a['data-row-check'] !== undefined || /row-check/.test(a.class || '')
  const selectAll = a['data-select-all'] !== undefined || /select-all/.test(a.class || '')
  if (ctx.row && (selection || (type === 'checkbox' && !ctx.id.startsWith('settings') && ctx.id !== 'roles')))
    return `<el-checkbox :model-value="page.selected.value.includes(row.id)" @change="page.select(row.id)" aria-label="选择当前记录" />`
  if (selectAll)
    return '<el-checkbox :model-value="page.allSelected.value" :indeterminate="page.someSelected.value" @change="page.selectAll()" aria-label="选择当前页全部记录" />'
  const key = a.name && type === 'radio' ? `radio-${a.name}` : `f${ctx.seed.fields.length}`
  let value =
    type === 'checkbox' || type === 'switch'
      ? a.checked !== undefined || a['aria-checked'] === 'true'
      : type === 'select'
        ? clean(children(node).find((n) => attrs(n).selected !== undefined) || children(node)[0] || node)
        : (a.value ?? (tag === 'textarea' ? text(node) : ''))
  if (type === 'radio')
    value =
      a.checked !== undefined || a['aria-checked'] === 'true' ? a.value || label : ctx.seed.initial[key] || ''
  const locked =
    ctx.id === 'roles' ||
    a.disabled !== undefined ||
    /锁定|不可取消|不可修改/.test(parentText) ||
    label === '系统自动生成' ||
    /readonly-field/.test(attrs(node.parentNode).class || '')
  ctx.seed.initial[key] = value
  const options = type === 'select' ? children(node).map(clean) : []
  ctx.seed.fields.push({
    key,
    label,
    type,
    options,
    filter: ctx.filter,
    required: a.required !== undefined || /\*/.test(parentText),
    locked,
    maxLength: Number(a.maxlength) || 200,
  })
  delete a.role
  delete a.checked
  delete a['aria-checked']
  delete a.readonly
  delete a.disabled
  delete a.value
  delete a.type
  delete a.name
  a['v-model'] = `page.form[${JSON.stringify(key)}]`
  a.mode = type
  a['data-field'] = key
  if (type === 'checkbox' || type === 'radio') a.type = type
  a[':disabled'] = `${locked} || page.busy.value`
  a['aria-label'] = label
  a.class = ['checkbox', 'radio', 'switch'].includes(type)
    ? ''
    : `${a.class || ''} prototype-${tag === 'select' ? 'select' : tag === 'textarea' ? 'textarea' : 'input'}`
  if (type === 'select') a[':options'] = JSON.stringify(options)
  if (type === 'radio') a['option-value'] = attrs(node).value || label
  if (ctx.id === 'login' && type === 'password') {
    delete a.mode
    a[':mode'] = "page.passwordVisible.value ? 'text' : 'password'"
  }
  const result = `<PrototypeControl${attrString(a)} />`
  return attrs(node).role && clean(node).length > 1
    ? `<span class="prototype-labeled-control">${result}<span>${esc(clean(node))}</span></span>`
    : result
}

function table(node, ctx, a) {
  const body = children(node).find((n) => n.tagName === 'tbody')
  const head = children(node).find((n) => n.tagName === 'thead')
  if (!body || !head) return `<table${attrString(a)}>${renderChildren(node, { ...ctx, table: true })}</table>`
  const rows = children(body).filter((n) => n.tagName === 'tr')
  const headers = all(head, (n) => n.tagName === 'th')
  // Spanning permission matrices retain their native semantic table structure.
  if (all(node, (n) => Number(attrs(n).colspan) > 1 || Number(attrs(n).rowspan) > 1).length)
    return `<table${attrString(a)}>${renderChildren(node, { ...ctx, table: true })}</table>`
  const tableIndex = ctx.seed.tables.length
  const records = rows.map((row, i) => ({
    id: `${ctx.id}-t${tableIndex}-r${i}`,
    variant: i,
    values: [],
    search: clean(row),
    disabled: /已停用|已禁用/.test(clean(row)),
    busy: /执行中/.test(clean(row)),
  }))
  ctx.seed.tables.push(records)
  const cols = headers
    .map((header, columnIndex) => {
      const label = clean(header)
      const contents = rows
        .map((row, i) => {
          const cell = children(row)[columnIndex]
          if (!cell) return ''
          const className = attrs(cell).class || ''
          return `<template v-if="row.variant === ${i}"><div class="prototype-cell ${esc(className)}">${renderChildren(cell, { ...ctx, table: true, row: records[i] })}</div></template>`
        })
        .join('')
      const min = !label
        ? 36
        : /操作/.test(label)
          ? 135
          : /手机号/.test(label)
            ? 125
            : /时间|登录|心跳/.test(label)
              ? 140
              : /信息|内容|说明|描述/.test(label)
                ? 180
                : /编号|绑定|站点/.test(label)
                  ? 130
                  : 85
      const headerSlot = !label
        ? '<template #header><el-checkbox :model-value="page.allSelected.value" :indeterminate="page.someSelected.value" @change="page.selectAll()" aria-label="选择当前页全部记录" /></template>'
        : ''
      return `<el-table-column label="${esc(label)}" min-width="${min}">${headerSlot}<template #default="{ row }">${contents}</template></el-table-column>`
    })
    .join('')
  for (const row of records)
    row.id =
      row.values
        .map((v) => v.trim())
        .find((v) => /^(?:USR|OP|UAV|AGENT|NODE|STATION|MIS|APP)(?:-[A-Z\d]+)+$/.test(v)) || row.id
  a.class = `${a.class || ''} prototype-table`
  a[':data'] = `page.tables.value[${tableIndex}] || []`
  a['row-key'] = 'id'
  a['empty-text'] = '暂无符合条件的记录'
  a[':row-class-name'] = 'page.rowClass'
  return `<el-table${attrString(a)}>${cols}</el-table>`
}

for (const [id, relative] of pages) prepare(id, relative)
for (const [id, parent, relative, next] of dialogs) prepare(id, relative, parent, next)
for (const [name, templates] of [
  ['AdminSidebar', sidebars],
  ['AdminTopbar', topbars],
]) {
  write(
    `src/layouts/${name}.vue`,
    `<script setup lang="ts">\nimport { usePrototypePage } from '@/composables/usePrototypePage'\ndefineProps<{ variant: string }>()\nconst page = usePrototypePage()\n</script>\n<template>${[...templates].map(([key, template]) => `<template v-if="variant === '${key}'">${template}</template>`).join('\n')}</template>\n`,
  )
}
write('src/generated/asset-manifest.json', JSON.stringify(manifest, null, 2))
write('src/mocks/fixtures/prototypes.json', JSON.stringify(seeds, null, 2))
write('src/generated/page-manifest.json', JSON.stringify(components, null, 2))
write(
  'src/styles/prototypes.css',
  [...themes.keys()].map((key) => `@import './prototypes/${key}.css';`).join('\n'),
)
write(
  'src/router/page-loaders.ts',
  `export const pageLoaders = {\n${components.map((c) => `  '${c.id}': () => import('../${c.file.replace('src/', '')}'),`).join('\n')}\n}\n`,
)
console.log(
  `Migrated ${pages.length} pages and ${dialogs.length} dialog states; ${themes.size} scoped themes, ${manifest.length} original asset references.`,
)
