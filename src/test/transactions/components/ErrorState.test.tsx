import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ErrorState } from '../../../transactions/components/ErrorState/ErrorState'
import { ERROR_MESSAGES, ERROR_STATE_TEXT } from '../../../transactions/constants/transaction.constants'

describe('ErrorState', () => {
  it('renders the friendly message for SERVER_ERROR', () => {
    render(<ErrorState errorCode="SERVER_ERROR" onRetry={() => {}} />)
    expect(screen.getByText(ERROR_MESSAGES['SERVER_ERROR'])).toBeDefined()
  })

  it('renders the detail text', () => {
    render(<ErrorState errorCode="SERVER_ERROR" onRetry={() => {}} />)
    expect(screen.getByText(ERROR_STATE_TEXT.DETAIL)).toBeDefined()
  })

  it('falls back to UNKNOWN_ERROR message for unknown error codes', () => {
    render(<ErrorState errorCode="SOME_WEIRD_CODE" onRetry={() => {}} />)
    expect(screen.getByText(ERROR_MESSAGES['UNKNOWN_ERROR'])).toBeDefined()
  })

  it('renders retry button when onRetry is provided and maxRetriesReached is false', () => {
    render(<ErrorState errorCode="SERVER_ERROR" onRetry={() => {}} />)
    expect(screen.getByText(ERROR_STATE_TEXT.RETRY_BUTTON)).toBeDefined()
  })

  it('calls onRetry when retry button is clicked', async () => {
    const onRetry = vi.fn()
    render(<ErrorState errorCode="SERVER_ERROR" onRetry={onRetry} />)
    await userEvent.click(screen.getByText(ERROR_STATE_TEXT.RETRY_BUTTON))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('shows max retries message when maxRetriesReached is true', () => {
    render(<ErrorState errorCode="SERVER_ERROR" maxRetriesReached />)
    expect(screen.getByText(ERROR_STATE_TEXT.MAX_RETRIES_MESSAGE)).toBeDefined()
  })

  it('does not render retry button when maxRetriesReached is true', () => {
    render(<ErrorState errorCode="SERVER_ERROR" maxRetriesReached />)
    expect(screen.queryByText(ERROR_STATE_TEXT.RETRY_BUTTON)).toBeNull()
  })

  it('does not render retry button when onRetry is undefined', () => {
    render(<ErrorState errorCode="SERVER_ERROR" />)
    expect(screen.queryByText(ERROR_STATE_TEXT.RETRY_BUTTON)).toBeNull()
  })

  it('has role=alert for accessibility', () => {
    render(<ErrorState errorCode="SERVER_ERROR" onRetry={() => {}} />)
    expect(screen.getByRole('alert')).toBeDefined()
  })
})
