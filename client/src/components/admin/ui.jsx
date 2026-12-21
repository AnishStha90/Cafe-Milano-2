import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export function PageTitle({ title, subtitle, actions }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl font-bold uppercase tracking-tight md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-espresso/60">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Btn({ variant = 'primary', className = '', children, ...props }) {
  const v = {
    primary: 'bg-red text-white hover:bg-red-deep',
    dark: 'bg-espresso text-cream hover:bg-deep',
    ghost: 'border border-espresso/15 hover:border-espresso/40 bg-white',
    danger: 'bg-white text-red border border-red/30 hover:bg-red hover:text-white',
  }[variant];
  return (
    <button type="button" className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-colors disabled:opacity-60 ${v} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Card({ className = '', children }) {
  return <div className={`rounded-2xl border border-espresso/10 bg-white p-5 md:p-6 ${className}`}>{children}</div>;
}

export function Field({ label, error, children, hint, className = '', as: Tag = 'label' }) {
  return (
    <Tag className={`block ${className}`}>
      <span className="text-xs font-semibold uppercase tracking-wider text-espresso/60">{label}</span>
      <div className="mt-1.5">{children}</div>
      {(error || hint) && <span className={`mt-1 block text-xs ${error ? 'text-red' : 'text-espresso/50'}`}>{error || hint}</span>}
    </Tag>
  );
}

export const inputCls = 'w-full rounded-xl border border-espresso/15 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-red focus:ring-2 focus:ring-red/15';

export function Modal({ open, title, onClose, children, footer }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    ref.current?.querySelector('input, textarea, select, button')?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} className="flex max-h-[92svh] w-full max-w-3xl flex-col rounded-t-3xl bg-[#faf6ef] sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-espresso/10 px-6 py-4">
          <h2 className="font-display text-xl font-bold uppercase">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-espresso/5"><X className="h-5 w-5" /></button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-espresso/10 px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function StatusPill({ status }) {
  const c = {
    new: 'bg-red/10 text-red',
    'in-progress': 'bg-gold/20 text-brown',
    resolved: 'bg-green/10 text-green',
    archived: 'bg-espresso/10 text-espresso/60',
    subscribed: 'bg-green/10 text-green',
    unsubscribed: 'bg-espresso/10 text-espresso/60',
  }[status] || 'bg-espresso/10';
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${c}`}>{status}</span>;
}

export function Empty({ children }) {
  return <p className="rounded-2xl border border-dashed border-espresso/20 p-10 text-center text-espresso/60">{children}</p>;
}

export function Notice({ kind = 'error', children }) {
  if (!children) return null;
  return <p role={kind === 'error' ? 'alert' : 'status'} className={`rounded-xl px-4 py-3 text-sm ${kind === 'error' ? 'bg-red/10 text-red' : 'bg-green/10 text-green'}`}>{children}</p>;
}

export function Pager({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;
  return (
    <div className="mt-6 flex items-center justify-end gap-2 text-sm">
      <Btn variant="ghost" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</Btn>
      <span>Page {page} of {pages}</span>
      <Btn variant="ghost" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</Btn>
    </div>
  );
}
