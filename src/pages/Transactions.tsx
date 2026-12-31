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

  return (
    <div className="animate-in">
      <PageHead title="Transactions" desc={`${total} transactions · income, expense, debit, credit, transfers & savings`}>
        <button className="btn btn-ghost" onClick={() => download(`/reports/export/csv?${exportQs()}`, 'transactions.csv')}><Download size={15} /> CSV</button>
        <button className="btn btn-ghost" onClick={() => download(`/reports/export/excel?${exportQs()}`, 'transactions.xlsx')}><FileSpreadsheet size={15} /> Excel</button>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModal(true); }}><Plus size={16} /> Add Transaction</button>
      </PageHead>

      <Card className="mb-4">
        <div className="grid md:grid-cols-3 xl:grid-cols-6 gap-3">
          <div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="input !pl-9" placeholder="Search title / notes…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} /></div>
          <select className="input" value={type} onChange={e => { setType(e.target.value); setPage(1); }}><option value="">All types</option>{TX_TYPES.map(t => <option key={t} value={t}>{TYPE_META[t].label}</option>)}</select>
          <select className="input" value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}><option value="">All categories</option>{cats.map((c: any) => <option key={c._id} value={c._id}>{c.name}</option>)}</select>
          <select className="input" value={account} onChange={e => { setAccount(e.target.value); setPage(1); }}><option value="">All accounts</option>{accts.map((a: any) => <option key={a._id} value={a._id}>{a.name}</option>)}</select>
          <input type="date" className="input" value={from} onChange={e => setFrom(e.target.value)} />
          <input type="date" className="input" value={to} onChange={e => setTo(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2 mt-3 items-center">
          <span className="text-xs font-semibold text-slate-500">Sort:</span>
          {[['-date', 'Newest first'], ['date', 'Oldest first'], ['-amount', 'Amount ↓'], ['amount', 'Amount ↑']].map(([v, l]) => <button key={v} onClick={() => setSort(v)} className={`btn !py-1 !px-2.5 text-xs ${sort === v ? 'btn-primary' : 'btn-ghost'}`}>{l}</button>)}
          {(search || type || category || account || from || to) && <button className="btn btn-ghost !py-1 text-xs" onClick={() => { setSearch(''); setType(''); setCategory(''); setAccount(''); setFrom(''); setTo(''); }}><X size={13} /> Clear filters</button>}
        </div>
      </Card>

      {loading ? <Card><p className="text-center py-10 text-slate-500">Loading transactions…</p></Card>
        : !items.length ? <Empty title="No transactions found" desc="Try adjusting filters, or add your first transaction." action={<button className="btn btn-primary" onClick={() => setModal(true)}><Plus size={16} /> Add Transaction</button>} />
        : <Card className="!p-0 overflow-hidden">
          <div className="overflow-x-auto"><table className="w-full min-w-[820px]">
            <thead className="bg-slate-50 dark:bg-slate-800 text-left text-xs uppercase text-slate-500"><tr><th>Date</th><th>Title</th><th>Type</th><th>Category</th><th>Account</th><th>Method</th><th className="text-right">Amount</th><th className="text-right">Actions</th></tr></thead>
            <tbody>{items.map(t => <tr key={t._id} className="border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <td className="whitespace-nowrap">{fmtDate(t.date)}</td>
              <td><b className="block max-w-[220px] truncate">{t.title}</b>{t.description && <span className="text-xs text-slate-400 block max-w-[220px] truncate">{t.description}</span>}</td>
              <td><span className="px-2 py-1 rounded-full text-xs font-semibold text-white whitespace-nowrap" style={{ background: TYPE_META[t.type]?.color }}>{TYPE_META[t.type]?.label}</span></td>
              <td>{t.category?.name || '—'}</td><td>{t.account?.name}{t.type === 'transfer' && t.destinationAccount && <span className="text-slate-400"> → {t.destinationAccount.name}</span>}</td><td className="capitalize">{t.paymentMethod}</td>
              <td className="text-right font-bold whitespace-nowrap" style={{ color: TYPE_META[t.type]?.color }}>{TYPE_META[t.type]?.sign}{fmtMoney(t.amount, sym)}</td>
              <td><div className="flex gap-1 justify-end">
                <button className="btn-ghost btn !p-2" title="View" onClick={() => setViewing(t)}><Eye size={15} /></button>
                <button className="btn-ghost btn !p-2" title="Edit" onClick={() => { setEditing({ ...t, category: t.category?._id || '', account: t.account?._id || '', destinationAccount: t.destinationAccount?._id || '', savingsGoal: t.savingsGoal?._id || '', date: String(t.date).slice(0, 10) }); setModal(true); }}><Pencil size={15} /></button>
                <button className="btn-danger btn !p-2" title="Delete" onClick={() => setDel(t)}><Trash2 size={15} /></button>
              </div></td></tr>)}
            </tbody></table></div>
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 dark:border-slate-800 text-sm">
            <span className="text-slate-500">Page {page} of {pages || 1} · {total} total</span>
            <div className="flex gap-2"><button className="btn btn-ghost !py-1.5" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft size={15} /></button><button className="btn btn-ghost !py-1.5" disabled={page >= pages} onClick={() => setPage(page + 1)}><ChevronRight size={15} /></button></div>
          </div>
        </Card>}

      <Modal open={modal} title={editing ? 'Edit Transaction' : 'Add Transaction'} onClose={() => setModal(false)} wide>
        <TransactionForm initial={editing} onDone={() => { setModal(false); load(); }} onCancel={() => setModal(false)} />
      </Modal>

      <Modal open={!!viewing} title="Transaction Details" onClose={() => setViewing(null)}>
        {viewing && <div className="space-y-3 text-sm">
          {[['Title', viewing.title], ['Type', TYPE_META[viewing.type]?.label], ['Amount', fmtMoney(viewing.amount, sym)], ['Category', viewing.category?.name || '—'], ['Account', viewing.account?.name], ...(viewing.type === 'transfer' ? [['Destination', viewing.destinationAccount?.name || '—']] : []), ...(viewing.savingsGoal ? [['Savings goal', viewing.savingsGoal.name]] : []), ['Date', fmtDate(viewing.date)], ['Payment method', viewing.paymentMethod], ['Notes', viewing.description || '—'], ['Created', fmtDate(viewing.createdAt)], ['Updated', fmtDate(viewing.updatedAt)]].map(([k, v]: any) => <div key={k} className="flex justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-2"><span className="text-slate-500">{k}</span><b className="text-right">{v}</b></div>)}
          {viewing.attachment && <a href={viewing.attachment} target="_blank" className="text-blue-600 underline">View receipt attachment</a>}
        </div>}
      </Modal>
      <Confirm open={!!del} title={`Delete "${del?.title}"?`} onConfirm={doDelete} onClose={() => setDel(null)} loading={deleting} />
    </div>
  );
}

export function CalendarPage() {
  const sym = useSelector((s: RootState) => s.app.user?.currencySymbol || '₹');
  const now = new Date(); const [cursor, setCursor] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
  const [items, setItems] = useState<any[]>([]); const [selected, setSelected] = useState<string[]>([]);
  const year = cursor.getFullYear(), month = cursor.getMonth();
  useEffect(() => {
    const from = new Date(year, month, 1).toISOString().slice(0, 10), to = new Date(year, month + 1, 0).toISOString().slice(0, 10);
    api.get('/transactions/calendar', { params: { from, to } }).then(r => setItems(r.data.data)).catch((e: any) => toast.error(e.message));
  }, [year, month]);
  const firstDow = new Date(year, month, 1).getDay(); const days = new Date(year, month + 1, 0).getDate();
  const byDay: Record<string, any[]> = {}; items.forEach(t => { const k = String(t.date).slice(0, 10); (byDay[k] = byDay[k] || []).push(t); });
  const isToday = (d: number) => new Date().toDateString() === new Date(year, month, d).toDateString();
  const monthIn = items.filter(t => ['income', 'credit'].includes(t.type)).reduce((s, t) => s + t.amount, 0);
  const monthOut = items.filter(t => ['expense', 'debit'].includes(t.type)).reduce((s, t) => s + t.amount, 0);
  return (
    <div className="animate-in">
      <PageHead title="Financial Calendar" desc={`${cursor.toLocaleString('en-IN', { month: 'long', year: 'numeric' })} · In ${fmtMoney(monthIn, sym)} · Out ${fmtMoney(monthOut, sym)}`}>
        <button className="btn btn-ghost" onClick={() => setCursor(new Date(year, month - 1, 1))}><ChevronLeft size={16} /></button>
        <button className="btn btn-ghost" onClick={() => setCursor(new Date(now.getFullYear(), now.getMonth(), 1))}>Today</button>
        <button className="btn btn-ghost" onClick={() => setCursor(new Date(year, month + 1, 1))}><ChevronRight size={16} /></button>
      </PageHead>
      <Card>
        <div className="grid grid-cols-7 text-center text-xs font-bold uppercase text-slate-400 mb-2">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d} className="py-1">{d}</div>)}</div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDow }).map((_, i) => <div key={'b' + i} />)}
          {Array.from({ length: days }).map((_, i) => { const d = i + 1; const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`; const dayTx = byDay[key] || [];
            return <button key={d} onClick={() => setSelected(dayTx.map(t => t._id))} className={`min-h-[84px] text-left rounded-xl border p-1.5 align-top transition ${isToday(d) ? 'border-blue-500 bg-blue-50 dark:bg-blue-950' : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
              <span className={`text-xs font-bold ${isToday(d) ? 'text-blue-600' : ''}`}>{d}</span>
              <div className="space-y-0.5 mt-1">{dayTx.slice(0, 3).map((t: any) => <p key={t._id} className="text-[10px] truncate rounded px-1 py-0.5 text-white" style={{ background: TYPE_META[t.type]?.color }}>{TYPE_META[t.type]?.sign}{fmtMoney(t.amount, sym)} {t.title}</p>)}{dayTx.length > 3 && <p className="text-[10px] text-slate-400">+{dayTx.length - 3} more</p>}</div>
            </button>; })}
        </div>
      </Card>
      <Card className="mt-4">
        <h3 className="font-bold mb-3">Transactions on selected day</h3>
        {selected.length ? items.filter(t => selected.includes(t._id)).map(t => <div key={t._id} className="flex justify-between text-sm py-2 border-b border-slate-100 dark:border-slate-800 last:border-0"><span><b>{t.title}</b> <span className="text-slate-400">· {t.category?.name || ''}</span></span><b style={{ color: TYPE_META[t.type]?.color }}>{TYPE_META[t.type]?.sign}{fmtMoney(t.amount, sym)}</b></div>) : <p className="text-sm text-slate-500">Click a day with transactions to see details here. <Link className="text-blue-600" to="/transactions">Go to Transactions →</Link></p>}
      </Card>
    </div>
  );
}
