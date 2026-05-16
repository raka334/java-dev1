import { CheckCircle, XCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

const icons = {
  success: <CheckCircle size={18} className="text-[var(--accent-green)]" />,
  error: <XCircle size={18} className="text-[var(--accent-red)]" />,
  info: <Info size={18} className="text-[#0052FF]" />,
};

const borders = {
  success: 'border-l-[var(--accent-green)]',
  error: 'border-l-[var(--accent-red)]',
  info: 'border-l-[#0052FF]',
};

export default function ToastContainer({ toasts, removeToast }: { toasts: Toast[], removeToast: (id: string) => void }) {
  return (
    <div className="fixed top-4 right-4 z-[60] flex flex-col gap-3 pointer-events-none">
      {toasts.map((toast, i) => (
        <div
          key={toast.id}
          className={`animate-slideInRight pointer-events-auto bg-[var(--bg-elevated)] rounded-lg shadow-lg border border-[var(--border-primary)] border-l-4 ${borders[toast.type]} min-w-[280px] max-w-sm flex items-center gap-3 px-4 py-3`}
          style={{ animationDelay: `${i * 50}ms` }}
        >
          <span className="shrink-0">{icons[toast.type]}</span>
          <p className="text-sm font-medium text-[var(--text-primary)] flex-1">{toast.message}</p>
          <button
            onClick={() => removeToast(toast.id)}
            className="shrink-0 p-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] rounded-md transition-colors"
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
