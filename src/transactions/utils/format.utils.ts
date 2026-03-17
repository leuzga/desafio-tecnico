import type { Currency } from '../types/transaction.types'

// ─── Amount formatters (strategy map, no nested conditionals) ──────────────────

const AMOUNT_FORMATTERS: Record<Currency, (amount: number) => string> = {
  USD: (amount) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount),

  EUR: (amount) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount),

  CLP: (amount) =>
    new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount),

  BTC: (amount) => `₿${amount.toFixed(8)}`,
}

/**
 * Formats a transaction amount according to currency display rules:
 * - USD/EUR: symbol + 2 decimals (e.g. $1,234.56 / €1,234.56)
 * - CLP: no decimals using es-CL locale (e.g. $1.234)
 * - BTC: ₿ prefix + 8 decimals (e.g. ₿0.00123456)
 * @param amount - numeric amount
 * @param currency - ISO currency code
 * @returns formatted string
 */
export function formatAmount(amount: number, currency: Currency): string {
  return AMOUNT_FORMATTERS[currency](amount)
}

/**
 * Formats an ISO 8601 date string to a human-readable "DD/MM/YYYY HH:mm" format
 * using the user's local timezone via Intl.DateTimeFormat.
 * @param isoString - ISO 8601 date string
 * @returns formatted date string (e.g. "17/03/2026 14:30")
 */
export function formatDate(isoString: string): string {
  const date = new Date(isoString)
  return new Intl.DateTimeFormat('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}
