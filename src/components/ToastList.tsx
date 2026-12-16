import { X } from 'lucide-react';
import type { ToastItem } from '../types/vocab';

interface ToastListProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastList({ toasts, onDismiss }: ToastListProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-16 right-4 z-50 flex max-w-[340px] flex-col gap-2 md:bottom-4"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-pop-in flex items-center gap-2.5 rounded-2xl border-[1.5px] border-[var(--ln)] bg-white p-3 text-xs font-extrabold text-[var(--ink)] shadow-[0_20px_40px_-14px_rgb(43_34_96_/_0.35)]"
        >
          <span
            aria-hidden="true"
            className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-sm ${
              toast.tone === 'success'
                ? 'bg-[var(--gs)] text-[var(--gd)]'
                : toast.tone === 'error'
                ? 'bg-[var(--rs)] text-[var(--rd)]'
                : 'bg-[var(--vs)] text-[var(--v2)]'
            }`}
          >
            {toast.tone === 'success' ? '✓' : toast.tone === 'error' ? '!' : 'i'}
          </span>
          <span className="flex-1">{toast.message}</span>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              onClick={toast.onAction}
              className="rounded-lg bg-[var(--vs)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--v2)]"
            >
              {toast.actionLabel}
            </button>
          )}
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Tutup notifikasi"
            className="text-[var(--fa)] hover:text-[var(--ink)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
