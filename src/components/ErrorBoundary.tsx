import { Component, type ErrorInfo, type ReactNode } from 'react'
import { STORAGE_KEY } from '../state/lineup'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

/** Last line of defence so a rendering bug never leaves a blank page. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Starting XI Studio crashed', error, info)
  }

  private resetStorage = () => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore storage access errors; reloading is still the right move.
    }
    window.location.reload()
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <div className="crash-screen">
        <div className="crash-card">
          <p className="crash-eyebrow">Legal Head FC</p>
          <h1>Something went wrong</h1>
          <p className="crash-text">
            The studio hit an unexpected error. Reloading usually fixes it, and your saved lineup stays in this
            browser.
          </p>
          <div className="crash-actions">
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
              Reload
            </button>
            <button type="button" className="btn" onClick={this.resetStorage}>
              Clear saved lineup and reload
            </button>
          </div>
          <pre className="crash-detail">{error.message}</pre>
        </div>
      </div>
    )
  }
}
