import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: ''
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Đã xảy ra lỗi không xác định.'
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in Mathquiz:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let parsedError = this.state.errorMessage;
      try {
        const obj = JSON.parse(this.state.errorMessage);
        if (obj && obj.error) {
          parsedError = `Lỗi đồng bộ dữ liệu (${obj.operationType} tại ${obj.path}): ${obj.error}`;
        }
      } catch {
        // Regular error string
      }

      return (
        <div className="min-h-screen bg-gradient-to-br from-amber-100 via-rose-100 to-sky-100 text-slate-900 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white/95 border-2 border-amber-200 rounded-2xl p-8 text-center shadow-2xl">
            <div className="w-14 h-14 rounded-xl bg-rose-100 border border-rose-300 flex items-center justify-center mx-auto mb-5 text-rose-500">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-bold mb-2 font-display text-slate-900">
              Gián đoạn kết nối trạm thám hiểm
            </h1>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              {parsedError}
            </p>
            <button
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-105 text-slate-950 font-bold text-sm transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Tải lại ứng dụng
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
