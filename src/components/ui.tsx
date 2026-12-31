import React from 'react';
import { createPortal } from 'react-dom';
import { X, Loader2 } from 'lucide-react';
import { fmtMoney } from '../utils/format';

export const Card = ({ className = '', children }: any) => <div className={`card p-5 ${className}`}>{children}</div>;
export const Stat = ({ icon, label, value, sub, color = '#2563eb', symbol = '₹' }: any) => (
  <div className="card p-5 flex items-start gap-4 animate-in">
    <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" style={{ background: color + '18', color }}>{icon}</div>
    <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500 truncate">{label}</p>
      <p className="text-xl font-extrabold truncate">{typeof value === 'number' ? fmtMoney(value, symbol) : value}</p>
      {sub && <p className="text-xs text-slate-500 truncate">{sub}</p>}</div>
  </div>
);
export const Skeleton = () => <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">{[1, 2, 3, 4, 5, 6, 7, 8].map(i => <div key={i} className="card p-5 animate-pulse h-28"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-3" /><div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-2/3" /></div>)}</div>;
export const Empty = ({ title, desc, action }: any) => (
  <div className="card p-10 text-center">
    <div className="text-4xl mb-2">🗂️</div><h3 className="font-bold">{title}</h3><p className="text-sm text-slate-500 mt-1">{desc}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);
export function Modal({ open, title, onClose, children, wide }: any) {
  if (!open) return null;
  // Portal to <body> so the modal is never trapped under the navbar/header
  // by an ancestor stacking context (e.g. the page's animate-in wrapper).
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-white dark:bg-slate-900 w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-xl animate-in`}>
        <div className="sticky top-0 bg-white dark:bg-slate-900 flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 z-10">
          <h2 className="font-bold text-lg">{title}</h2><button onClick={onClose} className="btn-ghost btn !px-2 !py-2 rounded-full"><X size={18} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>,
    document.body
  );
}
export function Confirm({ open, title, onConfirm, onClose, loading }: any) {
  return <Modal open={open} title={title} onClose={onClose}>
    <p className="text-sm text-slate-500 mb-6">This action cannot be undone. Related balances will be recalculated automatically.</p>
    <div className="flex gap-3 justify-end"><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
      <button className="btn bg-red-600 text-white hover:bg-red-700" onClick={onConfirm} disabled={loading}>{loading ? <Loader2 className="animate-spin" size={16} /> : null} Delete</button></div>
  </Modal>;
}
export const RangePicker = ({ range, setRange, from, setFrom, to, setTo }: any) => (
  <div className="flex flex-wrap items-center gap-2">
    {['today', 'week', 'month', 'last_month', 'year', 'custom', 'all'].map(r => (
      <button key={r} onClick={() => setRange(r)} className={`btn !py-1.5 !px-3 text-xs ${range === r ? 'btn-primary' : 'btn-ghost'}`}>{ { today: 'Today', week: 'This Week', month: 'This Month', last_month: 'Last Month', year: 'This Year', custom: 'Custom', all: 'All' }[r] }</button>
    ))}
    {range === 'custom' && <><input type="date" className="input !w-auto" value={from} onChange={e => setFrom(e.target.value)} /><span className="text-slate-400">→</span><input type="date" className="input !w-auto" value={to} onChange={e => setTo(e.target.value)} /></>}
  </div>
);
export const Progress = ({ pct, color = '#2563eb' }: any) => (
  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden"><div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, pct)}%`, background: pct >= 100 ? '#dc2626' : color }} /></div>
);
export function useRange() {
  const [range, setRange] = React.useState('month');
  const [from, setFrom] = React.useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10));
  const [to, setTo] = React.useState(() => new Date().toISOString().slice(0, 10));
  const params = React.useMemo(() => range === 'custom' ? { range, from, to } : range === 'all' ? {} : { range }, [range, from, to]);
  return { range, setRange, from, setFrom, to, setTo, params };
}
export const PageHead = ({ title, desc, children }: any) => (
  <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
    <div><h1 className="text-2xl font-extrabold">{title}</h1>{desc && <p className="text-sm text-slate-500 mt-0.5">{desc}</p>}</div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);
