import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FilterChips } from '../../../transactions/components/FilterChips/FilterChips'
import type { FilterState } from '../../../transactions/types/transaction.types'

const INITIAL_STATE: FilterState = {
  filters: {},
  page: 1,
  pageSize: 10,
  sort: { column: null, direction: 'desc' },
  debouncedSearch: '',
}

describe('FilterChips', () => {
  it('renders nothing when no filters are active', () => {
    const { container } = render(<FilterChips filterState={INITIAL_STATE} dispatch={vi.fn()} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders a chip for dateFrom filter', () => {
    const state: FilterState = { ...INITIAL_STATE, filters: { dateFrom: '2026-01-01' } }
    render(<FilterChips filterState={state} dispatch={vi.fn()} />)
    expect(screen.getByText(/Desde: 2026-01-01/)).toBeDefined()
  })

  it('renders a chip for type filter', () => {
    const state: FilterState = { ...INITIAL_STATE, filters: { type: 'credit' } }
    render(<FilterChips filterState={state} dispatch={vi.fn()} />)
    expect(screen.getByText(/Tipo:/)).toBeDefined()
  })

  it('renders a chip for debounced search', () => {
    const state: FilterState = { ...INITIAL_STATE, debouncedSearch: 'pago' }
    render(<FilterChips filterState={state} dispatch={vi.fn()} />)
    expect(screen.getByText(/Buscar: "pago"/)).toBeDefined()
  })

  it('renders multiple chips for multiple active filters', () => {
    const state: FilterState = {
      ...INITIAL_STATE,
      filters: { type: 'debit', status: 'pending' },
    }
    render(<FilterChips filterState={state} dispatch={vi.fn()} />)
    expect(screen.getByText(/Tipo:/)).toBeDefined()
    expect(screen.getByText(/Estado:/)).toBeDefined()
  })

  it('dispatches SET_DATE_FROM with undefined when dateFrom chip is removed', async () => {
    const dispatch = vi.fn()
    const state: FilterState = { ...INITIAL_STATE, filters: { dateFrom: '2026-01-01' } }
    render(<FilterChips filterState={state} dispatch={dispatch} />)
    const removeBtn = screen.getByLabelText(/Quitar filtro: Desde:/)
    await userEvent.click(removeBtn)
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_DATE_FROM', payload: undefined })
  })

  it('dispatches SET_TYPE with undefined when type chip is removed', async () => {
    const dispatch = vi.fn()
    const state: FilterState = { ...INITIAL_STATE, filters: { type: 'credit' } }
    render(<FilterChips filterState={state} dispatch={dispatch} />)
    const removeBtn = screen.getByLabelText(/Quitar filtro: Tipo:/)
    await userEvent.click(removeBtn)
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_TYPE', payload: undefined })
  })
})
