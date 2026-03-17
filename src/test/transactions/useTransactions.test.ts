import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useTransactions } from '../../transactions/hooks/useTransactions'
import * as service from '../../transactions/services/transaction.service'
import type { FetchResult } from '../../transactions/types/transaction.types'

// ─── Helpers ────────────────────────────────────────────────────────────────────

const MOCK_RESULT: FetchResult = {
  data: [],
  total: 0,
  page: 1,
  pageSize: 10,
  totalPages: 0,
}

// ─── Setup ───────────────────────────────────────────────────────────────────────

beforeEach(() => {
  // Reset URL to clean state before each test
  window.history.replaceState(null, '', '/')
  localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
})

// ─── Tests ───────────────────────────────────────────────────────────────────────

describe('useTransactions', () => {
  it('starts in loading state', () => {
    vi.spyOn(service, 'fetchTransactions').mockReturnValue(new Promise(() => {}))
    const { result } = renderHook(() => useTransactions())
    expect(result.current.isLoading).toBe(true)
    expect(result.current.result).toBeNull()
    expect(result.current.error).toBeNull()
  })

  it('resolves to data after fetch completes', async () => {
    vi.spyOn(service, 'fetchTransactions').mockResolvedValue(MOCK_RESULT)
    const { result } = renderHook(() => useTransactions())

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.result).toEqual(MOCK_RESULT)
    expect(result.current.error).toBeNull()
  })

  it('transitions to error state when fetch rejects', async () => {
    vi.spyOn(service, 'fetchTransactions').mockRejectedValue(new Error('SERVER_ERROR'))
    const { result } = renderHook(() => useTransactions())

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.error).toBe('SERVER_ERROR')
    expect(result.current.result).toBeNull()
  })

  it('clears error and re-fetches on retry', async () => {
    const spy = vi.spyOn(service, 'fetchTransactions')
    spy.mockRejectedValueOnce(new Error('SERVER_ERROR'))
    spy.mockResolvedValueOnce(MOCK_RESULT)

    const { result } = renderHook(() => useTransactions())

    await waitFor(() => expect(result.current.error).toBe('SERVER_ERROR'))

    act(() => { result.current.retry() })

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.error).toBeNull()
    expect(result.current.result).toEqual(MOCK_RESULT)
  })

  it('resets page to 1 when dispatching SET_TYPE', async () => {
    vi.spyOn(service, 'fetchTransactions').mockResolvedValue({ ...MOCK_RESULT, page: 3 })
    const { result } = renderHook(() => useTransactions())

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    act(() => {
      result.current.dispatch({ type: 'SET_PAGE', payload: 3 })
    })
    act(() => {
      result.current.dispatch({ type: 'SET_TYPE', payload: 'credit' })
    })

    expect(result.current.filterState.page).toBe(1)
  })

  it('resets all filters on CLEAR_FILTERS but preserves pageSize', async () => {
    vi.spyOn(service, 'fetchTransactions').mockResolvedValue(MOCK_RESULT)
    const { result } = renderHook(() => useTransactions())

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    act(() => {
      result.current.dispatch({ type: 'SET_PAGE_SIZE', payload: 25 })
      result.current.dispatch({ type: 'SET_CURRENCY', payload: 'BTC' })
      result.current.dispatch({ type: 'SET_STATUS', payload: 'failed' })
    })

    act(() => {
      result.current.dispatch({ type: 'CLEAR_FILTERS' })
    })

    const { filters, pageSize, page } = result.current.filterState
    expect(filters.currency).toBeUndefined()
    expect(filters.status).toBeUndefined()
    expect(page).toBe(1)
    expect(pageSize).toBe(25) // preserved
  })

  it('updates debouncedSearch after COMMIT_SEARCH', async () => {
    vi.spyOn(service, 'fetchTransactions').mockResolvedValue(MOCK_RESULT)
    const { result } = renderHook(() => useTransactions())

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    act(() => {
      result.current.dispatch({ type: 'COMMIT_SEARCH', payload: 'pago' })
    })

    expect(result.current.filterState.debouncedSearch).toBe('pago')
    expect(result.current.filterState.page).toBe(1)
  })

  it('resets page to 1 on SET_PAGE_SIZE', async () => {
    vi.spyOn(service, 'fetchTransactions').mockResolvedValue({ ...MOCK_RESULT, page: 5 })
    const { result } = renderHook(() => useTransactions())

    act(() => {
      result.current.dispatch({ type: 'SET_PAGE', payload: 5 })
    })
    act(() => {
      result.current.dispatch({ type: 'SET_PAGE_SIZE', payload: 50 })
    })

    expect(result.current.filterState.page).toBe(1)
    expect(result.current.filterState.pageSize).toBe(50)
  })
})
