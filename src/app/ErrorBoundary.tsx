import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-surface-container-low p-12 rounded-2xl shadow-xl border border-outline-variant/20">
            <span className="material-symbols-outlined text-6xl text-error mb-6">ghost</span>
            <h1 className="serif text-4xl mb-4 text-on-surface">Something went wrong</h1>
            <p className="text-secondary font-body mb-8">
              We encountered an unexpected error. Our digital curators are already looking into it.
            </p>
            <div className="flex flex-col gap-4">
              <button
                onClick={() => window.location.reload()}
                className="w-full bg-primary text-on-primary px-8 py-4 rounded-md font-label font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-xl">refresh</span>
                Reload Application
              </button>
              <button
                onClick={() => {
                  window.location.href = "/";
                  this.setState({ hasError: false, error: null });
                }}
                className="w-full text-primary font-label font-bold px-8 py-4 hover:bg-surface-container-high transition-colors rounded-md"
              >
                Back to Safety
              </button>
            </div>
            {import.meta.env.DEV && (
              <details className="mt-8 text-left bg-surface-container-lowest p-4 rounded-lg overflow-auto max-h-48 border border-error/20">
                <summary className="text-error text-xs font-bold uppercase cursor-pointer">Error Details</summary>
                <pre className="mt-2 text-[10px] text-error/80 font-mono italic">
                  {this.state.error?.toString()}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
