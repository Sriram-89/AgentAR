import React from 'react';
import { AlertTriangle, CheckCircle2, Info, Sparkles, X } from 'lucide-react';

const TONE_MAP = {
  success: {
    box: 'border-emerald-200 bg-white',
    icon: CheckCircle2,
    iconClass: 'text-emerald-600',
    titleClass: 'text-slate-900',
  },
  memory: {
    box: 'border-blue-200 bg-white',
    icon: Sparkles,
    iconClass: 'text-blue-600',
    titleClass: 'text-slate-900',
  },
  warning: {
    box: 'border-amber-200 bg-white',
    icon: AlertTriangle,
    iconClass: 'text-amber-600',
    titleClass: 'text-slate-900',
  },
  info: {
    box: 'border-slate-200 bg-white',
    icon: Info,
    iconClass: 'text-slate-600',
    titleClass: 'text-slate-900',
  },
};

export default function ToastStack({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 left-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none"
    >
      {toasts.map((toast) => {
        const cfg = TONE_MAP[toast.tone] || TONE_MAP.info;
        const Icon = cfg.icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto border ${cfg.box} rounded-xl p-3.5 shadow-lg flex items-start gap-3`}
          >
            <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${cfg.iconClass}`} strokeWidth={1.75} />
            <div className="min-w-0 flex-1">
              <div className={`text-xs font-semibold ${cfg.titleClass}`}>{toast.title}</div>
              {toast.description && (
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
