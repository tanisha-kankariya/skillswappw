import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => {
        const styles = {
          success:
            'bg-emerald-950/95 border-emerald-500/40 text-emerald-50 shadow-emerald-950/30',
          error:
            'bg-rose-950/95 border-rose-500/40 text-rose-50 shadow-rose-950/30',
          warning:
            'bg-amber-950/95 border-amber-500/40 text-amber-50 shadow-amber-950/30',
          info: 'bg-slate-900/95 border-violet-500/40 text-slate-50 shadow-slate-950/30',
        }[t.kind];

        const Icon = {
          success: CheckCircle2,
          error: AlertCircle,
          warning: AlertTriangle,
          info: Info,
        }[t.kind];

        return (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto animate-fade-up flex items-start gap-3 rounded-xl border px-4 py-3 shadow-xl backdrop-blur-md ${styles}`}
          >
            <Icon className="w-5 h-5 shrink-0 mt-0.5 opacity-90" />
            <p className="text-sm font-medium leading-snug flex-1">{t.message}</p>
            <button
              onClick={() => dismissToast(t.id)}
              className="opacity-60 hover:opacity-100 transition-opacity"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
