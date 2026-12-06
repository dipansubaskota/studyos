import { Component } from "react";
import type { ReactNode, ErrorInfo } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("StudyOS encountered an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[400px] flex-col items-center justify-center px-6 text-center">
          <div className="mb-6 rounded-2xl bg-red-500/10 p-5">
            <AlertTriangle size={40} className="text-red-500" />
          </div>

          <h2 className="text-2xl font-bold">Something went wrong</h2>

          <p className="mt-3 max-w-md text-sm text-zinc-500">
            StudyOS encountered an unexpected error. Try reloading your
            workspace.
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-500"
          >
            <RefreshCw size={18} />
            Reload StudyOS
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
