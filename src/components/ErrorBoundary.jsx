import { Component } from 'react'
import { Link } from 'react-router-dom'
import { RefreshCw, Home } from 'lucide-react'
import { BRAND } from '../constants/brand'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) console.error('Bloom app error:', error, info)
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null })
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center px-6 text-center">
          <p className="text-6xl mb-4">🌸</p>
          <h1 className="font-display text-2xl md:text-3xl mb-3">Something went wrong</h1>
          <p className="text-muted text-sm max-w-md mb-2 leading-relaxed">
            {BRAND.name} hit an unexpected error. Try refreshing the page.
          </p>
          {import.meta.env.DEV && this.state.error && (
            <pre className="text-left text-xs text-red-400/80 bg-surface-container-low rounded-xl p-4 mb-6 max-w-lg overflow-auto">
              {this.state.error.message}
            </pre>
          )}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl gradient-romance text-white text-sm font-semibold"
            >
              <RefreshCw size={18} />
              Refresh
            </button>
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-outline-variant text-sm font-medium text-muted hover:bg-surface-container-low"
            >
              <Home size={18} />
              Go Home
            </Link>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
