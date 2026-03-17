import { describe, expect, it } from 'vitest'
import { filterReducer } from '../../transactions/hooks/filterReducer'
import { INITIAL_FILTER_STATE } from '../../transactions/hooks/useUrlFilters'
import type { FilterState } from '../../transactions/types/transaction.types'

// ─── Helpers ────────────────────────────────────────────────────────────────────

const stateOnPage5: FilterState = { ...INITIAL_FILTER_STATE, page: 5 }

// ─── filterReducer ───────────────────────────────────────────────────────────────

describe('filterReducer', () => {
  it('returns unchanged state for unknown action type', () => {
    // @ts-expect-error — testing unknown action
    const result = filterReducer(INITIAL_FILTER_STATE, { type: 'UNKNOWN' })
    expect(result).toBe(INITIAL_FILTER_STATE)
  })

  // ─── Filter-changing actions reset page to 1 ────────────────────────────────
  it('SET_DATE_FROM resets page to 1', () => {
    const result = filterReducer(stateOnPage5, { type: 'SET_DATE_FROM', payload: '2026-01-01' })
    expect(result.page).toBe(1)
    expect(result.filters.dateFrom).toBe('2026-01-01')
  })

  it('SET_DATE_TO resets page to 1', () => {
    const result = filterReducer(stateOnPage5, { type: 'SET_DATE_TO', payload: '2026-03-17' })
    expect(result.page).toBe(1)
  })

  it('SET_TYPE resets page to 1', () => {
    const result = filterReducer(stateOnPage5, { type: 'SET_TYPE', payload: 'debit' })
    expect(result.page).toBe(1)
    expect(result.filters.type).toBe('debit')
  })

  it('SET_STATUS resets page to 1', () => {
    const result = filterReducer(stateOnPage5, { type: 'SET_STATUS', payload: 'pending' })
    expect(result.page).toBe(1)
  })

  it('SET_CURRENCY resets page to 1', () => {
    const result = filterReducer(stateOnPage5, { type: 'SET_CURRENCY', payload: 'EUR' })
    expect(result.page).toBe(1)
  })

  it('SET_AMOUNT_MIN resets page to 1', () => {
    const result = filterReducer(stateOnPage5, { type: 'SET_AMOUNT_MIN', payload: 100 })
    expect(result.page).toBe(1)
  })

  it('SET_AMOUNT_MAX resets page to 1', () => {
    const result = filterReducer(stateOnPage5, { type: 'SET_AMOUNT_MAX', payload: 5000 })
    expect(result.page).toBe(1)
  })

  // ─── SET_SEARCH does NOT reset page (debounce handles it) ──────────────────
  it('SET_SEARCH does NOT reset page', () => {
    const result = filterReducer(stateOnPage5, { type: 'SET_SEARCH', payload: 'pago' })
    expect(result.page).toBe(5)   // unchanged
    expect(result.filters.search).toBe('pago')
  })

  // ─── COMMIT_SEARCH resets page to 1 ────────────────────────────────────────
  it('COMMIT_SEARCH resets page to 1 and updates debouncedSearch', () => {
    const result = filterReducer(stateOnPage5, { type: 'COMMIT_SEARCH', payload: 'pago' })
    expect(result.page).toBe(1)
    expect(result.debouncedSearch).toBe('pago')
  })

  it('COMMIT_SEARCH with undefined sets debouncedSearch to empty string', () => {
    const result = filterReducer(INITIAL_FILTER_STATE, { type: 'COMMIT_SEARCH', payload: undefined })
    expect(result.debouncedSearch).toBe('')
  })

  // ─── SET_PAGE ────────────────────────────────────────────────────────────────
  it('SET_PAGE updates page without affecting filters', () => {
    const state: FilterState = {
      ...INITIAL_FILTER_STATE,
      filters: { type: 'credit' },
    }
    const result = filterReducer(state, { type: 'SET_PAGE', payload: 3 })
    expect(result.page).toBe(3)
    expect(result.filters.type).toBe('credit')
  })

  // ─── SET_PAGE_SIZE resets page to 1 ────────────────────────────────────────
  it('SET_PAGE_SIZE resets page to 1', () => {
    const result = filterReducer(stateOnPage5, { type: 'SET_PAGE_SIZE', payload: 25 })
    expect(result.page).toBe(1)
    expect(result.pageSize).toBe(25)
  })

  // ─── SET_SORT resets page to 1 ─────────────────────────────────────────────
  it('SET_SORT resets page to 1', () => {
    const result = filterReducer(stateOnPage5, {
      type: 'SET_SORT',
      payload: { column: 'date', direction: 'asc' },
    })
    expect(result.page).toBe(1)
    expect(result.sort.column).toBe('date')
    expect(result.sort.direction).toBe('asc')
  })

  // ─── CLEAR_FILTERS preserves pageSize ──────────────────────────────────────
  it('CLEAR_FILTERS resets all filters but preserves pageSize', () => {
    const state: FilterState = {
      filters: { type: 'debit', currency: 'BTC', status: 'failed' },
      page: 7,
      pageSize: 50,
      sort: { column: 'amount', direction: 'asc' },
      debouncedSearch: 'pago',
    }
    const result = filterReducer(state, { type: 'CLEAR_FILTERS' })
    expect(result.filters).toEqual({})
    expect(result.page).toBe(1)
    expect(result.pageSize).toBe(50)   // preserved
    expect(result.sort).toEqual(INITIAL_FILTER_STATE.sort)
    expect(result.debouncedSearch).toBe('')
  })

  // ─── Immutability ───────────────────────────────────────────────────────────
  it('does not mutate the original state', () => {
    const original = { ...INITIAL_FILTER_STATE }
    filterReducer(INITIAL_FILTER_STATE, { type: 'SET_TYPE', payload: 'credit' })
    expect(INITIAL_FILTER_STATE.filters.type).toBeUndefined()
    expect(INITIAL_FILTER_STATE.page).toBe(original.page)
  })
})
