import { Component, type ReactNode, type ErrorInfo } from 'react'
import { ERROR_BOUNDARY_TEXT } from '../../constants/transaction.constants'
import './ErrorBoundary.css'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

/**
 * Class-based error boundary that catches unexpected render errors in its subtree.
 * Renders a fallback UI with a page-reload button instead of a blank screen.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary] Uncaught error:', error, info)
  }

  private handleReload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary" role="alert">
          <span className="error-boundary-icon" aria-hidden="true">💥</span>
          <h2 className="error-boundary-title">{ERROR_BOUNDARY_TEXT.TITLE}</h2>
          <p className="error-boundary-subtitle">{ERROR_BOUNDARY_TEXT.SUBTITLE}</p>
          <button className="error-boundary-reload-btn" onClick={this.handleReload}>
            {ERROR_BOUNDARY_TEXT.RELOAD_BUTTON}
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
