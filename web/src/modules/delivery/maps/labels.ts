export function arrangeMapLabels(host: HTMLElement) {
  const bounds = host.getBoundingClientRect()
  const markers = [...host.querySelectorAll<HTMLElement>('.geo-route-marker')]
  const icons = markers.map((m) => m.getBoundingClientRect())
  const controls = [
    ...(host.parentElement?.parentElement?.parentElement?.querySelectorAll(
      '.computer-map-tools, .map-legend, .map-controls, .map-tools, .map-zoom, .map-status, .telemetry, .telemetry-card',
    ) || []),
  ].map((el) => el.getBoundingClientRect())
  const placed: DOMRect[] = []
  const overlaps = (a: DOMRect, b: DOMRect) =>
    a.left < b.right + 3 && a.right + 3 > b.left && a.top < b.bottom + 3 && a.bottom + 3 > b.top
  for (const marker of markers.sort(
    (a, b) =>
      Number(b.classList.contains('geo-route-selected')) - Number(a.classList.contains('geo-route-selected')),
  )) {
    const label = marker.querySelector<HTMLElement>('.geo-route-label')
    if (!label) continue
    const own = marker.getBoundingClientRect()
    const positions = [
      { top: 'calc(100% + 4px)', bottom: 'auto', left: '50%', transform: 'translateX(-50%)' },
      { top: '50%', bottom: 'auto', left: 'calc(100% + 8px)', transform: 'translateY(-50%)' },
      { top: '50%', bottom: 'auto', left: '-8px', transform: 'translate(-100%, -50%)' },
      { top: 'auto', bottom: 'calc(100% + 4px)', left: '50%', transform: 'translateX(-50%)' },
    ]
    if (marker.classList.contains('geo-route-drone')) positions.push(positions.shift()!)
    let visible = false
    for (const position of positions) {
      Object.assign(label.style, position)
      const rect = label.getBoundingClientRect()
      const inside =
        rect.left >= bounds.left + 4 &&
        rect.right <= bounds.right - 4 &&
        rect.top >= bounds.top + 4 &&
        rect.bottom <= bounds.bottom - 4
      if (
        inside &&
        !placed.some((p) => overlaps(rect, p)) &&
        !controls.some((p) => overlaps(rect, p)) &&
        !icons.some((p) => (p.x !== own.x || p.y !== own.y) && overlaps(rect, p))
      ) {
        visible = true
        placed.push(rect)
        break
      }
    }
    label.style.visibility = visible ? 'visible' : 'hidden'
  }
}
