import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { EmptyState } from '../../../transactions/components/EmptyState/EmptyState'
import { EMPTY_STATE_TEXT } from '../../../transactions/constants/transaction.constants'

describe('EmptyState', () => {
  it('renders title and subtitle', () => {
    render(<EmptyState />)
    expect(screen.getByText(EMPTY_STATE_TEXT.TITLE)).toBeDefined()
    expect(screen.getByText(EMPTY_STATE_TEXT.SUBTITLE)).toBeDefined()
  })

  it('does not render clear button when onClear is not provided', () => {
    render(<EmptyState />)
    expect(screen.queryByText(EMPTY_STATE_TEXT.CLEAR_BUTTON)).toBeNull()
  })

  it('renders clear button when onClear is provided', () => {
    render(<EmptyState onClear={() => {}} />)
    expect(screen.getByText(EMPTY_STATE_TEXT.CLEAR_BUTTON)).toBeDefined()
  })

  it('calls onClear when clear button is clicked', async () => {
    const onClear = vi.fn()
    render(<EmptyState onClear={onClear} />)
    await userEvent.click(screen.getByText(EMPTY_STATE_TEXT.CLEAR_BUTTON))
    expect(onClear).toHaveBeenCalledOnce()
  })

  it('has role=status for accessibility', () => {
    render(<EmptyState />)
    expect(screen.getByRole('status')).toBeDefined()
  })
})
