import { describe, expect, it } from 'vitest'
import { MOCK_TRANSACTIONS } from '../../transactions/data/transactions.mock'
import { filterTransactions, fetchTransactions } from '../../transactions/services/transaction.service'
import type { SortState } from '../../transactions/types/transaction.types'

const NO_SORT: SortState = { column: null, direction: 'desc' }
const SORT_DATE_DESC: SortState = { column: 'date', direction: 'desc' }
const SORT_DATE_ASC: SortState = { column: 'date', direction: 'asc' }
const SORT_AMOUNT_DESC: SortState = { column: 'amount', direction: 'desc' }

// ─── filterTransactions ──────────────────────────────────────────────────────────

describe('filterTransactions', () => {
  it('returns all 400 records with empty filters', () => {
    const result = filterTransactions(MOCK_TRANSACTIONS, {}, NO_SORT)
    expect(result).toHaveLength(400)
  })

  it('filters by type credit', () => {
    const result = filterTransactions(MOCK_TRANSACTIONS, { type: 'credit' }, NO_SORT)
    expect(result.every((tx) => tx.type === 'credit')).toBe(true)
    expect(result.length).toBeGreaterThan(0)
  })

  it('filters by type debit', () => {
    const result = filterTransactions(MOCK_TRANSACTIONS, { type: 'debit' }, NO_SORT)
    expect(result.every((tx) => tx.type === 'debit')).toBe(true)
  })

  it('filters by status failed', () => {
    const result = filterTransactions(MOCK_TRANSACTIONS, { status: 'failed' }, NO_SORT)
    expect(result.every((tx) => tx.status === 'failed')).toBe(true)
  })

  it('filters by currency BTC', () => {
    const result = filterTransactions(MOCK_TRANSACTIONS, { currency: 'BTC' }, NO_SORT)
    expect(result.every((tx) => tx.currency === 'BTC')).toBe(true)
  })

  it('filters by description search (case insensitive)', () => {
    const result = filterTransactions(MOCK_TRANSACTIONS, { search: 'PAGO' }, NO_SORT)
    expect(result.length).toBeGreaterThan(0)
    expect(result.every((tx) => tx.description.toLowerCase().includes('pago'))).toBe(true)
  })

  it('returns empty array when search has no matches', () => {
    const result = filterTransactions(
      MOCK_TRANSACTIONS,
      { search: 'xyzzy_no_match_12345' },
      NO_SORT
    )
    expect(result).toHaveLength(0)
  })

  // ─── Edge case: amountMin > amountMax ─────────────────────────────────────────
  it('returns empty array when amountMin > amountMax (inverted range)', () => {
    const result = filterTransactions(
      MOCK_TRANSACTIONS,
      { amountMin: 999_999, amountMax: 1 },
      NO_SORT
    )
    expect(result).toHaveLength(0)
  })

  // ─── Edge case: dateFrom > dateTo ─────────────────────────────────────────────
  it('returns empty array when dateFrom > dateTo (inverted range)', () => {
    const result = filterTransactions(
      MOCK_TRANSACTIONS,
      { dateFrom: '2026-03-17', dateTo: '2025-01-01' },
      NO_SORT
    )
    expect(result).toHaveLength(0)
  })

  // ─── Edge case: amountMin === amountMax ───────────────────────────────────────
  it('returns exact amount matches when amountMin === amountMax', () => {
    // Find a real amount in the dataset
    const target = MOCK_TRANSACTIONS[0].amount
    const result = filterTransactions(
      MOCK_TRANSACTIONS,
      { amountMin: target, amountMax: target },
      NO_SORT
    )
    expect(result.every((tx) => tx.amount === target)).toBe(true)
  })

  // ─── Sorting ──────────────────────────────────────────────────────────────────
  it('sorts by date descending', () => {
    const result = filterTransactions(MOCK_TRANSACTIONS, {}, SORT_DATE_DESC)
    for (let i = 1; i < result.length; i++) {
      expect(result[i - 1].date >= result[i].date).toBe(true)
    }
  })

  it('sorts by date ascending', () => {
    const result = filterTransactions(MOCK_TRANSACTIONS, {}, SORT_DATE_ASC)
    for (let i = 1; i < result.length; i++) {
      expect(result[i - 1].date <= result[i].date).toBe(true)
    }
  })

  it('sorts by amount descending', () => {
    const result = filterTransactions(MOCK_TRANSACTIONS, {}, SORT_AMOUNT_DESC)
    for (let i = 1; i < result.length; i++) {
      expect(result[i - 1].amount >= result[i].amount).toBe(true)
    }
  })

  // ─── Edge case: empty search string treated same as no search ─────────────────
  it('empty string search returns all records (same as no search)', () => {
    const withEmpty = filterTransactions(MOCK_TRANSACTIONS, { search: '' }, NO_SORT)
    const withUndefined = filterTransactions(MOCK_TRANSACTIONS, {}, NO_SORT)
    expect(withEmpty).toHaveLength(withUndefined.length)
  })
})

// ─── fetchTransactions ───────────────────────────────────────────────────────────

describe('fetchTransactions', () => {
  it('returns correct page slice (page 1, size 10)', async () => {
    const result = await fetchTransactions({
      page: 1,
      pageSize: 10,
      filters: {},
      sort: NO_SORT,
    }).catch(() =>
      fetchTransactions({ page: 1, pageSize: 10, filters: {}, sort: NO_SORT })
    )
    expect(result.data.length).toBeLessThanOrEqual(10)
    expect(result.page).toBe(1)
    expect(result.pageSize).toBe(10)
  })

  it('clamps page to totalPages when page > totalPages', async () => {
    // Request page 9999 — should clamp to last valid page
    const fetchWithRetry = async () => {
      for (let attempt = 0; attempt < 20; attempt++) {
        try {
          return await fetchTransactions({ page: 9999, pageSize: 50, filters: {}, sort: NO_SORT })
        } catch {
          // retry on simulated server error
        }
      }
      throw new Error('All retries failed')
    }
    const result = await fetchWithRetry()
    expect(result.page).toBeLessThanOrEqual(result.totalPages)
    expect(result.data.length).toBeGreaterThan(0)
  })

  it('sort is applied before pagination (not just on current page)', async () => {
    // With sort date asc, page 1 should have the oldest transactions
    const fetchWithRetry = async () => {
      for (let attempt = 0; attempt < 20; attempt++) {
        try {
          return await fetchTransactions({
            page: 1,
            pageSize: 10,
            filters: {},
            sort: SORT_DATE_ASC,
          })
        } catch {
          // retry
        }
      }
      throw new Error('All retries failed')
    }
    const result = await fetchWithRetry()
    // First item should be the oldest date (earliest ISO string)
    const allSorted = filterTransactions(MOCK_TRANSACTIONS, {}, SORT_DATE_ASC)
    expect(result.data[0].id).toBe(allSorted[0].id)
  })
})
