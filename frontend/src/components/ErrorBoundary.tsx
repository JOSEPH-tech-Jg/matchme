import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
}

export class ErrorBoundary extends React.Component<React.PropsWithChildren, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('React render error:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50">
          <div className="max-w-xl text-center glass rounded-3xl p-10 shadow-romantic">
            <h1 className="text-3xl font-bold text-rose-700 mb-4">Something went wrong</h1>
            <p className="text-gray-700 mb-6">An unexpected error occurred while rendering the app.</p>
            <details className="text-left text-sm text-gray-600 bg-white/60 rounded-xl p-4 overflow-auto max-h-60">
              <summary className="font-semibold cursor-pointer">Show error details</summary>
              <pre className="whitespace-pre-wrap">
                {this.state.error?.toString()}
                {this.state.errorInfo?.componentStack}
              </pre>
            </details>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
