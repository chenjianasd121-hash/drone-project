import { describe, expect, it } from 'vitest'
import { formatOrderNumber } from '@/modules/delivery/utils/order-number'

describe('formatOrderNumber', () => {
  it('converts legacy UUID order numbers using the Shanghai creation time', () => {
    expect(formatOrderNumber('CW-82c59bbc-4196-48d1-b66c-7a3608f18735', '2026-09-10T08:30:17.000Z')).toBe(
      'CW-20260910-163017-82C59BBC',
    )
  })

  it('keeps readable order numbers unchanged', () => {
    expect(formatOrderNumber('CW-20260910-163017-82C59BBC', '2026-09-10T08:30:17.000Z')).toBe(
      'CW-20260910-163017-82C59BBC',
    )
  })

  it('handles missing and invalid values without inventing a timestamp', () => {
    expect(formatOrderNumber()).toBe('--')
    expect(formatOrderNumber('')).toBe('--')
    expect(formatOrderNumber('not-an-order-number', 'not-a-date')).toBe('not-an-order-number')
    expect(formatOrderNumber('CW-82c59bbc-4196-48d1-b66c-7a3608f18735', 'not-a-date')).toBe('CW-82C59BBC')
  })
})
