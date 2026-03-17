import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { csvFilename, generateCSV, triggerDownload } from '../utils/csv.utils'
import { getAllTransactions, fetchTransactions } from '../services/transaction.service'
import type { FetchParams, FetchResult, UseTransactionsReturn } from '../types/transaction.types'
import { filterReducer } from './filterReducer'
import { INITIAL_FILTER_STATE, initFromURL, syncStateToURL } from './useUrlFilters'

/**
 * Orchestration hook that encapsulates all transaction fetching,
 * pagination, filtering, URL sync, debounce, retry, and CSV export logic.
 *
 * Re-render audit:
 * - filterState.sort is NOT used as a dep directly (object reference issue);
 *   sort.column and sort.direction primitives are used instead.
 * - FetchParams is built inside the effect to avoid stale closure.
 * - exportCSV deps list individual primitives, not objects.
 *
 * @returns UseTransactionsReturn - result data, loading/error state, dispatch, retry, exportCSV
 */
export function useTransactions(): UseTransactionsReturn {
  // ── 1. Reducer — hydrated from URL params + localStorage on first render ────
  const [filterState, dispatch] = useReducer(filterReducer, INITIAL_FILTER_STATE, initFromURL)

  // ── 2. Fetch state ──────────────────────────────────────────────────────────
  const [result, setResult] = useState<FetchResult | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [exportLoading, setExportLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [retryKey, setRetryKey] = useState(0)
  const [retryCount, setRetryCount] = useState(0)

  // ── 3. Sync FilterState → URL (runs after every state change) ───────────────
  useEffect(() => {
    syncStateToURL(filterState)
  }, [filterState])

  // ── 4. Persist pageSize to localStorage ─────────────────────────────────────
  useEffect(() => {
    localStorage.setItem('txPageSize', String(filterState.pageSize))
  }, [filterState.pageSize])

  // ── 5. Debounce: raw search input → COMMIT_SEARCH after 300ms ───────────────
  useEffect(() => {
    const id = setTimeout(() => {
      dispatch({ type: 'COMMIT_SEARCH', payload: filterState.filters.search })
    }, 300)
    return () => clearTimeout(id)
  }, [filterState.filters.search])

  // ── Destructure sort primitives to avoid object-reference re-renders ────────
  const { column: sortColumn, direction: sortDirection } = filterState.sort

  // ── 6. Fetch effect ─────────────────────────────────────────────────────────
  // Deps: only primitive values to avoid spurious re-runs from object references.
  // filterState.sort replaced by sortColumn + sortDirection.
  useEffect(() => {
    let cancelled = false

    setIsLoading(() => true)
    setError(() => null)

    const params: FetchParams = {
      page: filterState.page,
      pageSize: filterState.pageSize,
      filters: {
        ...filterState.filters,
        search: filterState.debouncedSearch,
      },
      sort: { column: sortColumn, direction: sortDirection },
    }

    fetchTransactions(params)
      .then((res) => {
        if (!cancelled) {
          setResult(() => res)
          setIsLoading(() => false)
          setRetryCount(() => 0)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(() => (err instanceof Error ? err.message : 'UNKNOWN_ERROR'))
          setIsLoading(() => false)
          setRetryCount((prev) => prev + 1)
        }
      })

    return () => {
      cancelled = true
    }
  }, [
    filterState.page,
    filterState.pageSize,
    filterState.debouncedSearch,
    sortColumn,        // primitive — no object reference issue
    sortDirection,     // primitive — no object reference issue
    filterState.filters.dateFrom,
    filterState.filters.dateTo,
    filterState.filters.type,
    filterState.filters.status,
    filterState.filters.currency,
    filterState.filters.amountMin,
    filterState.filters.amountMax,
    retryKey,
  ])

  // ── 7. Retry — bumps retryKey to re-run fetch effect with same params ────────
  const retry = useCallback(() => {
    setRetryKey((prev) => prev + 1)
  }, [])

  // ── 8. CSV Export — fetches all filtered records (no pagination) ─────────────
  // Uses primitive sort values in deps to avoid unnecessary recreation.
  const exportCSV = useCallback(() => {
    setExportLoading(() => true)
    getAllTransactions(
      { ...filterState.filters, search: filterState.debouncedSearch },
      { column: sortColumn, direction: sortDirection }
    )
      .then((transactions) => {
        triggerDownload(generateCSV(transactions), csvFilename())
      })
      .catch((err: unknown) => {
        // Export errors are silent — user can retry via the button
        console.error('CSV export failed:', err)
      })
      .finally(() => {
        setExportLoading(() => false)
      })
  }, [
    filterState.filters,
    filterState.debouncedSearch,
    sortColumn,
    sortDirection,
  ])

  // ── 9. Memoized display result — avoids new object creation on every render ──
  const displayResult = useMemo(
    () => result ?? { data: [], total: 0, page: 1, pageSize: filterState.pageSize, totalPages: 0 },
    [result, filterState.pageSize]
  )

  return { result, displayResult, isLoading, exportLoading, error, retryCount, filterState, dispatch, retry, exportCSV }
}
