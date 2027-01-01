import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Wallet, Repeat, Target, PiggyBank, CircleDollarSign, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';
import { api } from '../services/api';
import { RootState } from '../store/store';
import { Card, Empty, Modal, Confirm, PageHead, Progress } from '../components/ui';
import { fmtMoney, fmtDate } from '../utils/format';

// Generic CRUD page used by Accounts / Categories / Budgets
function CrudPage({ title, desc, endpoint, fields, renderCards, defaults, icon }: any) {
  const sym = useSelector((s: RootState) => s.app.user?.currencySymbol || '₹');
  const [items, setItems] = useState<any[]>([]); const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false); const [form, setForm] = useState<any>({}); const [editing, setEditing] = useState<any>(null);
  const [del, setDel] = useState<any>(null); const [extras, setExtras] = useState<any>({});
  const load = () => { setLoading(true); api.get(endpoint).then(r => setItems(r.data.data)).catch((e: any) => toast.error(e.message)).finally(() => setLoading(false)); };
  useEffect(load, []);
  useEffect(() => { fields.filter((f: any) => f.load).forEach((f: any) => { api.get(f.load).then(r => setExtras((p: any) => ({ ...p, [f.name]: r.data.data }))).catch(() => {}); }); }, []);

  const openNew = () => { setEditing(null); setForm({ ...defaults }); setModal(true); };
  const openEdit = (it: any) => { setEditing(it); const f: any = {}; fields.forEach((fd: any) => f[fd.name] = fd.name === 'category' ? (it.category?._id || '') : fd.type === 'date' ? String(it[fd.name] || '').slice(0, 10) : it[fd.name] ?? ''); setForm(f); setModal(true); };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try { if (editing) await api.put(`${endpoint}/${editing._id}`, form); else await api.post(endpoint, form); toast.success(editing ? 'Updated' : 'Created'); setModal(false); load(); } catch (e: any) { toast.error(e.message); }
  };
  const doDelete = async () => { try { await api.delete(`${endpoint}/${del._id}`); toast.success('Deleted'); setDel(null); load(); } catch (e: any) { toast.error(e.message); } };

  return (
    <div className="animate-in">
      <PageHead title={title} desc={desc}><button className="btn btn-primary" onClick={openNew}><Plus size={16} /> New {title.replace(/s$/, '').replace(/ies$/, 'y')}</button></PageHead>
      {loading ? <Card><p className="text-center py-10 text-slate-500">Loading…</p></Card>
        : !items.length ? <Empty title={`No ${title.toLowerCase()} yet`} desc={`Create your first ${title.toLowerCase().replace(/s$/, '')} to get started.`} action={<button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Create</button>} />
        : <div className="grid grid-cols-1 min-[560px]:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">{items.map(it => renderCards(it, { onEdit: () => openEdit(it), onDelete: () => setDel(it), sym, load }))}</div>}
      <Modal open={modal} title={editing ? `Edit` : `New`} onClose={() => setModal(false)}>
        <form onSubmit={submit} className="space-y-4">
          {fields.map((f: any) => (
            <div key={f.name}><label className="label">{f.label}{f.required ? ' *' : ''}</label>
              {f.kind === 'select' ? <select className="input" value={form[f.name] ?? ''} onChange={e => setForm({ ...form, [f.name]: e.target.value })} required={f.required}>
                {!f.required && <option value="">None</option>}{f.options?.map((o: any) => <option key={o.value || o._id} value={o.value || o._id}>{o.label || o.name}</option>)}{f.load && extras[f.name]?.map((o: any) => <option key={o._id} value={o._id}>{o.name}</option>)}
              </select>
                : f.kind === 'color' ? <div className="flex gap-2 items-center"><input type="color" value={form[f.name] || '#2563eb'} onChange={e => setForm({ ...form, [f.name]: e.target.value })} className="w-12 h-12 shrink-0 rounded cursor-pointer" /><input className="input flex-1" value={form[f.name] || ''} onChange={e => setForm({ ...form, [f.name]: e.target.value })} /></div>
                : <input type={f.type || 'text'} inputMode={f.type === 'number' ? 'decimal' : undefined} step={f.type === 'number' ? '0.01' : undefined} className="input" placeholder={f.placeholder} value={form[f.name] ?? ''} onChange={e => setForm({ ...form, [f.name]: e.target.value })} required={f.required} />}
            </div>
          ))}
          <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 sm:justify-end pt-2 pb-safe"><button type="button" className="btn btn-ghost w-full sm:w-auto min-h-[48px]" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary w-full sm:w-auto min-h-[48px]">{editing ? 'Update' : 'Create'}</button></div>
        </form>
      </Modal>
      <Confirm open={!!del} title={`Delete "${del?.name || del?.title || ''}"?`} onConfirm={doDelete} onClose={() => setDel(null)} />
    </div>
  );
}

export function Accounts() {
  return <CrudPage title="Accounts" desc="Cash, bank, cards & wallets — balances update automatically with transactions" endpoint="/accounts" defaults={{ type: 'bank', openingBalance: 0, color: '#2563eb' }}
    fields={[
      { name: 'name', label: 'Account name', required: true, placeholder: 'e.g. HDFC Savings' },
      { name: 'type', label: 'Type', kind: 'select', options: [['cash', 'Cash'], ['bank', 'Savings Bank'], ['current', 'Current Account'], ['credit_card', 'Credit Card'], ['debit_card', 'Debit Card'], ['wallet', 'Digital Wallet'], ['other', 'Other']].map(([v, l]) => ({ value: v, label: l })) },
      { name: 'openingBalance', label: 'Opening balance (₹)', type: 'number', placeholder: '0' },
      { name: 'color', label: 'Color', kind: 'color' },
      { name: 'notes', label: 'Notes', placeholder: 'Optional' },
    ]}
    renderCards={(a: any, { onEdit, onDelete, sym }: any) => (
      <Card key={a._id}>
        <div className="flex items-start justify-between gap-2"><div className="flex items-center gap-3 min-w-0"><div className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0" style={{ background: a.color }}><Wallet size={20} /></div>
          <div className="min-w-0"><b className="block truncate">{a.name}</b><p className="text-xs text-slate-500 capitalize truncate">{a.type.replace('_', ' ')}</p></div></div>
          <div className="flex gap-1.5 shrink-0"><button className="btn-icon btn-ghost shrink-0" onClick={onEdit} aria-label="Edit account"><Pencil size={16} /></button><button className="btn-icon btn-danger shrink-0" onClick={onDelete} aria-label="Delete account"><Trash2 size={16} /></button></div></div>
        <p className="text-[22px] sm:text-2xl font-extrabold mt-3 break-words [font-variant-numeric:tabular-nums]">{fmtMoney(a.balance, sym)}</p>
        <div className="grid grid-cols-2 min-[420px]:grid-cols-4 gap-2 mt-2 text-center text-xs">
          <div className="bg-emerald-50 dark:bg-emerald-950 rounded-lg p-2"><p className="text-emerald-600 font-bold">{fmtMoney(a.income || 0, sym)}</p><p className="text-slate-500">Income</p></div>
          <div className="bg-red-50 dark:bg-red-950 rounded-lg p-2"><p className="text-red-600 font-bold">{fmtMoney(a.expense || 0, sym)}</p><p className="text-slate-500">Expense</p></div>
          <div className="bg-cyan-50 dark:bg-cyan-950 rounded-lg p-2"><p className="text-cyan-600 font-bold">{fmtMoney(a.credit || 0, sym)}</p><p className="text-slate-500">Credit</p></div>
          <div className="bg-orange-50 dark:bg-orange-950 rounded-lg p-2"><p className="text-orange-600 font-bold">{fmtMoney(a.debit || 0, sym)}</p><p className="text-slate-500">Debit</p></div>
        </div>
        {a.notes && <p className="text-xs text-slate-500 mt-2">{a.notes}</p>}
      </Card>)} />;
}

export function Categories() {
  const [filter, setFilter] = useState('all');
  return <CrudPage title="Categories" desc="Income & expense categories with icons and colors" endpoint="/categories" defaults={{ type: 'expense', color: '#2563eb', icon: 'tag' }}
    fields={[
      { name: 'name', label: 'Category name', required: true, placeholder: 'e.g. Groceries' },
      { name: 'type', label: 'Type', kind: 'select', options: ['income', 'expense', 'debit', 'credit', 'savings', 'all'].map(v => ({ value: v, label: v })) },
      { name: 'icon', label: 'Icon name (lucide slug)', placeholder: 'tag' },
      { name: 'color', label: 'Color', kind: 'color' },
    ]}
    renderCards={(c: any, { onEdit, onDelete }: any) => c.type === filter || filter === 'all' ? (
      <Card key={c._id} className="!p-4">
        <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold" style={{ background: c.color }}>{c.name[0]}</div>
          <div className="flex-1 min-w-0"><b className="block truncate">{c.name}</b><span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 capitalize">{c.type}</span>{c.isDefault && <span className="text-xs text-slate-400 ml-2">default</span>}</div>
          <button className="btn-icon btn-ghost shrink-0" onClick={onEdit}><Pencil size={15} /></button><button className="btn-icon btn-danger shrink-0" onClick={onDelete}><Trash2 size={15} /></button></div>
      </Card>) : null} />;
}

export function Budgets() {
  return <CrudPage title="Budgets" desc="Monthly, weekly & category budgets with live usage tracking" endpoint="/budgets" defaults={{ period: 'monthly' }}
    fields={[
      { name: 'name', label: 'Budget name', required: true, placeholder: 'e.g. Food — December' },
      { name: 'amount', label: 'Budget amount (₹)', type: 'number', required: true },
      { name: 'period', label: 'Period', kind: 'select', options: [['monthly', 'Monthly'], ['weekly', 'Weekly'], ['yearly', 'Yearly']].map(([v, l]) => ({ value: v, label: l })) },
      { name: 'category', label: 'Category (optional — blank = overall)', kind: 'select', load: '/categories' },
      { name: 'month', label: 'Month (YYYY-MM)', placeholder: new Date().toISOString().slice(0, 7) },
    ]}
    renderCards={(b: any, { onEdit, onDelete, sym }: any) => (
      <Card key={b._id}>
        <div className="flex items-start justify-between"><div><b>{b.name}</b><p className="text-xs text-slate-500 capitalize">{b.period}{b.category ? ` · ${b.category.name}` : ' · All expenses'} · {b.month}</p></div>
          <div className="flex gap-1"><button className="btn-icon btn-ghost shrink-0" onClick={onEdit}><Pencil size={15} /></button><button className="btn-icon btn-danger shrink-0" onClick={onDelete}><Trash2 size={15} /></button></div></div>
        <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-sm mt-3"><span>Spent <b className="[font-variant-numeric:tabular-nums]">{fmtMoney(b.spent, sym)}</b></span><span className={`${b.exceeded ? 'text-red-600' : 'text-emerald-600'} font-bold [font-variant-numeric:tabular-nums]`}>{b.exceeded ? `Over by ${fmtMoney(-b.remaining, sym)}` : `${fmtMoney(b.remaining, sym)} left`}</span></div>
        <div className="mt-2"><Progress pct={b.percentage} color={b.exceeded ? '#dc2626' : '#16a34a'} /></div>
        <p className="text-xs text-slate-500 mt-1">{b.percentage}% of {fmtMoney(b.amount, sym)} {b.exceeded && '· ⚠️ Budget exceeded'}</p>
      </Card>)} />;
}

export function Recurring() {
  return <CrudPage title="Recurring Transactions" desc="Salary, rent, bills & subscriptions — executed automatically when due" endpoint="/recurring-transactions" defaults={{ type: 'expense', frequency: 'monthly', isActive: true }}
    fields={[
      { name: 'title', label: 'Title', required: true, placeholder: 'Monthly Salary' },
      { name: 'type', label: 'Type', kind: 'select', options: ['income', 'expense', 'debit', 'credit', 'transfer', 'savings'].map(v => ({ value: v, label: v })) },
      { name: 'amount', label: 'Amount (₹)', type: 'number', required: true },
      { name: 'account', label: 'Account', kind: 'select', required: true, load: '/accounts' },
      { name: 'destinationAccount', label: 'Destination (transfers)', kind: 'select', load: '/accounts' },
      { name: 'category', label: 'Category', kind: 'select', load: '/categories' },
      { name: 'frequency', label: 'Frequency', kind: 'select', options: ['daily', 'weekly', 'monthly', 'yearly'].map(v => ({ value: v, label: v })) },
      { name: 'startDate', label: 'Start date', type: 'date', required: true },
      { name: 'endDate', label: 'End date (optional)', type: 'date' },
    ]}
    renderCards={(r: any, { onEdit, onDelete, sym }: any) => (
      <Card key={r._id}>
        <div className="flex items-start justify-between"><div className="flex gap-3"><div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 flex items-center justify-center"><Repeat size={18} /></div>
          <div><b>{r.title}</b><p className="text-xs text-slate-500 capitalize">{r.type} · {r.frequency} · {r.account?.name}</p></div></div>
          <div className="flex gap-1"><button className="btn-icon btn-ghost shrink-0" onClick={onEdit}><Pencil size={15} /></button><button className="btn-icon btn-danger shrink-0" onClick={onDelete}><Trash2 size={15} /></button></div></div>
        <p className="text-xl font-extrabold mt-3">{fmtMoney(r.amount, sym)} <span className="text-xs font-medium text-slate-400">/ {r.frequency}</span></p>
        <p className="text-xs text-slate-500 mt-1">Next: <b>{fmtDate(r.nextDate)}</b>{r.lastExecutedAt ? ` · Last: ${fmtDate(r.lastExecutedAt)}` : ''} · <span className={r.isActive ? 'text-emerald-600 font-semibold' : 'text-slate-400'}>{r.isActive ? 'Active' : 'Paused/Ended'}</span></p>
        <button className="btn btn-ghost btn-chip mt-3 w-full min-[420px]:w-auto" onClick={async () => { try { const h = await api.get(`/recurring-transactions/${r._id}/history`); toast.success(`${h.data.data.length} past executions recorded`); } catch (e: any) { toast.error(e.message); } }}>View history</button>
      </Card>)} />;
}

export function Goals() {
  const sym = useSelector((s: RootState) => s.app.user?.currencySymbol || '₹');
  const [items, setItems] = useState<any[]>([]); const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false); const [editing, setEditing] = useState<any>(null); const [form, setForm] = useState<any>({});
  const [mode, setMode] = useState<'add' | 'withdraw' | null>(null); const [goal, setGoal] = useState<any>(null); const [amt, setAmt] = useState(''); const [acct, setAcct] = useState(''); const [accts, setAccts] = useState<any[]>([]);
  const [del, setDel] = useState<any>(null);
  const load = () => { setLoading(true); Promise.all([api.get('/savings-goals'), api.get('/accounts')]).then(([g, a]) => { setItems(g.data.data); setAccts(a.data.data); if (a.data.data[0]) setAcct(a.data.data[0]._id); }).catch((e: any) => toast.error(e.message)).finally(() => setLoading(false)); };
  useEffect(load, []);
  const submit = async (e: React.FormEvent) => { e.preventDefault(); try { editing ? await api.put(`/savings-goals/${editing._id}`, form) : await api.post('/savings-goals', form); toast.success(editing ? 'Updated' : 'Goal created'); setModal(false); load(); } catch (e: any) { toast.error(e.message); } };
  const move = async () => { if (!(Number(amt) > 0) || !acct) return toast.error('Enter amount and account'); try { mode === 'add' ? await api.post(`/savings-goals/${goal._id}/add-money`, { amount: Number(amt), account: acct }) : await api.post(`/savings-goals/${goal._id}/withdraw`, { amount: Number(amt), account: acct }); toast.success(mode === 'add' ? 'Added to goal' : 'Withdrawn to account'); setMode(null); setAmt(''); load(); } catch (e: any) { toast.error(e.message); } };

  return <div className="animate-in">
    <PageHead title="Savings Goals" desc="Emergency funds, bikes, travel — track progress and fund them from any account"><button className="btn btn-primary" onClick={() => { setEditing(null); setForm({ color: '#16a34a' }); setModal(true); }}><Plus size={16} /> New Goal</button></PageHead>
    {loading ? <Card><p className="text-center py-10 text-slate-500">Loading…</p></Card> : !items.length ? <Empty title="No savings goals" desc="Create a goal like Emergency Fund or New Bike." action={<button className="btn btn-primary" onClick={() => setModal(true)}><Plus size={16} /> Create Goal</button>} />
      : <div className="grid grid-cols-1 min-[560px]:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">{items.map((g: any) => {
        const pct = g.targetAmount ? Math.min(100, (g.currentAmount / g.targetAmount) * 100) : 0;
        return <Card key={g._id}>
          <div className="flex items-start justify-between"><div className="flex gap-3"><div className="w-11 h-11 rounded-2xl flex items-center justify-center text-white" style={{ background: g.color }}><Target size={20} /></div><div><b>{g.name}</b><p className="text-xs text-slate-500">{g.targetDate ? `Target ${fmtDate(g.targetDate)}` : 'No target date'}</p></div></div>
            <div className="flex gap-1"><button className="btn-icon btn-ghost shrink-0" onClick={() => { setEditing(g); setForm({ ...g, targetDate: g.targetDate ? String(g.targetDate).slice(0, 10) : '' }); setModal(true); }}><Pencil size={15} /></button><button className="btn-icon btn-danger shrink-0" onClick={() => setDel(g)}><Trash2 size={15} /></button></div></div>
          <p className="mt-4 text-sm"><b className="text-lg">{fmtMoney(g.currentAmount, sym)}</b> of {fmtMoney(g.targetAmount, sym)} <span className={pct >= 100 ? 'text-emerald-600 font-bold' : 'text-slate-500'}>· {pct.toFixed(0)}%{pct >= 100 ? ' · Completed 🎉' : ''}</span></p>
          <div className="mt-2"><Progress pct={pct} color={g.color} /></div>
          <div className="flex gap-2 mt-4"><button className="btn btn-primary flex-1 justify-center !py-2" onClick={() => { setGoal(g); setMode('add'); }}><ArrowDownToLine size={15} /> Add Money</button><button className="btn btn-ghost flex-1 justify-center !py-2" onClick={() => { setGoal(g); setMode('withdraw'); }}><ArrowUpFromLine size={15} /> Withdraw</button></div>
        </Card>; })}</div>}
    <Modal open={modal} title={editing ? 'Edit Goal' : 'New Savings Goal'} onClose={() => setModal(false)}>
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label">Goal name *</label><input className="input" required value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Emergency Fund" /></div>
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3"><div><label className="label">Target amount (₹) *</label><input type="number" inputMode="decimal" step="0.01" className="input" required value={form.targetAmount || ''} onChange={e => setForm({ ...form, targetAmount: e.target.value })} /></div>
          <div><label className="label">Target date</label><input type="date" className="input" value={form.targetDate || ''} onChange={e => setForm({ ...form, targetDate: e.target.value })} /></div></div>
        {!editing && <div><label className="label">Initial amount + funding account (optional)</label><div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3"><input type="number" inputMode="decimal" step="0.01" className="input" placeholder="0" value={form.currentAmount || ''} onChange={e => setForm({ ...form, currentAmount: e.target.value })} /><select className="input" value={form.account || acct} onChange={e => setForm({ ...form, account: e.target.value })} aria-label="Funding account">{accts.map((a: any) => <option key={a._id} value={a._id}>{a.name}</option>)}</select></div></div>}
        <div><label className="label">Color</label><input type="color" value={form.color || '#16a34a'} onChange={e => setForm({ ...form, color: e.target.value })} className="w-16 h-12 rounded-lg cursor-pointer" /></div>
        <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 sm:justify-end pb-safe"><button type="button" className="btn btn-ghost w-full sm:w-auto min-h-[48px]" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary w-full sm:w-auto min-h-[48px]">{editing ? 'Update' : 'Create Goal'}</button></div>
      </form>
    </Modal>
    <Modal open={!!mode} title={mode === 'add' ? `Add money to ${goal?.name}` : `Withdraw from ${goal?.name}`} onClose={() => setMode(null)}>
      <div className="space-y-4"><div><label className="label">Amount (₹)</label><input type="number" inputMode="decimal" step="0.01" className="input" value={amt} onChange={e => setAmt(e.target.value)} /></div>
        <div><label className="label">Account</label><select className="input" value={acct} onChange={e => setAcct(e.target.value)} aria-label="Account">{accts.map((a: any) => <option key={a._id} value={a._id}>{a.name} ({fmtMoney(a.balance, sym)})</option>)}</select></div>
        <p className="text-xs text-slate-500">{mode === 'add' ? 'Money moves from the account into the goal (recorded as a savings transaction).' : 'Money returns from the goal into the account.'}</p>
        <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 sm:justify-end pb-safe"><button className="btn btn-ghost w-full sm:w-auto min-h-[48px]" onClick={() => setMode(null)}>Cancel</button><button className="btn btn-primary w-full sm:w-auto min-h-[48px]" onClick={move}>{mode === 'add' ? 'Add Money' : 'Withdraw'}</button></div></div>
    </Modal>
    <Confirm open={!!del} title={`Delete goal "${del?.name}"?`} onConfirm={async () => { try { await api.delete(`/savings-goals/${del._id}`); toast.success('Goal deleted'); setDel(null); load(); } catch (e: any) { toast.error(e.message); } }} onClose={() => setDel(null)} />
  </div>;
}
