import {
  CSV_HEADERS,
  STATUS_LABELS,
  TYPE_LABELS,
} from '../constants/transaction.constants'
import type { Transaction } from '../types/transaction.types'

// ─── RFC 4180 escaping ──────────────────────────────────────────────────────────

const FORMULA_INJECTION_CHARS = /^[=@+\-]/

/**
 * Escapes a CSV field value per RFC 4180:
 * - Wraps in double-quotes if the value contains commas, double-quotes, or newlines
 * - Doubles any inner double-quote characters
 * - Prefixes formula-injection characters (=, @, +, -) with a single quote
 *   to prevent spreadsheet applications from executing injected formulas
 * @param value - raw field value
 * @returns safely escaped CSV field string
 */
function escapeCSVField(value: string | number): string {
  const str = String(value)
  const safe = FORMULA_INJECTION_CHARS.test(str) ? `'${str}` : str
  const needsQuoting = /[,"\n\r]/.test(safe)
  return needsQuoting ? `"${safe.replace(/"/g, '""')}"` : safe
}

/**
 * Converts a single Transaction into a CSV row array (values only, no headers).
 * Amount is a plain number; currency is a separate column.
 * @param tx - Transaction record
 * @returns array of CSV field values
 */
function transactionToRow(tx: Transaction): (string | number)[] {
  return [
    tx.date,
    tx.description,
    TYPE_LABELS[tx.type] ?? tx.type,
    STATUS_LABELS[tx.status] ?? tx.status,
    tx.amount,
    tx.currency,
    tx.accountOrigin,
    tx.accountDestination,
  ]
}

/**
 * Generates a complete CSV string from a list of transactions.
 * - First line: Spanish column headers
 * - Subsequent lines: one row per transaction
 * - RFC 4180 compliant field escaping
 * - Amount is a raw number; currency is a separate column
 * @param transactions - filtered transaction list to export
 * @returns CSV file contents as a string
 */
export function generateCSV(transactions: readonly Transaction[]): string {
  const headerRow = CSV_HEADERS.map(escapeCSVField).join(',')
  const dataRows = transactions.map((tx) =>
    transactionToRow(tx).map(escapeCSVField).join(',')
  )
  return [headerRow, ...dataRows].join('\r\n')
}

/**
 * Returns the export filename with today's date.
 * Format: movimientos-YYYY-MM-DD.csv
 * @returns filename string
 */
export function csvFilename(): string {
  const today = new Date().toISOString().slice(0, 10)
  return `movimientos-${today}.csv`
}

/**
 * Triggers a browser download of the given CSV content.
 * Creates a Blob, generates an object URL, programmatically clicks an anchor,
 * then revokes the URL to free memory.
 * @param csvContent - CSV string to download
 * @param filename - desired filename for the download
 */
export function triggerDownload(csvContent: string, filename: string): void {
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.style.display = 'none'
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}
