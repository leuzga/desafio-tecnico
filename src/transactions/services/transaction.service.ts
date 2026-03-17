import { MOCK_TRANSACTIONS } from '../data/transactions.mock'
import type {
  FetchParams,
  FetchResult,
  SortState,
  Transaction,
  TransactionFilters,
} from '../types/transaction.types'

// ─── Filter logic ───────────────────────────────────────────────────────────────

/**
 * Normalizes a string by removing diacritics (accents/tildes).
 * Pure function - does not mutate input.
 * @param text - string to normalize
 * @returns normalized string without diacritics
 */
function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

/**
 * Returns true if the transaction date falls within the given range.
 * @param date - ISO 8601 date string
 * @param dateFrom - optional lower bound "YYYY-MM-DD"
 * @param dateTo - optional upper bound "YYYY-MM-DD"
 */
function matchesDateRange(date: string, dateFrom?: string, dateTo?: string): boolean {
  const txDate = date.slice(0, 10) // "YYYY-MM-DD"
  if (dateFrom && txDate < dateFrom) return false
  if (dateTo && txDate > dateTo) return false
  return true
}

/**
 * Applies all filter criteria and sort to a list of transactions.
 * Pure function — does not mutate input.
 * @param transactions - full dataset to filter
 * @param filters - active filter criteria (search must already be debounced)
 * @param sort - current sort configuration
 * @returns filtered and sorted transaction array
 */
export function filterTransactions(
  transactions: readonly Transaction[],
  filters: TransactionFilters,
  sort: SortState
): readonly Transaction[] {
  const { dateFrom, dateTo, type, status, currency, amountMin, amountMax, search } = filters

  const filtered = transactions.filter((tx) => {
    if (!matchesDateRange(tx.date, dateFrom, dateTo)) return false
    if (type && tx.type !== type) return false
    if (status && tx.status !== status) return false
    if (currency && tx.currency !== currency) return false
    if (amountMin !== undefined && tx.amount < amountMin) return false
    if (amountMax !== undefined && tx.amount > amountMax) return false
    if (search) {
      const needle = normalizeText(search.toLowerCase())
      const description = normalizeText(tx.description.toLowerCase())
      if (!description.includes(needle)) return false
    }
    return true
  })

  return sortTransactions(filtered, sort)
}

// ─── Sort logic ─────────────────────────────────────────────────────────────────

type SortComparator = (a: Transaction, b: Transaction) => number

const SORT_COMPARATORS: Record<string, SortComparator> = {
  date: (a, b) => a.date.localeCompare(b.date),
  amount: (a, b) => a.amount - b.amount,
}

/**
 * Sorts a transaction list by the given sort state.
 * Returns original array if no column is selected.
 * @param transactions - list to sort (will be shallow-copied)
 * @param sort - sort column and direction
 * @returns new sorted array
 */
function sortTransactions(
  transactions: readonly Transaction[],
  sort: SortState
): readonly Transaction[] {
  if (!sort.column) return transactions

  const comparator = SORT_COMPARATORS[sort.column]
  if (!comparator) return transactions

  const sorted = [...transactions].sort(comparator)
  return sort.direction === 'asc' ? sorted : sorted.reverse()
}

// ─── Simulated server ───────────────────────────────────────────────────────────

const SIMULATED_DELAY_MS = 600
const ERROR_RATE = 0.1

/**
 * Wraps a value in a delayed Promise, simulating server latency.
 * Has a 10% chance of rejecting with Error('SERVER_ERROR').
 * @param value - resolved value
 * @returns Promise resolving after SIMULATED_DELAY_MS
 */
function simulateServerDelay<T>(value: T): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < ERROR_RATE) {
        reject(new Error('SERVER_ERROR'))
      } else {
        resolve(value)
      }
    }, SIMULATED_DELAY_MS)
  })
}

/**
 * Simulates a paginated server fetch.
 * Applies filters, sorts, slices by page, and returns a FetchResult.
 * Rejects ~10% of the time to simulate server errors.
 * @param params - page, pageSize, and filters (filters.search = debounced value)
 * @returns Promise<FetchResult>
 */
export function fetchTransactions(params: FetchParams): Promise<FetchResult> {
  const { page, pageSize, filters, sort } = params

  const filtered = filterTransactions(MOCK_TRANSACTIONS, filters, sort)

  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * pageSize
  const data = filtered.slice(start, start + pageSize)

  const result: FetchResult = {
    data,
    total,
    page: safePage,
    pageSize,
    totalPages,
  }

  return simulateServerDelay(result)
}

/**
 * Fetches ALL transactions matching the given filters (no pagination).
 * Used exclusively for CSV export.
 * Also subject to simulated server delay and 10% error rate.
 * @param filters - active filter criteria (search must already be debounced)
 * @param sort - current sort configuration
 * @returns Promise<readonly Transaction[]>
 */
export function getAllTransactions(
  filters: TransactionFilters,
  sort: SortState
): Promise<readonly Transaction[]> {
  const filtered = filterTransactions(MOCK_TRANSACTIONS, filters, sort)
  return simulateServerDelay(filtered)
}
