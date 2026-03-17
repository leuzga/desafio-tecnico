import { describe, expect, it, beforeEach, vi, afterEach } from 'vitest'
import { initFromURL, serializeFiltersToURL, INITIAL_FILTER_STATE } from '../../transactions/hooks/useUrlFilters'
import type { FilterState } from '../../transactions/types/transaction.types'

// ─── Helpers ────────────────────────────────────────────────────────────────────

function setURL(search: string) {
  window.history.replaceState(null, '', search ? `?${search}` : '/')
}

beforeEach(() => {
  window.history.replaceState(null, '', '/')
  localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
})

// ─── initFromURL ─────────────────────────────────────────────────────────────────

describe('initFromURL', () => {
  it('returns initial state when URL has no params', () => {
    const state = initFromURL(INITIAL_FILTER_STATE)
    expect(state).toEqual(INITIAL_FILTER_STATE)
  })

  it('parses valid type param', () => {
    setURL('type=credit')
    const state = initFromURL(INITIAL_FILTER_STATE)
    expect(state.filters.type).toBe('credit')
  })

  it('ignores invalid type param', () => {
    setURL('type=invalid')
    const state = initFromURL(INITIAL_FILTER_STATE)
    expect(state.filters.type).toBeUndefined()
  })

  it('parses valid currency param', () => {
    setURL('currency=BTC')
    const state = initFromURL(INITIAL_FILTER_STATE)
    expect(state.filters.currency).toBe('BTC')
  })

  it('ignores invalid currency param', () => {
    setURL('currency=XYZ')
    const state = initFromURL(INITIAL_FILTER_STATE)
    expect(state.filters.currency).toBeUndefined()
  })

  it('parses valid ISO date for dateFrom', () => {
    setURL('dateFrom=2026-01-15')
    const state = initFromURL(INITIAL_FILTER_STATE)
    expect(state.filters.dateFrom).toBe('2026-01-15')
  })

  it('rejects invalid date format for dateFrom', () => {
    setURL('dateFrom=not-a-date')
    const state = initFromURL(INITIAL_FILTER_STATE)
    expect(state.filters.dateFrom).toBeUndefined()
  })

  it('rejects impossible date (month 13)', () => {
    setURL('dateFrom=2026-13-01')
    const state = initFromURL(INITIAL_FILTER_STATE)
    expect(state.filters.dateFrom).toBeUndefined()
  })

  it('trims and limits search to 200 chars', () => {
    const longSearch = 'a'.repeat(300)
    setURL(`search=${longSearch}`)
    const state = initFromURL(INITIAL_FILTER_STATE)
    expect(state.filters.search?.length).toBeLessThanOrEqual(200)
    expect(state.debouncedSearch.length).toBeLessThanOrEqual(200)
  })

  it('normalizes empty search param to undefined', () => {
    setURL('search=')
    const state = initFromURL(INITIAL_FILTER_STATE)
    expect(state.filters.search).toBeUndefined()
    expect(state.debouncedSearch).toBe('')
  })

  it('parses amountMin and amountMax as numbers', () => {
    setURL('amountMin=100&amountMax=5000')
    const state = initFromURL(INITIAL_FILTER_STATE)
    expect(state.filters.amountMin).toBe(100)
    expect(state.filters.amountMax).toBe(5000)
  })

  it('ignores negative amountMin', () => {
    setURL('amountMin=-50')
    const state = initFromURL(INITIAL_FILTER_STATE)
    expect(state.filters.amountMin).toBeUndefined()
  })

  it('parses sort column and direction', () => {
    setURL('sortCol=amount&sortDir=asc')
    const state = initFromURL(INITIAL_FILTER_STATE)
    expect(state.sort.column).toBe('amount')
    expect(state.sort.direction).toBe('asc')
  })

  it('ignores invalid sort column', () => {
    setURL('sortCol=invalid')
    const state = initFromURL(INITIAL_FILTER_STATE)
    expect(state.sort.column).toBeNull()
  })

  it('reads pageSize from localStorage when not in URL', () => {
    localStorage.setItem('txPageSize', '25')
    const state = initFromURL(INITIAL_FILTER_STATE)
    expect(state.pageSize).toBe(25)
  })

  it('URL pageSize takes precedence over localStorage', () => {
    localStorage.setItem('txPageSize', '25')
    setURL('pageSize=50')
    const state = initFromURL(INITIAL_FILTER_STATE)
    expect(state.pageSize).toBe(50)
  })
})

// ─── serializeFiltersToURL ───────────────────────────────────────────────────────

describe('serializeFiltersToURL', () => {
  it('returns empty params for initial state', () => {
    const params = serializeFiltersToURL(INITIAL_FILTER_STATE)
    expect(params.toString()).toBe('')
  })

  it('omits page=1 (default)', () => {
    const params = serializeFiltersToURL({ ...INITIAL_FILTER_STATE, page: 1 })
    expect(params.has('page')).toBe(false)
  })

  it('includes page when > 1', () => {
    const params = serializeFiltersToURL({ ...INITIAL_FILTER_STATE, page: 3 })
    expect(params.get('page')).toBe('3')
  })

  it('includes active filters', () => {
    const state: FilterState = {
      ...INITIAL_FILTER_STATE,
      filters: { type: 'credit', currency: 'BTC' },
    }
    const params = serializeFiltersToURL(state)
    expect(params.get('type')).toBe('credit')
    expect(params.get('currency')).toBe('BTC')
  })

  it('omits sortDir when direction is desc (default)', () => {
    const params = serializeFiltersToURL(INITIAL_FILTER_STATE)
    expect(params.has('sortDir')).toBe(false)
  })

  it('includes sortDir when direction is asc', () => {
    const state: FilterState = {
      ...INITIAL_FILTER_STATE,
      sort: { column: 'date', direction: 'asc' },
    }
    const params = serializeFiltersToURL(state)
    expect(params.get('sortDir')).toBe('asc')
  })
})
