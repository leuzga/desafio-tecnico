import { EMPTY_STATE_TEXT } from '../../constants/transaction.constants'
import './EmptyState.css'

interface EmptyStateProps {
  /** Optional callback to clear all active filters directly from this component */
  onClear?: () => void
}

/**
 * Displayed when the filtered result set is empty.
 * Encourages the user to clear filters; optionally renders a direct clear button.
 */
export function EmptyState({ onClear }: EmptyStateProps) {
  return (
    <div className="empty-state" role="status" aria-live="polite">
      <span className="empty-state-icon" aria-hidden="true">🔍</span>
      <p className="empty-state-title">{EMPTY_STATE_TEXT.TITLE}</p>
      <p className="empty-state-subtitle">{EMPTY_STATE_TEXT.SUBTITLE}</p>
      {onClear && (
        <button className="empty-state-clear-btn" onClick={onClear} type="button">
          {EMPTY_STATE_TEXT.CLEAR_BUTTON}
        </button>
      )}
    </div>
  )
}
