import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Loader2 } from 'lucide-react';
import { fmtMoney } from '../utils/format';
import { useBodyScrollLock } from '../hooks/useViewport';

export const Card = ({ className = '', children }: any) => <div className={`card ${className}`}>{children}</div>;

export const Stat = ({ icon, label, value, sub, color = '#2563eb', symbol = '₹' }: any) => (
  <div className="card flex items-start gap-3 sm:gap-4 animate-in min-w-0">
    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shrink-0 text-base sm:text-lg" style={{ background: color + '18', color }}>{icon}</div>
    <div className="min-w-0 flex-1">
      <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="text-xl min-[480px]:text-lg 2xl:text-[22px] font-extrabold leading-snug break-words [font-variant-numeric:tabular-nums]">{typeof value === 'number' ? fmtMoney(value, symbol) : value}</p>
      {sub && <p className="text-xs text-slate-500 break-words">{sub}</p>}
    </div>
  </div>
);

export const Skeleton = () => (
  <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4" aria-label="Loading">
    {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <div key={i} className="card animate-pulse h-24 sm:h-28"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-3" /><div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-2/3" /></div>)}
  </div>
);

export const Empty = ({ title, desc, action }: any) => (
  <div className="card p-6 sm:p-10 text-center">
    <div className="text-4xl mb-2" aria-hidden>🗂️</div>
    <h3 className="font-bold">{title}</h3>
    <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">{desc}</p>
    {action && <div className="mt-4 flex justify-center [&>*]:w-full min-[420px]:[&>*]:w-auto">{action}</div>}
  </div>
);

export function Modal({ open, title, onClose, children, wide }: any) {
  useBodyScrollLock(!!open);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  // Portal to <body> so the modal is never trapped under the navbar/header.
  // Mobile: bottom sheet (thumb-friendly). sm+: centred dialog.
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm animate-fade" onClick={onClose} />
      <div className={`relative bg-white dark:bg-slate-900 w-full ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'} max-h-[94dvh] sm:max-h-[90vh] flex flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl shadow-2xl animate-sheet sm:animate-pop`}>
        {/* Sheet grab-handle (phones only) */}
        <div className="sm:hidden pt-2 pb-1 flex justify-center shrink-0" aria-hidden><div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" /></div>
        <div className="shrink-0 bg-white dark:bg-slate-900 flex items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="font-bold text-base sm:text-lg truncate">{title}</h2>
          <button onClick={onClose} className="btn-icon btn-ghost shrink-0" aria-label="Close dialog"><X size={20} /></button>
        </div>
        <div className="overflow-y-auto px-4 sm:px-6 py-4 sm:py-6 pb-safe">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function Confirm({ open, title, onConfirm, onClose, loading }: any) {
  return <Modal open={open} title={title} onClose={onClose}>
    <p className="text-sm text-slate-500 mb-6">This action cannot be undone. Related balances will be recalculated automatically.</p>
    <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
      <button className="btn btn-ghost w-full sm:w-auto" onClick={onClose}>Cancel</button>
      <button className="btn bg-red-600 text-white hover:bg-red-700 w-full sm:w-auto" onClick={onConfirm} disabled={loading}>{loading ? <Loader2 className="animate-spin" size={16} /> : null} Delete</button>
    </div>
  </Modal>;
}

const RANGE_LABELS: Record<string, string> = { today: 'Today', week: 'This Week', month: 'This Month', last_month: 'Last Month', year: 'This Year', custom: 'Custom', all: 'All' };
export const RangePicker = ({ range, setRange, from, setFrom, to, setTo }: any) => (
  <div>
    {/* One swipeable row on phones instead of a wrapping block of tiny pills */}
    <div className="-mx-3 px-3 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar scroll-x-snap" role="tablist" aria-label="Date range">
      <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 w-max sm:w-auto py-0.5">
        {Object.keys(RANGE_LABELS).map(r => (
          <button key={r} role="tab" aria-selected={range === r} onClick={() => setRange(r)} className={`btn btn-chip whitespace-nowrap shrink-0 ${range === r ? 'btn-primary' : 'btn-ghost'}`}>{RANGE_LABELS[r]}</button>
        ))}
      </div>
    </div>
    {range === 'custom' && (
      <div className="flex items-center gap-2 mt-3 animate-pop">
        <input type="date" aria-label="From date" className="input flex-1 min-w-0" value={from} onChange={e => setFrom(e.target.value)} />
        <span className="text-slate-400 shrink-0" aria-hidden>→</span>
        <input type="date" aria-label="To date" className="input flex-1 min-w-0" value={to} onChange={e => setTo(e.target.value)} />
      </div>
    )}
  </div>
);

export const Progress = ({ pct, color = '#2563eb' }: any) => (
  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden"><div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.min(100, pct)}%`, background: pct >= 100 ? '#dc2626' : color }} /></div>
);

export function useRange() {
  const [range, setRange] = React.useState('month');
  const [from, setFrom] = React.useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10));
  const [to, setTo] = React.useState(() => new Date().toISOString().slice(0, 10));
  const params = React.useMemo(() => range === 'custom' ? { range, from, to } : range === 'all' ? {} : { range }, [range, from, to]);
  return { range, setRange, from, setFrom, to, setTo, params };
}

export const PageHead = ({ title, desc, children }: any) => (
  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-start sm:justify-between gap-3 sm:gap-4 mb-4 sm:mb-5">
    <div className="min-w-0">
      <h1 className="text-[22px] sm:text-2xl font-extrabold leading-tight break-words">{title}</h1>
      {desc && <p className="text-sm text-slate-500 mt-1 break-words">{desc}</p>}
    </div>
    {children && (
      <div className="flex gap-2 w-full sm:w-auto sm:shrink-0 [&>*]:flex-1 sm:[&>*]:flex-none [&>*]:justify-center">{children}</div>
    )}
  </div>
);
