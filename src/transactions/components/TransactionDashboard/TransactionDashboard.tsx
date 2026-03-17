import { useCallback } from 'react'
import { DASHBOARD_TEXT, FILTER_LABELS, MAX_RETRY_COUNT, ERROR_STATE_TEXT } from '../../constants/transaction.constants'
import { useTransactions } from '../../hooks/useTransactions'
import { EmptyState } from '../EmptyState/EmptyState'
import { ErrorState } from '../ErrorState/ErrorState'
import { FilterChips } from '../FilterChips/FilterChips'
import { Pagination } from '../Pagination/Pagination'
import { TransactionFilters } from '../TransactionFilters/TransactionFilters'
import { TransactionTable } from '../TransactionTable/TransactionTable'
import './TransactionDashboard.css'

/**
 * Root dashboard component for the transaction history module.
 * Calls useTransactions() and orchestrates all child states:
 * loading (skeleton), error, empty, and data.
 * displayResult (memoized) is used instead of local object creation to avoid re-renders.
 */
export function TransactionDashboard() {
  const {
    result,
    displayResult,
    isLoading,
    exportLoading,
    error,
    retryCount,
    filterState,
    dispatch,
    retry,
    exportCSV,
  } = useTransactions()

  const showError = !isLoading && error !== null
  const showEmpty = !isLoading && !error && result !== null && result.data.length === 0
  const maxRetriesReached = retryCount >= MAX_RETRY_COUNT

  const handleClearFilters = useCallback(
    () => dispatch({ type: 'CLEAR_FILTERS' }),
    [dispatch]
  )

  const exportBtnLabel = exportLoading
    ? FILTER_LABELS.EXPORT_CSV_LOADING
    : FILTER_LABELS.EXPORT_CSV

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title">{DASHBOARD_TEXT.TITLE}</h1>
        <button
          className="dashboard-export-btn"
          onClick={exportCSV}
          disabled={isLoading || showError || exportLoading}
          aria-busy={exportLoading}
        >
          {exportBtnLabel}
        </button>
      </div>

      <TransactionFilters filterState={filterState} dispatch={dispatch} />
      <FilterChips filterState={filterState} dispatch={dispatch} />

      <div className="dashboard-table-area">
        {showError ? (
          <ErrorState
            errorCode={error}
            onRetry={maxRetriesReached ? undefined : retry}
            maxRetriesReached={maxRetriesReached}
          />
        ) : showEmpty ? (
          <EmptyState onClear={handleClearFilters} />
        ) : (
          <>
            <TransactionTable
              result={displayResult}
              sort={filterState.sort}
              isLoading={isLoading}
              dispatch={dispatch}
            />
            {result !== null && (
              <Pagination result={result} dispatch={dispatch} />
            )}
          </>
        )}
      </div>
    </div>
  )
}
