import type { Currency, Transaction, TransactionStatus, TransactionType } from '../types/transaction.types'

// ─── Seed data pools ────────────────────────────────────────────────────────────

const DESCRIPTIONS: readonly string[] = [
  'Transferencia a proveedor',
  'Pago de salario',
  'Compra en línea - Amazon',
  'Retiro en cajero automático',
  'Pago de servicios básicos',
  'Transferencia internacional',
  'Depósito en efectivo',
  'Pago de arriendo',
  'Compra supermercado',
  'Pago de seguro médico',
  'Transferencia entre cuentas propias',
  'Pago de préstamo bancario',
  'Inversión en fondos mutuos',
  'Comisión por transacción',
  'Reembolso de compra',
  'Pago de tarjeta de crédito',
  'Transferencia SEPA',
  'Compra de criptomoneda',
  'Pago de impuestos',
  'Dividendos recibidos',
  'Pago de suscripción mensual',
  'Transferencia urgente',
  'Pago de honorarios profesionales',
  'Depósito de nómina',
]

const CURRENCIES: readonly Currency[] = ['USD', 'EUR', 'CLP', 'BTC']
const TYPES: readonly TransactionType[] = ['credit', 'debit']
const STATUSES: readonly TransactionStatus[] = ['completed', 'pending', 'failed']

// ─── Amount ranges by currency ──────────────────────────────────────────────────

const AMOUNT_RANGES: Record<Currency, { min: number; max: number }> = {
  USD: { min: 1,      max: 50_000 },
  EUR: { min: 1,      max: 50_000 },
  CLP: { min: 10_000, max: 5_000_000 },
  BTC: { min: 0.00001, max: 2.0 },
}

// ─── Deterministic helpers ──────────────────────────────────────────────────────

/**
 * Generates a pseudo-random number in [min, max] deterministically from seed
 * @param seed - integer seed value
 * @param min - minimum value
 * @param max - maximum value
 * @returns number in [min, max]
 */
function seededValue(seed: number, min: number, max: number): number {
  const hash = ((seed * 1664525 + 1013904223) & 0xffffffff) >>> 0
  const normalized = hash / 0xffffffff
  return min + normalized * (max - min)
}

/**
 * Formats a Date to ISO 8601 string (YYYY-MM-DDTHH:mm:ss.sssZ)
 * @param date - Date object
 * @returns ISO 8601 string
 */
function toISO(date: Date): string {
  return date.toISOString()
}

/**
 * Generates a Chilean-style account number deterministically
 * @param index - record index
 * @param offset - secondary offset for destination accounts
 * @returns account number string
 */
function generateAccount(index: number, offset: number): string {
  const raw = ((index + 1) * 7919 + offset * 3571) % 99_999_999_999_999_999_999
  return `CL${String(raw).padStart(20, '0')}`
}

// ─── Mock data generation ───────────────────────────────────────────────────────

const TOTAL_RECORDS = 400
// Spread dates from today back ~18 months (540 days)
const NOW = new Date('2026-03-17T12:00:00.000Z')
const STEP_MS = (540 * 24 * 60 * 60 * 1000) / TOTAL_RECORDS

/**
 * Generates 400 deterministic Transaction records covering all currencies,
 * types, statuses, date ranges, and amount ranges.
 */
function generateMockTransactions(): readonly Transaction[] {
  const records: Transaction[] = []

  for (let i = 0; i < TOTAL_RECORDS; i++) {
    const currency = CURRENCIES[i % CURRENCIES.length]
    const type = TYPES[i % TYPES.length]
    // Distribute statuses: mostly completed, some pending/failed
    const statusIndex = i % 10 < 6 ? 0 : i % 10 < 8 ? 1 : 2
    const status = STATUSES[statusIndex]
    const description = DESCRIPTIONS[i % DESCRIPTIONS.length]

    const { min, max } = AMOUNT_RANGES[currency]
    const amount = parseFloat(seededValue(i * 13 + 7, min, max).toFixed(
      currency === 'BTC' ? 8 : currency === 'CLP' ? 0 : 2
    ))

    const dateMs = NOW.getTime() - i * STEP_MS
    const date = toISO(new Date(dateMs))

    const record: Transaction = {
      id: `txn-${String(i).padStart(4, '0')}`,
      date,
      description,
      type,
      status,
      amount,
      currency,
      accountOrigin: generateAccount(i, 0),
      accountDestination: generateAccount(i, 1),
    }

    records.push(record)
  }

  return records
}

export const MOCK_TRANSACTIONS: readonly Transaction[] = generateMockTransactions()
