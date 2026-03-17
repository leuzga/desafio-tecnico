import { ERROR_MESSAGES, ERROR_STATE_TEXT } from '../../constants/transaction.constants'
import './ErrorState.css'

interface ErrorStateProps {
  /** Error code or message returned from the server */
  errorCode: string
  /** Callback to retry the failed request. If undefined, retry button is hidden. */
  onRetry?: () => void
  /** When true, shows a "contact support" message instead of the retry button */
  maxRetriesReached?: boolean
}

/**
 * Displayed when the transaction fetch fails.
 * Shows a user-friendly error message. Renders a retry button unless max retries
 * have been reached, in which case a support message is shown instead.
 */
export function ErrorState({ errorCode, onRetry, maxRetriesReached = false }: ErrorStateProps) {
  const message = ERROR_MESSAGES[errorCode] ?? ERROR_MESSAGES['UNKNOWN_ERROR']

  return (
    <div className="error-state" role="alert">
      <span className="error-state-icon" aria-hidden="true">⚠️</span>
      <p className="error-state-message">{message}</p>
      <p className="error-state-detail">{ERROR_STATE_TEXT.DETAIL}</p>
      {maxRetriesReached ? (
        <p className="error-state-max-retries">{ERROR_STATE_TEXT.MAX_RETRIES_MESSAGE}</p>
      ) : onRetry ? (
        <button className="error-state-retry-btn" onClick={onRetry}>
          {ERROR_STATE_TEXT.RETRY_BUTTON}
        </button>
      ) : null}
    </div>
  )
}
