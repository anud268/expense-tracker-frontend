import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2, Eye, Download, FileSpreadsheet, FileText, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { api, download } from '../services/api';
import { RootState } from '../store/store';
import { Card, Empty, Modal, Confirm, PageHead } from '../components/ui';
import TransactionForm from '../components/TransactionForm';
import { fmtMoney, fmtDate, TYPE_META, TX_TYPES } from '../utils/format';
import { useIsMobile } from '../hooks/useViewport';

export default function Transactions() {
  const sym = useSelector((s: RootState) => s.app.user?.currencySymbol || '₹');
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState<any[]>([]); const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(''); const [type, setType] = useState(''); const [category, setCategory] = useState(''); const [account, setAccount] = useState('');
  const [from, setFrom] = useState(''); const [to, setTo] = useState(''); const [sort, setSort] = useState('-date');
  const [page, setPage] = useState(1); const [pages, setPages] = useState(1); const [total, setTotal] = useState(0);
  const [cats, setCats] = useState<any[]>([]); const [accts, setAccts] = useState<any[]>([]);
  const [modal, setModal] = useState(false); const [editing, setEditing] = useState<any>(null); const [viewing, setViewing] = useState<any>(null); const [del, setDel] = useState<any>(null); const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const q: any = { page, limit: 15, sort }; if (search) q.search = search; if (type) q.type = type; if (category) q.category = category; if (account) q.account = account; if (from) q.from = from; if (to) q.to = to;
      const r = await api.get('/transactions', { params: q });
      setItems(r.data.data); setPages(r.data.pagination.pages); setTotal(r.data.pagination.total);
    } catch (e: any) { toast.error(e.message); } finally { setLoading(false); }
  };
  useEffect(() => { api.get('/categories').then(r => setCats(r.data.data)); api.get('/accounts').then(r => setAccts(r.data.data)); }, []);
  useEffect(() => { load(); }, [search, type, category, account, from, to, sort, page]);
  useEffect(() => { if (params.get('action') === 'new') { setEditing(null); setModal(true); params.delete('action'); setParams(params, { replace: true }); } }, []);

  const exportQs = () => { const q = new URLSearchParams(); if (type) q.set('type', type); if (category) q.set('category', category); if (account) q.set('account', account); if (from) q.set('from', from); if (to) q.set('to', to); return q.toString(); };
  const doDelete = async () => { setDeleting(true); try { await api.delete(`/transactions/${del._id}`); toast.success('Deleted — balance reversed'); setDel(null); load(); } catch (e: any) { toast.error(e.message); } setDeleting(false); };
  const openEdit = (t: any) => { setEditing({ ...t, category: t.category?._id || '', account: t.account?._id || '', destinationAccount: t.destinationAccount?._id || '', savingsGoal: t.savingsGoal?._id || '', date: String(t.date).slice(0, 10) }); setModal(true); };

  const pagination = (
    <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-slate-100 dark:border-slate-800 text-sm">
      <span className="text-slate-500 truncate">Page {page} of {pages || 1} · {total} total</span>
      <div className="flex gap-2 shrink-0">
        <button className="btn-icon btn-ghost" disabled={page <= 1} aria-label="Previous page" onClick={() => setPage(page - 1)}><ChevronLeft size={18} /></button>
        <button className="btn-icon btn-ghost" disabled={page >= pages} aria-label="Next page" onClick={() => setPage(page + 1)}><ChevronRight size={18} /></button>
      </div>
    </div>
  );

  return (
    <div className="animate-in">
      <PageHead title="Transactions" desc={`${total} transactions · income, expense, debit, credit, transfers & savings`}>
        <button className="btn btn-ghost" onClick={() => download(`/reports/export/csv?${exportQs()}`, 'transactions.csv')}><Download size={15} /> CSV</button>
        <button className="btn btn-ghost" onClick={() => download(`/reports/export/excel?${exportQs()}`, 'transactions.xlsx')}><FileSpreadsheet size={15} /> Excel</button>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModal(true); }}><Plus size={16} /> Add</button>
      </PageHead>

      <Card className="mb-3 sm:mb-4">
        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3">
          <div className="relative min-[480px]:col-span-2 md:col-span-1 xl:col-span-1">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input className="input !pl-10" placeholder="Search title / notes…" aria-label="Search transactions" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <select className="input" value={type} onChange={e => { setType(e.target.value); setPage(1); }} aria-label="Filter by type"><option value="">All types</option>{TX_TYPES.map(t => <option key={t} value={t}>{TYPE_META[t].label}</option>)}</select>
          <select className="input" value={category} onChange={e => { setCategory(e.target.value); setPage(1); }} aria-label="Filter by category"><option value="">All categories</option>{cats.map((c: any) => <option key={c._id} value={c._id}>{c.name}</option>)}</select>
          <select className="input" value={account} onChange={e => { setAccount(e.target.value); setPage(1); }} aria-label="Filter by account"><option value="">All accounts</option>{accts.map((a: any) => <option key={a._id} value={a._id}>{a.name}</option>)}</select>
          <input type="date" className="input" aria-label="From date" value={from} onChange={e => setFrom(e.target.value)} />
          <input type="date" className="input" aria-label="To date" value={to} onChange={e => setTo(e.target.value)} />
        </div>
        <div className="flex items-center gap-2 mt-3 -mx-1 px-1 overflow-x-auto no-scrollbar scroll-x-snap">
          <span className="text-xs font-semibold text-slate-500 shrink-0">Sort:</span>
          {[['-date', 'Newest first'], ['date', 'Oldest first'], ['-amount', 'Amount ↓'], ['amount', 'Amount ↑']].map(([v, l]) => <button key={v} onClick={() => setSort(v)} aria-pressed={sort === v} className={`btn btn-chip whitespace-nowrap shrink-0 ${sort === v ? 'btn-primary' : 'btn-ghost'}`}>{l}</button>)}
          {(search || type || category || account || from || to) && <button className="btn btn-ghost btn-chip whitespace-nowrap shrink-0" onClick={() => { setSearch(''); setType(''); setCategory(''); setAccount(''); setFrom(''); setTo(''); }}><X size={14} /> Clear filters</button>}
        </div>
      </Card>

      {loading ? <Card><p className="text-center py-10 text-slate-500">Loading transactions…</p></Card>
        : !items.length ? <Empty title="No transactions found" desc="Try adjusting filters, or add your first transaction." action={<button className="btn btn-primary" onClick={() => setModal(true)}><Plus size={16} /> Add Transaction</button>} />
        : <Card className="!p-0 overflow-hidden">
          {/* Phone & tablet: avatar rows with thumb-sized actions — no sideways table scroll */}
          <div className="lg:hidden divide-y divide-slate-100 dark:divide-slate-800">
            {items.map(t => (
              <div key={t._id} className="px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-extrabold text-lg" style={{ background: (TYPE_META[t.type]?.color || '#2563eb') + '1f', color: TYPE_META[t.type]?.color }} aria-hidden>{TYPE_META[t.type]?.sign}</span>
                  <div className="flex-1 min-w-0">
                    <b className="block truncate text-[15px]">{t.title}</b>
                    <p className="text-xs text-slate-400 truncate">{[t.category?.name || 'Uncategorised', t.account?.name + (t.type === 'transfer' && t.destinationAccount ? ` → ${t.destinationAccount.name}` : ''), fmtDate(t.date)].filter(Boolean).join(' · ')}</p>
                  </div>
                  <b className="text-[15px] shrink-0 [font-variant-numeric:tabular-nums]" style={{ color: TYPE_META[t.type]?.color }}>{TYPE_META[t.type]?.sign}{fmtMoney(t.amount, sym)}</b>
                </div>
                <div className="flex gap-2 mt-3">
                  <button className="btn btn-ghost btn-chip flex-1" onClick={() => setViewing(t)}><Eye size={15} /> View</button>
                  <button className="btn btn-ghost btn-chip flex-1" onClick={() => openEdit(t)}><Pencil size={15} /> Edit</button>
                  <button className="btn btn-danger btn-chip flex-1" onClick={() => setDel(t)}><Trash2 size={15} /> Delete</button>
                </div>
              </div>
            ))}
          </div>
          {/* Desktop: full table */}
          <div className="hidden lg:block overflow-x-auto border-t border-slate-100 dark:border-slate-800"><table className="w-full min-w-[720px]">
            <thead className="bg-slate-50 dark:bg-slate-800 text-left text-xs uppercase text-slate-500"><tr><th>Date</th><th>Title</th><th>Type</th><th>Category</th><th>Account</th><th>Method</th><th className="text-right">Amount</th><th className="text-right">Actions</th></tr></thead>
            <tbody>{items.map(t => <tr key={t._id} className="border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <td className="whitespace-nowrap">{fmtDate(t.date)}</td>
              <td><b className="block max-w-[200px] truncate">{t.title}</b>{t.description && <span className="text-xs text-slate-400 block max-w-[200px] truncate">{t.description}</span>}</td>
              <td><span className="px-2 py-1 rounded-full text-xs font-semibold text-white whitespace-nowrap" style={{ background: TYPE_META[t.type]?.color }}>{TYPE_META[t.type]?.label}</span></td>
              <td>{t.category?.name || '—'}</td><td>{t.account?.name}{t.type === 'transfer' && t.destinationAccount && <span className="text-slate-400"> → {t.destinationAccount.name}</span>}</td><td className="capitalize">{t.paymentMethod}</td>
              <td className="text-right font-bold whitespace-nowrap [font-variant-numeric:tabular-nums]" style={{ color: TYPE_META[t.type]?.color }}>{TYPE_META[t.type]?.sign}{fmtMoney(t.amount, sym)}</td>
              <td><div className="flex gap-1.5 justify-end">
                <button className="btn-icon btn-ghost" title="View" aria-label="View transaction" onClick={() => setViewing(t)}><Eye size={16} /></button>
                <button className="btn-icon btn-ghost" title="Edit" aria-label="Edit transaction" onClick={() => openEdit(t)}><Pencil size={16} /></button>
                <button className="btn-icon btn-danger" title="Delete" aria-label="Delete transaction" onClick={() => setDel(t)}><Trash2 size={16} /></button>
              </div></td></tr>)}
            </tbody></table></div>
          {pagination}
        </Card>}

      <Modal open={modal} title={editing ? 'Edit Transaction' : 'Add Transaction'} onClose={() => setModal(false)} wide>
        <TransactionForm initial={editing} onDone={() => { setModal(false); load(); }} onCancel={() => setModal(false)} />
      </Modal>

      <Modal open={!!viewing} title="Transaction Details" onClose={() => setViewing(null)}>
        {viewing && <div className="space-y-1 text-sm">
          {[['Title', viewing.title], ['Type', TYPE_META[viewing.type]?.label], ['Amount', fmtMoney(viewing.amount, sym)], ['Category', viewing.category?.name || '—'], ['Account', viewing.account?.name], ...(viewing.type === 'transfer' ? [['Destination', viewing.destinationAccount?.name || '—']] : []), ...(viewing.savingsGoal ? [['Savings goal', viewing.savingsGoal.name]] : []), ['Date', fmtDate(viewing.date)], ['Payment method', viewing.paymentMethod], ['Notes', viewing.description || '—'], ['Created', fmtDate(viewing.createdAt)], ['Updated', fmtDate(viewing.updatedAt)]].map(([k, v]: any) => <div key={k} className="flex justify-between gap-4 border-b border-slate-100 dark:border-slate-800 py-2.5"><span className="text-slate-500 shrink-0">{k}</span><b className="text-right min-w-0 break-words">{v}</b></div>)}
          {viewing.attachment && <a href={viewing.attachment} target="_blank" rel="noreferrer" className="inline-flex items-center min-h-[44px] text-blue-600 underline">View receipt attachment</a>}
        </div>}
      </Modal>
      <Confirm open={!!del} title={`Delete "${del?.title}"?`} onConfirm={doDelete} onClose={() => setDel(null)} loading={deleting} />
    </div>
  );
}

export function CalendarPage() {
  const sym = useSelector((s: RootState) => s.app.user?.currencySymbol || '₹');
  const isMobile = useIsMobile();
  const now = new Date(); const [cursor, setCursor] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
  const [items, setItems] = useState<any[]>([]); const [selected, setSelected] = useState<string[]>([]); const [selectedDay, setSelectedDay] = useState('');
  const year = cursor.getFullYear(), month = cursor.getMonth();
  useEffect(() => {
    const from = new Date(year, month, 1).toISOString().slice(0, 10), to = new Date(year, month + 1, 0).toISOString().slice(0, 10);
    api.get('/transactions/calendar', { params: { from, to } }).then(r => setItems(r.data.data)).catch((e: any) => toast.error(e.message));
    setSelected([]); setSelectedDay('');
  }, [year, month]);
  const firstDow = new Date(year, month, 1).getDay(); const days = new Date(year, month + 1, 0).getDate();
  const byDay: Record<string, any[]> = {}; items.forEach(t => { const k = String(t.date).slice(0, 10); (byDay[k] = byDay[k] || []).push(t); });
  const isToday = (d: number) => new Date().toDateString() === new Date(year, month, d).toDateString();
  const monthIn = items.filter(t => ['income', 'credit'].includes(t.type)).reduce((s, t) => s + t.amount, 0);
  const monthOut = items.filter(t => ['expense', 'debit'].includes(t.type)).reduce((s, t) => s + t.amount, 0);

  return (
    <div className="animate-in">
      <PageHead title="Financial Calendar" desc={`${cursor.toLocaleString('en-IN', { month: 'long', year: 'numeric' })} · In ${fmtMoney(monthIn, sym)} · Out ${fmtMoney(monthOut, sym)}`}>
        <button className="btn btn-ghost" aria-label="Previous month" onClick={() => setCursor(new Date(year, month - 1, 1))}><ChevronLeft size={18} /></button>
        <button className="btn btn-ghost" onClick={() => setCursor(new Date(now.getFullYear(), now.getMonth(), 1))}>Today</button>
        <button className="btn btn-ghost" aria-label="Next month" onClick={() => setCursor(new Date(year, month + 1, 1))}><ChevronRight size={18} /></button>
      </PageHead>
      <Card className="!p-2.5 sm:!p-5">
        <div className="grid grid-cols-7 text-center text-[10px] sm:text-xs font-bold uppercase text-slate-400 mb-1.5">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d} className="py-1">{isMobile ? d[0] : d}</div>)}</div>
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {Array.from({ length: firstDow }).map((_, i) => <div key={'b' + i} />)}
          {Array.from({ length: days }).map((_, i) => { const d = i + 1; const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`; const dayTx = byDay[key] || [];
            return <button key={d} onClick={() => { setSelected(dayTx.map(t => t._id)); setSelectedDay(key); }} aria-label={`${d} ${cursor.toLocaleString('en-IN', { month: 'long' })}${dayTx.length ? `, ${dayTx.length} transactions` : ''}`} className={`min-h-[54px] sm:min-h-[84px] text-left rounded-lg sm:rounded-xl border p-1 sm:p-1.5 align-top transition active:scale-[.97] ${selectedDay === key ? 'ring-2 ring-blue-500 border-blue-300 ' : ''}${isToday(d) ? 'border-blue-500 bg-blue-50 dark:bg-blue-950' : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
              <span className={`text-xs sm:text-sm font-bold ${isToday(d) ? 'text-blue-600' : ''}`}>{d}</span>
              {/* Phones: colour dots legible at 44px-wide cells; chips would be unreadable */}
              {dayTx.length > 0 && (
                <span className="sm:hidden flex gap-1 mt-1.5 px-0.5" aria-hidden>
                  {dayTx.slice(0, 3).map((t: any) => <span key={t._id} className="w-1.5 h-1.5 rounded-full" style={{ background: TYPE_META[t.type]?.color }} />)}
                  {dayTx.length > 3 && <span className="text-[8px] leading-none text-slate-400 font-bold">+{dayTx.length - 3}</span>}
                </span>
              )}
              {/* sm+: amount chips */}
              <span className="hidden sm:block space-y-0.5 mt-1">
                {dayTx.slice(0, 3).map((t: any) => <span key={t._id} className="block text-[10px] truncate rounded px-1 py-0.5 text-white" style={{ background: TYPE_META[t.type]?.color }}>{TYPE_META[t.type]?.sign}{fmtMoney(t.amount, sym)} {t.title}</span>)}
                {dayTx.length > 3 && <span className="block text-[10px] text-slate-400">+{dayTx.length - 3} more</span>}
              </span>
            </button>; })}
        </div>
        <p className="sm:hidden text-[11px] text-slate-400 mt-2 px-1">Tap a day with dots to see its transactions below.</p>
      </Card>
      <Card className="mt-3 sm:mt-4">
        <h3 className="font-bold mb-2 sm:mb-3">Transactions on selected day</h3>
        {selected.length ? items.filter(t => selected.includes(t._id)).map(t => (
          <div key={t._id} className="flex items-center justify-between gap-3 text-sm py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
            <span className="flex-1 min-w-0"><b className="block truncate">{t.title}</b><span className="text-xs text-slate-400 block truncate">{t.category?.name || '—'} · {t.account?.name || ''}</span></span>
            <b className="shrink-0 [font-variant-numeric:tabular-nums]" style={{ color: TYPE_META[t.type]?.color }}>{TYPE_META[t.type]?.sign}{fmtMoney(t.amount, sym)}</b>
          </div>)) : <p className="text-sm text-slate-500">Tap a day with transactions to see details here. <Link className="text-blue-600 inline-flex items-center min-h-[32px]" to="/transactions">Go to Transactions →</Link></p>}
      </Card>
    </div>
  );
}
