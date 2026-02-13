import React, { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
  errorId: string | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Generate unique error ID
    const errorId = `ERR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Log to console
    console.error('🚨 Application Error:', {
      errorId,
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
    });

    // In production, send to error monitoring service
    if (import.meta.env.MODE === 'production') {
      this.reportError(error, errorInfo, errorId);
    }

    this.setState({
      error,
      errorInfo,
      errorId,
    });
  }

  /**
   * Reports error to monitoring service
   * TODO: Integrate with Sentry, LogRocket, or similar
   */
  private reportError(error: Error, errorInfo: React.ErrorInfo, errorId: string) {
    try {
      // Example: Send to API endpoint
      fetch('/api/log-error', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          errorId,
          message: error.message,
          stack: error.stack,
          componentStack: errorInfo.componentStack,
          userAgent: navigator.userAgent,
          url: window.location.href,
          timestamp: new Date().toISOString(),
        }),
      }).catch(err => console.error('Failed to report error:', err));
    } catch (err) {
      console.error('Failed to report error:', err);
    }
  }

  private handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null,
    });
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const isProduction = import.meta.env.MODE === 'production';

      return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4 sm:p-8">
          <div className="max-w-2xl w-full">
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 sm:p-8 shadow-2xl">
              {/* Icon */}
              <div className="w-16 h-16 bg-[#FF006E]/20 rounded-full flex items-center justify-center mb-6">
                <svg
                  className="w-8 h-8 text-[#FF006E]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                Oops! Something went wrong
              </h1>

              {/* Description */}
              <p className="text-gray-300 mb-6">
                {isProduction
                  ? "We're sorry, but something unexpected happened. Our team has been notified and we'll fix this as soon as possible."
                  : `Error: ${this.state.error?.message}`}
              </p>

              {/* Error ID */}
              {this.state.errorId && (
                <div className="bg-white/5 border border-white/10 rounded-lg p-3 mb-6">
                  <p className="text-xs text-gray-400 mb-1">Error ID (for support)</p>
                  <code className="text-sm text-[#00D9FF] font-mono">
                    {this.state.errorId}
                  </code>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={this.handleReset}
                  className="flex-1 px-6 py-3 bg-[#FF006E] text-white font-semibold rounded-lg hover:bg-[#FF006E]/90 transition-all"
                >
                  Try Again
                </button>
                <button
                  onClick={() => (window.location.href = '/')}
                  className="flex-1 px-6 py-3 bg-white/10 text-white font-semibold rounded-lg hover:bg-white/20 transition-all border border-white/20"
                >
                  Go Home
                </button>
              </div>

              {/* Technical Details (Development only) */}
              {!isProduction && (
                <details className="mt-6">
                  <summary className="cursor-pointer text-white font-semibold mb-2 hover:text-[#00D9FF] transition-colors">
                    Technical Details (Development Only)
                  </summary>
                  <div className="bg-black/30 border border-white/10 rounded-lg p-4 mt-2">
                    <div className="mb-4">
                      <p className="text-xs text-gray-400 mb-1">Error Message:</p>
                      <p className="text-sm text-[#FF006E] font-mono">
                        {this.state.error?.message}
                      </p>
                    </div>
                    <div className="mb-4">
                      <p className="text-xs text-gray-400 mb-1">Stack Trace:</p>
                      <pre className="text-xs text-gray-300 font-mono overflow-auto max-h-40">
                        {this.state.error?.stack}
                      </pre>
                    </div>
                    {this.state.errorInfo?.componentStack && (
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Component Stack:</p>
                        <pre className="text-xs text-gray-300 font-mono overflow-auto max-h-40">
                          {this.state.errorInfo.componentStack}
                        </pre>
                      </div>
                    )}
                  </div>
                </details>
              )}

              {/* Support Contact */}
              {isProduction && (
                <p className="text-sm text-gray-400 mt-6 text-center">
                  Need help?{' '}
                  <a
                    href="mailto:support@on1on.live"
                    className="text-[#00D9FF] hover:underline"
                  >
                    Contact support
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
