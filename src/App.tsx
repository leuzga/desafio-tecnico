import { ErrorBoundary } from './transactions/components/ErrorBoundary/ErrorBoundary'
import { TransactionDashboard } from './transactions/components/TransactionDashboard/TransactionDashboard'
import './App.css'

function App() {
  return (
    <div className="app-root">
      <ErrorBoundary>
        <TransactionDashboard />
      </ErrorBoundary>
    </div>
  )
}

export default App
