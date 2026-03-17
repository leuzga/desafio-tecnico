// ─── Domain primitives ─────────────────────────────────────────────────────────

export type Currency = 'USD' | 'EUR' | 'CLP' | 'BTC'
export type TransactionType = 'credit' | 'debit'
export type TransactionStatus = 'completed' | 'pending' | 'failed'
export type PageSize = 10 | 25 | 50
export type SortColumn = 'date' | 'amount'
export type SortDirection = 'asc' | 'desc'

// ─── Domain entity ──────────────────────────────────────────────────────────────

/**
 * Represents a single bank transaction
 */
export interface Transaction {
  readonly id: string
  readonly date: string               // ISO 8601
  readonly description: string
  readonly type: TransactionType
  readonly status: TransactionStatus
  readonly amount: number
  readonly currency: Currency
  readonly accountOrigin: string
  readonly accountDestination: string
}

// ─── Service / fetch layer ──────────────────────────────────────────────────────

/**
 * Filter criteria applied on the server side
 */
export interface TransactionFilters {
  dateFrom?: string                   // "YYYY-MM-DD"
  dateTo?: string                     // "YYYY-MM-DD"
  type?: TransactionType
  status?: TransactionStatus
  currency?: Currency
  amountMin?: number
  amountMax?: number
  search?: string                     // matches description (debounced before reaching service)
}

/**
 * Parameters sent to fetchTransactions
 * filters.search must already be the debounced value
 */
export interface FetchParams {
  readonly page: number
  readonly pageSize: PageSize
  readonly filters: TransactionFilters
  readonly sort: SortState
}

/**
 * Response shape from fetchTransactions
 */
export interface FetchResult {
  readonly data: readonly Transaction[]
  readonly total: number
  readonly page: number
  readonly pageSize: PageSize
  readonly totalPages: number
}

// ─── Sorting ────────────────────────────────────────────────────────────────────

export interface SortState {
  readonly column: SortColumn | null
  readonly direction: SortDirection
}

// ─── Reducer state ──────────────────────────────────────────────────────────────

/**
 * Full state managed by filterReducer inside useTransactions
 */
export interface FilterState {
  readonly filters: TransactionFilters  // filters.search = raw input (pre-debounce)
  readonly page: number
  readonly pageSize: PageSize
  readonly sort: SortState
  readonly debouncedSearch: string      // committed after 300ms debounce
}

// ─── FilterAction union ─────────────────────────────────────────────────────────

export type FilterAction =
  | { type: 'SET_DATE_FROM';  payload: string | undefined }
  | { type: 'SET_DATE_TO';    payload: string | undefined }
  | { type: 'SET_TYPE';       payload: TransactionType | undefined }
  | { type: 'SET_STATUS';     payload: TransactionStatus | undefined }
  | { type: 'SET_CURRENCY';   payload: Currency | undefined }
  | { type: 'SET_AMOUNT_MIN'; payload: number | undefined }
  | { type: 'SET_AMOUNT_MAX'; payload: number | undefined }
  | { type: 'SET_SEARCH';     payload: string | undefined }  // raw keystroke
  | { type: 'COMMIT_SEARCH';  payload: string | undefined }  // fires after 300ms
  | { type: 'SET_PAGE';       payload: number }
  | { type: 'SET_PAGE_SIZE';  payload: PageSize }
  | { type: 'SET_SORT';       payload: SortState }
  | { type: 'CLEAR_FILTERS' }

// ─── Hook return ────────────────────────────────────────────────────────────────

/**
 * Public API of the useTransactions hook
 */
export interface UseTransactionsReturn {
  readonly result: FetchResult | null
  /** Memoized display result — never null; uses empty stub during initial load */
  readonly displayResult: FetchResult
  readonly isLoading: boolean
  readonly exportLoading: boolean
  readonly error: string | null
  /** Number of consecutive fetch retry attempts (resets on success or filter change) */
  readonly retryCount: number
  readonly filterState: FilterState
  readonly dispatch: React.Dispatch<FilterAction>
  readonly retry: () => void
  readonly exportCSV: () => void
}

// ─── CSV ────────────────────────────────────────────────────────────────────────

/**
 * Shape of a single CSV row (Spanish field names per spec)
 */
export interface CSVRow {
  readonly fecha: string
  readonly descripcion: string
  readonly tipo: string
  readonly estado: string
  readonly monto: number
  readonly moneda: Currency
  readonly cuentaOrigen: string
  readonly cuentaDestino: string
}
