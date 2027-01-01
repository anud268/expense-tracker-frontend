import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { TX_TYPES, TYPE_META, toInputDate } from '../utils/format';

export default function TransactionForm({ initial, onDone, onCancel }: any) {
  const [cats, setCats] = useState<any[]>([]); const [accounts, setAccounts] = useState<any[]>([]); const [goals, setGoals] = useState<any[]>([]);
  const [f, setF] = useState<any>(initial || { title: '', type: 'expense', amount: '', category: '', account: '', destinationAccount: '', savingsGoal: '', date: toInputDate(), paymentMethod: 'bank', description: '' });
  const [file, setFile] = useState<File | null>(null); const [saving, setSaving] = useState(false);
  useEffect(() => { (async () => {
    const [c, a, g] = await Promise.all([api.get('/categories'), api.get('/accounts'), api.get('/savings-goals')]);
    setCats(c.data.data); setAccounts(a.data.data); setGoals(g.data.data);
    if (!initial && a.data.data[0]) setF((p: any) => ({ ...p, account: a.data.data[0]._id }));
  })().catch(e => toast.error(e.message)); }, []);
  const set = (k: string, v: any) => setF({ ...f, [k]: v });
  const filteredCats = cats.filter((c: any) => c.type === f.type || c.type === 'all');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title || !f.amount || Number(f.amount) <= 0 || !f.account) return toast.error('Title, positive amount and account are required');
    if (f.type === 'transfer' && !f.destinationAccount) return toast.error('Destination account required for transfers');
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]: any) => { if (v !== '' && v != null) fd.append(k, String(v)); });
    if (file) fd.append('attachment', file);
    setSaving(true);
    try {
      if (initial?._id) await api.put(`/transactions/${initial._id}`, fd); else await api.post('/transactions', fd);
      toast.success(initial ? 'Transaction updated' : 'Transaction added'); onDone();
    } catch (e: any) { toast.error(e.message); } finally { setSaving(false); }
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <div><label className="label" htmlFor="tx-title">Title *</label><input id="tx-title" className="input" value={f.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Salary — December" autoComplete="off" /></div>
      {/* Stack on narrow phones, pair up once there's room */}
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3">
        <div><label className="label">Type *</label><select className="input" value={f.type} onChange={e => set('type', e.target.value)} aria-label="Transaction type">{TX_TYPES.map(t => <option key={t} value={t}>{TYPE_META[t].label}</option>)}</select></div>
        <div><label className="label">Amount *</label><input type="number" inputMode="decimal" step="0.01" min="0" className="input" value={f.amount} onChange={e => set('amount', e.target.value)} placeholder="0.00" /></div>
      </div>
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3">
        <div><label className="label">Account *</label><select className="input" value={f.account} onChange={e => set('account', e.target.value)} aria-label="Account"><option value="">Select account…</option>{accounts.map((a: any) => <option key={a._id} value={a._id}>{a.name} ({a.balance})</option>)}</select></div>
        {f.type === 'transfer' && <div><label className="label">Destination *</label><select className="input" value={f.destinationAccount} onChange={e => set('destinationAccount', e.target.value)} aria-label="Destination account"><option value="">Select…</option>{accounts.filter((a: any) => a._id !== f.account).map((a: any) => <option key={a._id} value={a._id}>{a.name}</option>)}</select></div>}
        {f.type !== 'transfer' && <div><label className="label">Category</label><select className="input" value={f.category || ''} onChange={e => set('category', e.target.value)} aria-label="Category"><option value="">None</option>{filteredCats.map((c: any) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>}
      </div>
      {f.type === 'transfer' && <div><label className="label">Category (optional)</label><select className="input" value={f.category || ''} onChange={e => set('category', e.target.value)} aria-label="Category"><option value="">None</option>{filteredCats.map((c: any) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>}
      {f.type === 'savings' && <div><label className="label">Savings Goal</label><select className="input" value={f.savingsGoal || ''} onChange={e => set('savingsGoal', e.target.value)} aria-label="Savings goal"><option value="">No goal (general savings)</option>{goals.map((g: any) => <option key={g._id} value={g._id}>{g.name}</option>)}</select></div>}
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3">
        <div><label className="label">Date</label><input type="date" className="input" value={String(f.date).slice(0, 10)} onChange={e => set('date', e.target.value)} /></div>
        <div><label className="label">Payment method</label><select className="input" value={f.paymentMethod} onChange={e => set('paymentMethod', e.target.value)} aria-label="Payment method">{['cash', 'bank', 'card', 'upi', 'wallet', 'other'].map(m => <option key={m}>{m}</option>)}</select></div>
      </div>
      <div><label className="label">Notes / description</label><textarea className="input" rows={2} value={f.description || ''} onChange={e => set('description', e.target.value)} /></div>
      <div><label className="label">Receipt attachment</label><input type="file" accept="image/*,.pdf" className="input" onChange={e => setFile(e.target.files?.[0] || null)} />{initial?.attachment && <p className="text-xs text-slate-500 mt-1">Current: <a className="text-blue-600 underline" href={initial.attachment} target="_blank" rel="noreferrer">view receipt</a></p>}</div>
      <p className="text-xs text-slate-500 bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
        {f.type === 'income' || f.type === 'credit' ? 'Increases account balance.' : f.type === 'expense' || f.type === 'debit' ? 'Decreases account balance.' : f.type === 'transfer' ? 'Moves money between accounts — not counted as income/expense.' : 'Moves money from account into savings goal — not double-counted.'}
      </p>
      <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 sm:justify-end pt-2 pb-safe">
        <button type="button" className="btn btn-ghost w-full sm:w-auto min-h-[48px]" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary w-full sm:w-auto min-h-[48px]" disabled={saving}>{saving ? 'Saving…' : initial ? 'Update' : 'Add Transaction'}</button>
      </div>
    </form>
  );
}
