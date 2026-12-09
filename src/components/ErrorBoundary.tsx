import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('NODISC Application ErrorBoundary caught:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1F2B] flex items-center justify-center p-6 text-center"
        >
          <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-lg space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto border border-amber-200 dark:border-amber-800">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                حدث خطأ غير متوقع أثناء عرض الصفحة
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                نعتذر عن هذا الخلل المؤقت. يمكنك إعادة تحميل الصفحة للعودة إلى الصفحة الرئيسية لمركز نوديسك كلينك.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400" dir="ltr">
                An unexpected rendering error occurred. Please reload to return to NODISC Clinic Home.
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1B4965] hover:bg-[#143344] text-white text-sm font-bold transition-colors w-full cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>العودة إلى الرئيسية · Return Home</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
