import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Pagination } from '../../../transactions/components/Pagination/Pagination'
import { PAGINATION_TEXT } from '../../../transactions/constants/transaction.constants'
import type { FetchResult } from '../../../transactions/types/transaction.types'

function makeResult(overrides: Partial<FetchResult> = {}): FetchResult {
  return {
    data: [],
    total: 100,
    page: 1,
    pageSize: 10,
    totalPages: 10,
    ...overrides,
  }
}

describe('Pagination', () => {
  it('renders page info text', () => {
    render(<Pagination result={makeResult()} dispatch={vi.fn()} />)
    expect(screen.getByText(PAGINATION_TEXT.PAGE_INFO(1, 10, 100))).toBeDefined()
  })

  it('disables Anterior button on first page', () => {
    render(<Pagination result={makeResult({ page: 1 })} dispatch={vi.fn()} />)
    const prevBtn = screen.getByLabelText(PAGINATION_TEXT.PREVIOUS)
    expect((prevBtn as HTMLButtonElement).disabled).toBe(true)
  })

  it('disables Siguiente button on last page', () => {
    render(<Pagination result={makeResult({ page: 10, totalPages: 10 })} dispatch={vi.fn()} />)
    const nextBtn = screen.getByLabelText(PAGINATION_TEXT.NEXT)
    expect((nextBtn as HTMLButtonElement).disabled).toBe(true)
  })

  it('enables both buttons on a middle page', () => {
    render(<Pagination result={makeResult({ page: 5, totalPages: 10 })} dispatch={vi.fn()} />)
    expect((screen.getByLabelText(PAGINATION_TEXT.PREVIOUS) as HTMLButtonElement).disabled).toBe(false)
    expect((screen.getByLabelText(PAGINATION_TEXT.NEXT) as HTMLButtonElement).disabled).toBe(false)
  })

  it('dispatches SET_PAGE with page - 1 when Anterior is clicked', async () => {
    const dispatch = vi.fn()
    render(<Pagination result={makeResult({ page: 3 })} dispatch={dispatch} />)
    await userEvent.click(screen.getByLabelText(PAGINATION_TEXT.PREVIOUS))
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_PAGE', payload: 2 })
  })

  it('dispatches SET_PAGE with page + 1 when Siguiente is clicked', async () => {
    const dispatch = vi.fn()
    render(<Pagination result={makeResult({ page: 3 })} dispatch={dispatch} />)
    await userEvent.click(screen.getByLabelText(PAGINATION_TEXT.NEXT))
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_PAGE', payload: 4 })
  })

  it('dispatches SET_PAGE_SIZE when page size select changes', async () => {
    const dispatch = vi.fn()
    render(<Pagination result={makeResult()} dispatch={dispatch} />)
    await userEvent.selectOptions(screen.getByLabelText(PAGINATION_TEXT.PAGE_SIZE_LABEL), '25')
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_PAGE_SIZE', payload: 25 })
  })
})
