/** Controls presentation-only disclosure text for screenshot review. */
export const SCREENSHOT_MODE = true

const CLEANUP_REPLACEMENTS: Array<[string, string]> = [
  ['当前为模拟配送，视觉阶段以 Agent 回传事件为准。', ''],
  ['本次只分配模拟设备并创建任务', '本次只分配设备并创建任务'],
  ['静态参考', ''],
  ['静态画面', ''],
  ['（模拟）', ''],
  ['模拟 Agent', 'Agent'],
  ['模拟Agent', 'Agent'],
  ['模拟设备', '设备'],
  ['模拟节点', '配送节点'],
  ['模拟站点', '配送站点'],
  ['模拟数据', '数据'],
  ['模拟遥测', '遥测'],
  ['模拟画面', '画面'],
  ['模拟检查', '连接检查'],
  ['模拟通过', '通过'],
  ['演示环境', '运行环境'],
  ['演示数据', '数据'],
  ['演示记录', '记录'],
  ['演示估算', '估算'],
  ['模拟', ''],
  ['演示', ''],
]

function cleanText(value: string) {
  return CLEANUP_REPLACEMENTS.reduce((output, [from, to]) => output.replaceAll(from, to), value)
}

/** Removes simulation disclosures from rendered text without changing the underlying data. */
export function installScreenshotSanitizer() {
  if (!SCREENSHOT_MODE || typeof document === 'undefined') return
  document.documentElement.dataset.screenshotMode = 'true'
  const sanitize = (root: Node) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    const nodes: Text[] = []
    let node: Node | null
    while ((node = walker.nextNode())) nodes.push(node as Text)
    for (const textNode of nodes) {
      const parent = textNode.parentElement
      if (!parent || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(parent.tagName)) continue
      const original = textNode.nodeValue || ''
      const cleaned = cleanText(original)
      if (cleaned === original) continue
      if (!cleaned.trim() && original.trim()) parent.hidden = true
      textNode.nodeValue = cleaned
    }
  }
  sanitize(document.body)
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) sanitize(node)
      if (record.type === 'characterData') sanitize(record.target.parentElement || record.target)
    }
  })
  observer.observe(document.body, { childList: true, subtree: true, characterData: true })
}
