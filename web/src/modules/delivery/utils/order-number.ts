const legacyUuidOrderNumber = /^CW-([0-9a-f]{8})-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const shanghaiDateTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

function timestamp(value?: string | null) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const parts = Object.fromEntries(
    shanghaiDateTime
      .formatToParts(date)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value]),
  )
  return `${parts.year}${parts.month}${parts.day}-${parts.hour}${parts.minute}${parts.second}`
}

export function formatOrderNumber(orderNumber?: string | null, createdAt?: string | null) {
  if (!orderNumber) return '--'
  const match = legacyUuidOrderNumber.exec(orderNumber)
  if (!match) return orderNumber
  const created = timestamp(createdAt)
  return created ? `CW-${created}-${match[1]!.toUpperCase()}` : `CW-${match[1]!.toUpperCase()}`
}
