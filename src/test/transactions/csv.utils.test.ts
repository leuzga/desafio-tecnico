import { describe, expect, it } from 'vitest'
import { CSV_HEADERS } from '../../transactions/constants/transaction.constants'
import type { Transaction } from '../../transactions/types/transaction.types'
import { csvFilename, generateCSV } from '../../transactions/utils/csv.utils'

const MOCK_TX: Transaction = {
  id: 'txn-0001',
  date: '2026-03-17T12:00:00.000Z',
  description: 'Transferencia a proveedor',
  type: 'debit',
  status: 'completed',
  amount: 1500.5,
  currency: 'USD',
  accountOrigin: 'CL00000000000000007919',
  accountDestination: 'CL00000000000000015838',
}

const TX_WITH_COMMA: Transaction = {
  ...MOCK_TX,
  id: 'txn-0002',
  description: 'Pago, con coma',
}

const TX_WITH_QUOTES: Transaction = {
  ...MOCK_TX,
  id: 'txn-0003',
  description: 'Descripción "entre comillas"',
}

describe('generateCSV', () => {
  it('starts with the Spanish headers', () => {
    const csv = generateCSV([MOCK_TX])
    const firstLine = csv.split('\r\n')[0]
    expect(firstLine).toBe(CSV_HEADERS.join(','))
  })

  it('has the correct number of rows (header + data rows)', () => {
    const csv = generateCSV([MOCK_TX, MOCK_TX])
    const lines = csv.split('\r\n')
    expect(lines).toHaveLength(3) // 1 header + 2 data rows
  })

  it('returns only the header row for an empty list', () => {
    const csv = generateCSV([])
    const lines = csv.split('\r\n')
    expect(lines).toHaveLength(1)
  })

  it('includes the raw numeric amount (no currency symbol)', () => {
    const csv = generateCSV([MOCK_TX])
    const dataLine = csv.split('\r\n')[1]
    expect(dataLine).toContain('1500.5')
    expect(dataLine).not.toContain('$')
  })

  it('includes the currency code in a separate column', () => {
    const csv = generateCSV([MOCK_TX])
    const dataLine = csv.split('\r\n')[1]
    expect(dataLine).toContain('USD')
  })

  it('wraps fields containing commas in double quotes', () => {
    const csv = generateCSV([TX_WITH_COMMA])
    expect(csv).toContain('"Pago, con coma"')
  })

  it('escapes inner double quotes by doubling them (RFC 4180)', () => {
    const csv = generateCSV([TX_WITH_QUOTES])
    expect(csv).toContain('"Descripción ""entre comillas"""')
  })

  it('includes account origin and destination', () => {
    const csv = generateCSV([MOCK_TX])
    expect(csv).toContain(MOCK_TX.accountOrigin)
    expect(csv).toContain(MOCK_TX.accountDestination)
  })

  it('prefixes formula-injection characters (=) with a single quote', () => {
    const tx: Transaction = { ...MOCK_TX, description: '=SUM(A1:A10)' }
    const csv = generateCSV([tx])
    expect(csv).toContain("'=SUM(A1:A10)")
    expect(csv).not.toContain(',=SUM(')
  })

  it('prefixes formula-injection characters (@) with a single quote', () => {
    const tx: Transaction = { ...MOCK_TX, description: '@malicious' }
    const csv = generateCSV([tx])
    expect(csv).toContain("'@malicious")
  })

  it('prefixes formula-injection characters (+) with a single quote', () => {
    const tx: Transaction = { ...MOCK_TX, description: '+cmd|...' }
    const csv = generateCSV([tx])
    expect(csv).toContain("'+cmd|...")
  })

  it('prefixes formula-injection characters (-) with a single quote', () => {
    const tx: Transaction = { ...MOCK_TX, description: '-2+3' }
    const csv = generateCSV([tx])
    expect(csv).toContain("'-2+3")
  })

  it('does not prefix normal descriptions', () => {
    const csv = generateCSV([MOCK_TX])
    expect(csv).not.toContain("'Transferencia")
  })
})

describe('csvFilename', () => {
  it('starts with "movimientos-"', () => {
    expect(csvFilename()).toMatch(/^movimientos-/)
  })

  it('ends with ".csv"', () => {
    expect(csvFilename()).toMatch(/\.csv$/)
  })

  it('includes a date in YYYY-MM-DD format', () => {
    expect(csvFilename()).toMatch(/movimientos-\d{4}-\d{2}-\d{2}\.csv/)
  })
})
