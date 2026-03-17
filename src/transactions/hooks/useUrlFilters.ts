import type { Currency, FilterState, PageSize, SortColumn, SortDirection, TransactionStatus, TransactionType } from '../types/transaction.types'

// ─── Initial state ──────────────────────────────────────────────────────────────

export const INITIAL_FILTER_STATE: FilterState = {
  filters: {},
  page: 1,
  pageSize: 10,
  sort: { column: null, direction: 'desc' },
  debouncedSearch: '',
}

// ─── Validation helpers ─────────────────────────────────────────────────────────

const VALID_CURRENCIES = new Set<Currency>(['USD', 'EUR', 'CLP', 'BTC'])
const VALID_TYPES = new Set<TransactionType>(['credit', 'debit'])
const VALID_STATUSES = new Set<TransactionStatus>(['completed', 'pending', 'failed'])
const VALID_PAGE_SIZES = new Set<PageSize>([10, 25, 50])
const VALID_SORT_DIRS = new Set<SortDirection>(['asc', 'desc'])
const VALID_SORT_COLS = new Set<SortColumn>(['date', 'amount'])

/** ISO date pattern: YYYY-MM-DD */
const ISO_DATE_RE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/

/** Maximum allowed characters for the free-text search param (DoS guard) */
const SEARCH_MAX_LENGTH = 200

/**
 * Parses a URL param string and returns it if it belongs to a valid set,
 * otherwise returns undefined.
 * @param value - raw URL param string or null
 * @param valid - set of accepted values
 * @returns typed value or undefined
 */
function parseEnum<T>(value: string | null, valid: Set<T>): T | undefined {
  return value !== null && valid.has(value as T) ? (value as T) : undefined
}

/**
 * Parses a URL param string as a positive number.
 * Returns undefined if the value is not a valid finite non-negative number.
 * @param value - raw URL param string or null
 * @returns number ≥ 0 or undefined
 */
function parsePositiveNumber(value: string | null): number | undefined {
  if (value === null) return undefined
  const num = Number(value)
  return isFinite(num) && num >= 0 ? num : undefined
}

/**
 * Parses a URL param string as a page number (integer ≥ 1).
 * Falls back to 1 for any invalid value.
 * @param value - raw URL param string or null
 * @returns integer ≥ 1
 */
function parsePage(value: string | null): number {
  const num = parseInt(value ?? '1', 10)
  return isFinite(num) && num >= 1 ? num : 1
}

/**
 * Parses a string value as a PageSize (10 | 25 | 50).
 * Converts the string to a number before checking the valid set,
 * since localStorage and URLSearchParams always return strings.
 * parseEnum<PageSize> cannot be used here because it compares strings to a numeric Set.
 * @param value - raw string (from URL param or localStorage) or null
 * @returns valid PageSize or undefined
 */
function parsePageSize(value: string | null): PageSize | undefined {
  if (value === null) return undefined
  const num = Number(value) as PageSize
  return VALID_PAGE_SIZES.has(num) ? num : undefined
}

/**
 * Validates and returns a date string if it matches ISO 8601 (YYYY-MM-DD) format.
 * Rejects non-date strings to prevent incorrect string comparisons in filter logic.
 * @param value - raw URL param string or null
 * @returns ISO date string or undefined
 */
function parseISODate(value: string | null): string | undefined {
  if (value === null) return undefined
  return ISO_DATE_RE.test(value) ? value : undefined
}

/**
 * Sanitizes a free-text search parameter:
 * - Trims whitespace
 * - Enforces SEARCH_MAX_LENGTH limit (DoS guard)
 * - Returns undefined for empty strings (consistent with filters.search semantics)
 * @param value - raw URL param string or null
 * @returns trimmed string or undefined
 */
function parseSearch(value: string | null): string | undefined {
  if (value === null) return undefined
  const trimmed = value.trim().slice(0, SEARCH_MAX_LENGTH)
  return trimmed.length > 0 ? trimmed : undefined
}

// ─── URL ↔ FilterState bridge ───────────────────────────────────────────────────

/**
 * Reads URL query params and localStorage to hydrate the initial FilterState.
 * URL params take precedence over localStorage.
 * All params are validated before use (enums, numbers, dates, search length).
 * Intended as the initializer function for useReducer.
 * @param _initial - ignored; required by useReducer initializer signature
 * @returns hydrated and validated FilterState
 */
export function initFromURL(_initial: FilterState): FilterState {
  const params = new URLSearchParams(window.location.search)

  // localStorage pageSize as fallback (URL overrides it below)
  // Must use parsePageSize (not parseEnum) — localStorage/URL return strings, Set contains numbers
  const storedPageSize = parsePageSize(localStorage.getItem('txPageSize'))
  const pageSizeParam = parsePageSize(params.get('pageSize'))
  const pageSize = pageSizeParam ?? storedPageSize ?? INITIAL_FILTER_STATE.pageSize

  // search normalized: undefined = no search (never empty string in filters)
  const search = parseSearch(params.get('search'))

  return {
    filters: {
      dateFrom: parseISODate(params.get('dateFrom')),
      dateTo: parseISODate(params.get('dateTo')),
      type: parseEnum<TransactionType>(params.get('type'), VALID_TYPES),
      status: parseEnum<TransactionStatus>(params.get('status'), VALID_STATUSES),
      currency: parseEnum<Currency>(params.get('currency'), VALID_CURRENCIES),
      amountMin: parsePositiveNumber(params.get('amountMin')),
      amountMax: parsePositiveNumber(params.get('amountMax')),
      search,
    },
    page: parsePage(params.get('page')),
    pageSize,
    sort: {
      column: parseEnum<SortColumn>(params.get('sortCol'), VALID_SORT_COLS) ?? null,
      direction: parseEnum<SortDirection>(params.get('sortDir'), VALID_SORT_DIRS) ?? 'desc',
    },
    // debouncedSearch mirrors filters.search — both undefined or same non-empty string
    debouncedSearch: search ?? '',
  }
}

/**
 * Serializes the current FilterState into a URLSearchParams object.
 * Default/empty values are omitted to keep URLs clean.
 * @param state - current FilterState
 * @returns URLSearchParams with active filter values
 */
export function serializeFiltersToURL(state: FilterState): URLSearchParams {
  const params = new URLSearchParams()
  const { filters, page, pageSize, sort, debouncedSearch } = state

  if (filters.dateFrom) params.set('dateFrom', filters.dateFrom)
  if (filters.dateTo) params.set('dateTo', filters.dateTo)
  if (filters.type) params.set('type', filters.type)
  if (filters.status) params.set('status', filters.status)
  if (filters.currency) params.set('currency', filters.currency)
  if (filters.amountMin !== undefined) params.set('amountMin', String(filters.amountMin))
  if (filters.amountMax !== undefined) params.set('amountMax', String(filters.amountMax))
  if (debouncedSearch) params.set('search', debouncedSearch)
  if (page > 1) params.set('page', String(page))
  if (pageSize !== 10) params.set('pageSize', String(pageSize))
  if (sort.column) params.set('sortCol', sort.column)
  if (sort.direction !== 'desc') params.set('sortDir', sort.direction)

  return params
}

/**
 * Pushes the current FilterState into the browser URL without a page reload.
 * Uses replaceState to avoid polluting browser history.
 * @param state - current FilterState
 */
export function syncStateToURL(state: FilterState): void {
  const params = serializeFiltersToURL(state)
  const search = params.toString()
  const newURL = search ? `?${search}` : window.location.pathname
  window.history.replaceState(null, '', newURL)
}
