import { describe, expect, it } from 'vitest'
import { formatAmount, formatDate } from '../../transactions/utils/format.utils'

describe('formatAmount', () => {
  describe('USD', () => {
    it('formats whole dollars with 2 decimals and $ symbol', () => {
      expect(formatAmount(1000, 'USD')).toBe('$1,000.00')
    })

    it('formats fractional dollars', () => {
      expect(formatAmount(1234.56, 'USD')).toBe('$1,234.56')
    })

    it('formats zero', () => {
      expect(formatAmount(0, 'USD')).toBe('$0.00')
    })
  })

  describe('EUR', () => {
    it('formats with € symbol and 2 decimals', () => {
      expect(formatAmount(1234.56, 'EUR')).toBe('€1,234.56')
    })

    it('formats zero', () => {
      expect(formatAmount(0, 'EUR')).toBe('€0.00')
    })
  })

  describe('CLP', () => {
    it('formats without decimals using dot as thousands separator', () => {
      const result = formatAmount(1234, 'CLP')
      // es-CL uses . as thousands separator: $1.234
      expect(result).toContain('1.234')
      expect(result).not.toContain('.00')
    })

    it('formats large CLP amounts without decimal suffix', () => {
      const result = formatAmount(5_000_000, 'CLP')
      // es-CL: $5.000.000 — dots are thousand separators, no decimal part
      expect(result).toContain('5')
      expect(result).not.toMatch(/,\d{2}$/)   // no comma-separated decimals at end
    })

    it('formats zero', () => {
      const result = formatAmount(0, 'CLP')
      expect(result).toContain('0')
    })
  })

  describe('BTC', () => {
    it('formats with ₿ prefix and 8 decimal places', () => {
      expect(formatAmount(0.00123456, 'BTC')).toBe('₿0.00123456')
    })

    it('formats a whole BTC', () => {
      expect(formatAmount(1, 'BTC')).toBe('₿1.00000000')
    })

    it('formats zero', () => {
      expect(formatAmount(0, 'BTC')).toBe('₿0.00000000')
    })

    it('preserves 8 significant decimal places', () => {
      const result = formatAmount(0.12345678, 'BTC')
      expect(result).toBe('₿0.12345678')
    })
  })
})

describe('formatDate', () => {
  it('returns a non-empty string for a valid ISO date', () => {
    const result = formatDate('2026-03-17T14:30:00.000Z')
    expect(typeof result).toBe('string')
    expect(result.length).toBeGreaterThan(0)
  })

  it('contains the year', () => {
    const result = formatDate('2026-03-17T00:00:00.000Z')
    expect(result).toContain('2026')
  })

  it('handles epoch without throwing', () => {
    expect(() => formatDate('1970-01-01T00:00:00.000Z')).not.toThrow()
  })
})
