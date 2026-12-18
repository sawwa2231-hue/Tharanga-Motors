import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  override componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f3f7fc] flex items-center justify-center p-6 text-[#0b2545]">
          <div className="max-w-md w-full bg-white border border-blue-200 rounded-2xl p-6 text-center shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-[#0052cc]">
              Tharanga TVS Motors
            </p>
            <h1 className="font-sans text-xl font-bold mt-2">
              Something went wrong while loading this view
            </h1>
            <p className="text-xs text-[#47688c] mt-2 leading-relaxed">
              Please reload the page to restore the showroom connection.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 bg-[#0052cc] hover:bg-[#003d99] text-white px-5 py-2.5 text-xs font-bold rounded-full cursor-pointer"
            >
              Reload Showroom
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
