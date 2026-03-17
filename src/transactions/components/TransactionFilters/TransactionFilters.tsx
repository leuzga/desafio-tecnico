import { useCallback } from 'react'
import {
  FILTER_LABELS,
  FILTER_OPTIONS,
  STATUS_LABELS,
  TYPE_LABELS,
} from '../../constants/transaction.constants'
import type {
  Currency,
  FilterAction,
  FilterState,
  TransactionStatus,
  TransactionType,
} from '../../types/transaction.types'
import './TransactionFilters.css'

interface TransactionFiltersProps {
  filterState: FilterState
  dispatch: React.Dispatch<FilterAction>
}

/**
 * Filter bar for the transactions table.
 * All inputs are controlled and dispatch FilterActions directly.
 * Search input fires SET_SEARCH on every keystroke; debounce is handled in the hook.
 * All handlers are wrapped in useCallback to prevent unnecessary recreation on re-renders.
 */
export function TransactionFilters({ filterState, dispatch }: TransactionFiltersProps) {
  const { filters } = filterState

  const handleDateFrom = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) =>
      dispatch({ type: 'SET_DATE_FROM', payload: e.target.value || undefined }),
    [dispatch]
  )

  const handleDateTo = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) =>
      dispatch({ type: 'SET_DATE_TO', payload: e.target.value || undefined }),
    [dispatch]
  )

  const handleType = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) =>
      dispatch({ type: 'SET_TYPE', payload: (e.target.value as TransactionType) || undefined }),
    [dispatch]
  )

  const handleStatus = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) =>
      dispatch({ type: 'SET_STATUS', payload: (e.target.value as TransactionStatus) || undefined }),
    [dispatch]
  )

  const handleCurrency = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) =>
      dispatch({ type: 'SET_CURRENCY', payload: (e.target.value as Currency) || undefined }),
    [dispatch]
  )

  const handleAmountMin = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value === '' ? undefined : Number(e.target.value)
      dispatch({ type: 'SET_AMOUNT_MIN', payload: value })
    },
    [dispatch]
  )

  const handleAmountMax = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value === '' ? undefined : Number(e.target.value)
      dispatch({ type: 'SET_AMOUNT_MAX', payload: value })
    },
    [dispatch]
  )

  const handleSearch = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) =>
      dispatch({ type: 'SET_SEARCH', payload: e.target.value || undefined }),
    [dispatch]
  )

  const handleClear = useCallback(
    () => dispatch({ type: 'CLEAR_FILTERS' }),
    [dispatch]
  )

  // ─── Validation flags (edge cases) ─────────────────────────────────────────
  const amountRangeInvalid =
    filters.amountMin !== undefined &&
    filters.amountMax !== undefined &&
    filters.amountMin > filters.amountMax

  const dateRangeInvalid =
    !!filters.dateFrom &&
    !!filters.dateTo &&
    filters.dateFrom > filters.dateTo

  return (
    <div className="filters-container">
      <div className="filters-grid">
        {/* Date from */}
        <div className="filter-group">
          <label htmlFor="filter-date-from" className="filter-label">{FILTER_LABELS.DATE_FROM}</label>
          <input
            id="filter-date-from"
            type="date"
            className={`filter-input${dateRangeInvalid ? ' filter-input--invalid' : ''}`}
            value={filters.dateFrom ?? ''}
            onChange={handleDateFrom}
          />
        </div>

        {/* Date to */}
        <div className="filter-group">
          <label htmlFor="filter-date-to" className="filter-label">{FILTER_LABELS.DATE_TO}</label>
          <input
            id="filter-date-to"
            type="date"
            className={`filter-input${dateRangeInvalid ? ' filter-input--invalid' : ''}`}
            value={filters.dateTo ?? ''}
            onChange={handleDateTo}
          />
          {dateRangeInvalid && (
            <span className="filter-error">{FILTER_LABELS.DATE_RANGE_ERROR}</span>
          )}
        </div>

        {/* Type */}
        <div className="filter-group">
          <label htmlFor="filter-type" className="filter-label">{FILTER_LABELS.TYPE}</label>
          <select
            id="filter-type"
            className="filter-input"
            value={filters.type ?? ''}
            onChange={handleType}
          >
            <option value="">{FILTER_OPTIONS.ALL_TYPES}</option>
            <option value="credit">{TYPE_LABELS['credit']}</option>
            <option value="debit">{TYPE_LABELS['debit']}</option>
          </select>
        </div>

        {/* Status */}
        <div className="filter-group">
          <label htmlFor="filter-status" className="filter-label">{FILTER_LABELS.STATUS}</label>
          <select
            id="filter-status"
            className="filter-input"
            value={filters.status ?? ''}
            onChange={handleStatus}
          >
            <option value="">{FILTER_OPTIONS.ALL_STATUSES}</option>
            <option value="completed">{STATUS_LABELS['completed']}</option>
            <option value="pending">{STATUS_LABELS['pending']}</option>
            <option value="failed">{STATUS_LABELS['failed']}</option>
          </select>
        </div>

        {/* Currency */}
        <div className="filter-group">
          <label htmlFor="filter-currency" className="filter-label">{FILTER_LABELS.CURRENCY}</label>
          <select
            id="filter-currency"
            className="filter-input"
            value={filters.currency ?? ''}
            onChange={handleCurrency}
          >
            <option value="">{FILTER_OPTIONS.ALL_CURRENCIES}</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="CLP">CLP</option>
            <option value="BTC">BTC</option>
          </select>
        </div>

        {/* Amount min */}
        <div className="filter-group">
          <label htmlFor="filter-amount-min" className="filter-label">{FILTER_LABELS.AMOUNT_MIN}</label>
          <input
            id="filter-amount-min"
            type="number"
            className={`filter-input${amountRangeInvalid ? ' filter-input--invalid' : ''}`}
            placeholder={FILTER_OPTIONS.AMOUNT_MIN_PLACEHOLDER}
            value={filters.amountMin ?? ''}
            min={0}
            onChange={handleAmountMin}
          />
        </div>

        {/* Amount max */}
        <div className="filter-group">
          <label htmlFor="filter-amount-max" className="filter-label">{FILTER_LABELS.AMOUNT_MAX}</label>
          <input
            id="filter-amount-max"
            type="number"
            className={`filter-input${amountRangeInvalid ? ' filter-input--invalid' : ''}`}
            placeholder={FILTER_OPTIONS.AMOUNT_MAX_PLACEHOLDER}
            value={filters.amountMax ?? ''}
            min={0}
            onChange={handleAmountMax}
          />
          {amountRangeInvalid && (
            <span className="filter-error">{FILTER_LABELS.AMOUNT_RANGE_ERROR}</span>
          )}
        </div>

        {/* Search */}
        <div className="filter-group">
          <label htmlFor="filter-search" className="filter-label">{FILTER_LABELS.SEARCH}</label>
          <input
            id="filter-search"
            type="text"
            className="filter-input"
            placeholder={FILTER_OPTIONS.SEARCH_PLACEHOLDER}
            value={filters.search ?? ''}
            maxLength={200}
            onChange={handleSearch}
          />
        </div>
      </div>

      <div className="filters-footer">
        <button className="filters-clear-btn" onClick={handleClear}>
          {FILTER_LABELS.CLEAR}
        </button>
      </div>
    </div>
  )
}
