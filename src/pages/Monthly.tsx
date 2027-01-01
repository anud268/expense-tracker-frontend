import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Wallet, TrendingUp, TrendingDown, Clock, CreditCard, CheckCircle2, PiggyBank, AlertTriangle, ChevronLeft, ChevronRight, Plus, Pencil, Trash2, Landmark } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { RootState } from '../store/store';
import { Card, Stat, Skeleton, Modal, Confirm, PageHead, Progress } from '../components/ui';
import { fmtMoney, fmtDate, TYPE_META, toInputDate } from '../utils/format';
import TransactionForm from '../components/TransactionForm';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const TYPE_ORDER = ['income', 'expense', 'debit', 'credit', 'savings', 'transfer'];

export default function Monthly() {
  const user = useSelector((s: RootState) => s.app.user); const sym = user?.currencySymbol || '₹';
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear()); const [monthIdx, setMonthIdx] = useState(now.getMonth());
  const [d, setD] = useState<any>(null); const [loading, setLoading] = useState(true);
  const [debtModal, setDebtModal] = useState(false);
  const [debtForm, setDebtForm] = useState<any>({ title: '', party: '', amount: '', account: '', dateTaken: toInputDate(), dueDate: '', notes: '' });
  const [payFor, setPayFor] = useState<any>(null);
  const [payForm, setPayForm] = useState<any>({ amount: '', account: '', date: toInputDate(), notes: '' });
  const [txnModal, setTxnModal] = useState(false); const [editing, setEditing] = useState<any>(null);
  const [del, setDel] = useState<any>(null); const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/monthly/summary', { params: { year, month: monthIdx + 1 } })
      .then(x => setD(x.data.data)).catch(e => toast.error(e.message)).finally(() => setLoading(false));
  };
  useEffect(load, [year, monthIdx]);

  const isCurrent = year === now.getFullYear() && monthIdx === now.getMonth();
  const step = (n: number) => {
    let m = monthIdx + n, y = year;
    if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; }
    if (y > now.getFullYear() || (y === now.getFullYear() && m > now.getMonth())) return;
    setMonthIdx(m); setYear(y);
  };
  const openDebt = () => { setDebtForm({ title: '', party: '', amount: '', account: d?.accounts?.[0]?._id || '', dateTaken: toInputDate(), dueDate: '', notes: '' }); setDebtModal(true); };
  const openPay = (debt: any) => { setPayFor(debt); setPayForm({ amount: debt.remainingAmount ?? debt.remainingAtMonthEnd ?? '', account: d?.accounts?.[0]?._id || '', date: toInputDate(), notes: '' }); };
  const setDForm = (k: string, v: any) => setDebtForm({ ...debtForm, [k]: v });
  const setPForm = (k: string, v: any) => setPayForm({ ...payForm, [k]: v });

  const submitDebt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!debtForm.title.trim() || !(Number(debtForm.amount) > 0)) return toast.error('Title and positive amount required');
    try {
      await api.post('/debts', { ...debtForm, amount: Number(debtForm.amount), account: debtForm.account || undefined, dueDate: debtForm.dueDate || undefined });
      toast.success(debtForm.account ? 'Debt recorded & amount credited to account' : 'Debt recorded (track only)');
      setDebtModal(false); load();
    } catch (err: any) { toast.error(err.message); }
  };
  const submitPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!(Number(payForm.amount) > 0)) return toast.error('Positive amount required');
    if (!payForm.account) return toast.error('Select account to pay from');
    try {
      await api.post(`/debts/${payFor._id}/payments`, { ...payForm, amount: Number(payForm.amount) });
      toast.success('Payment recorded'); setPayFor(null); load();
    } catch (err: any) { toast.error(err.message); }
  };
  const doDelete = async () => {
    setDeleting(true);
    try {
      if (del.kind === 'debt') await api.delete(`/debts/${del.item._id}`); else await api.delete(`/transactions/${del.item._id}`);
      toast.success(del.kind === 'debt' ? 'Debt deleted & balances reversed' : 'Transaction deleted'); setDel(null); load();
    } catch (err: any) { toast.error(err.message); } finally { setDeleting(false); }
  };

  if (loading && !d) return <><PageHead title="Monthly Finance" desc="Opening, income, expenses, debts & closing — month by month" /><Skeleton /></>;
  if (!d) return null;

  const years = Array.from({ length: 11 }, (_, i) => now.getFullYear() - i);
  const outstanding = [...d.outstandingDebts].sort((a: any, b: any) => b.remainingAtMonthEnd - a.remainingAtMonthEnd);
  const grouped = TYPE_ORDER.map(t => ({ type: t, items: d.transactions.filter((x: any) => x.type === t) })).filter(g => g.items.length);
  const statusChip = (s: string) => <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold text-white" style={{ background: s === 'paid' ? '#16a34a' : s === 'partial' ? '#0891b2' : '#d97706' }}>{s === 'paid' ? 'Paid' : s === 'partial' ? 'Partly paid' : 'Pending'}</span>;

  const debtRow = (debt: any, mode: string) => (
    <div key={debt._id} className="py-3.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
      {/* Line 1: who/what + the figure that matters (remaining) */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <b className="text-sm block truncate">{debt.title}{debt.party && <span className="text-xs font-normal text-slate-500"> · {debt.party}</span>}</b>
          <p className="text-[11px] text-slate-400 truncate">Taken {fmtDate(debt.dateTaken)}{debt.dueDate ? ` · due ${fmtDate(debt.dueDate)}` : ''}</p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[10px] uppercase tracking-wide text-slate-400">{mode === 'prev' ? 'Pending (carried fwd)' : 'Remaining'}</p>
          <b className="text-[15px] [font-variant-numeric:tabular-nums]" style={{ color: '#dc2626' }}>{fmtMoney(mode === 'prev' ? debt.pendingAtStart : debt.remainingAmount, sym)}</b>
        </div>
      </div>
      {/* Line 2: owed/paid detail + status + actions */}
      <div className="flex items-center gap-2 mt-2 flex-wrap">
        <p className="text-xs text-slate-500 flex-1 min-w-[140px] [font-variant-numeric:tabular-nums]">
          Owed <b className="text-slate-700 dark:text-slate-200">{fmtMoney(debt.amount, sym)}</b>
          {' · '}{mode === 'prev' ? <>Paid before <b className="text-emerald-600">{fmtMoney(debt.paidBeforeMonth, sym)}</b></> : <>Paid <b className="text-emerald-600">{fmtMoney(debt.paidAmount, sym)}</b></>}
        </p>
        {statusChip(debt.status)}
        <button className="btn btn-primary btn-chip shrink-0" onClick={() => openPay(debt)}>Pay</button>
        <button className="btn-icon btn-ghost shrink-0 !min-w-[40px] !min-h-[40px]" title="Delete debt (reverses balances)" aria-label="Delete debt" onClick={() => setDel({ kind: 'debt', item: debt })}><Trash2 size={16} /></button>
      </div>
      <div className="mt-2.5"><Progress pct={debt.amount ? (debt.paidAmount / debt.amount) * 100 : 0} color={debt.status === 'paid' ? '#16a34a' : '#2563eb'} /></div>
    </div>
  );

  return (
    <div className="animate-in">
      <PageHead title="Monthly Finance" desc="How much you had, spent, owe — and carry to next month.">
        <button className="btn btn-ghost" onClick={() => { setEditing(null); setTxnModal(true); }}><Plus size={16} /> Add Transaction</button>
        <button className="btn btn-primary" onClick={openDebt}><Landmark size={16} /> New Debt</button>
      </PageHead>

      <div className="flex flex-wrap items-center gap-2 mb-4 sm:mb-5">
        <button className="btn-icon btn-ghost shrink-0" onClick={() => step(-1)} aria-label="Previous month"><ChevronLeft size={20} /></button>
        <select className="input flex-1 min-[420px]:flex-none min-[420px]:!w-auto min-w-0" value={monthIdx} onChange={e => setMonthIdx(Number(e.target.value))} aria-label="Month">{MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}</select>
        <select className="input !w-[96px] shrink-0" value={year} onChange={e => setYear(Number(e.target.value))} aria-label="Year">{years.map(y => <option key={y} value={y}>{y}</option>)}</select>
        <button className="btn-icon btn-ghost shrink-0" onClick={() => step(1)} disabled={isCurrent} aria-label="Next month"><ChevronRight size={20} /></button>
        <span className="w-full min-[560px]:w-auto text-base sm:text-lg font-extrabold min-[560px]:ml-1">{d.monthLabel}{loading && <span className="text-xs font-normal text-slate-400 ml-2">Updating…</span>}</span>
      </div>

      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-3 sm:mb-4">
        <Stat icon={<Wallet size={22} />} label="Opening Balance" value={d.openingBalance} symbol={sym} color="#2563eb" sub="Prev month closing" />
        <Stat icon={<TrendingUp size={22} />} label="Total Income" value={d.totalIncome} symbol={sym} color="#16a34a" sub={`${d.byType.income.count} entries`} />
        <Stat icon={<TrendingDown size={22} />} label="Total Expenses" value={d.totalExpenses} symbol={sym} color="#dc2626" sub={`${d.byType.expense.count} entries`} />
        <Stat icon={<Clock size={22} />} label="Prev Month Pending Debits" value={d.previousMonthPendingDebits} symbol={sym} color="#d97706" sub={`${d.prevPendingDebits.length} debts carried forward`} />
        <Stat icon={<CreditCard size={22} />} label="Current Month Debits" value={d.currentMonthDebits} symbol={sym} color="#ea580c" sub={`${d.currentDebits.length} new debts`} />
        <Stat icon={<CheckCircle2 size={22} />} label="Total Amount Paid" value={d.totalAmountPaid} symbol={sym} color="#059669" sub={`${d.paymentsThisMonth.length} debt payments`} />
        <Stat icon={<PiggyBank size={22} />} label="Remaining Balance" value={d.remainingBalance} symbol={sym} color="#2563eb" sub="Closing balance → next month opening" />
        <Stat icon={<AlertTriangle size={22} />} label="Total Outstanding Debt" value={d.totalOutstandingDebt} symbol={sym} color="#dc2626" sub="Still to pay at month end" />
      </div>

      <div className="grid lg:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
        <Card>
          <h3 className="font-bold text-amber-600">Previous Month Pending Debits</h3>
          <p className="text-xs text-slate-500 mb-1">Unpaid debts carried forward — separate from this month's expenses</p>
          {d.prevPendingDebits.length ? d.prevPendingDebits.map((x: any) => debtRow(x, 'prev')) : <p className="text-sm text-slate-500 py-8 text-center">No pending debits from previous months 🎉</p>}
        </Card>
        <Card>
          <h3 className="font-bold text-orange-600">Current Month Debits</h3>
          <p className="text-xs text-slate-500 mb-1">New debts taken this month</p>
          {d.currentDebits.length ? d.currentDebits.map((x: any) => debtRow(x, 'current')) : <p className="text-sm text-slate-500 py-8 text-center">No new debts this month.</p>}
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-3 sm:gap-4 mb-3 sm:mb-4">
        <Card className="lg:col-span-2">
          <h3 className="font-bold mb-1">Debt Management — Outstanding at Month End</h3>
          <p className="text-xs text-slate-500 mb-1">Pay any debt here; unpaid amounts auto-carry to next month</p>
          {outstanding.length ? outstanding.map((x: any) => debtRow(x, 'current')) : <p className="text-sm text-slate-500 py-8 text-center">No outstanding debts at this month end 🎉</p>}
        </Card>
        <div className="space-y-4">
          <Card>
            <h3 className="font-bold mb-2">Paid This Month</h3>
            {d.paymentsThisMonth.length ? d.paymentsThisMonth.map((p: any) => (
              <div key={p._id} className="flex justify-between text-sm py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                <span><b>{p.debtTitle}</b><span className="block text-[11px] text-slate-400">{fmtDate(p.date)} · {p.accountName}</span></span>
                <b className="text-emerald-600">-{fmtMoney(p.amount, sym)}</b>
              </div>)) : <p className="text-sm text-slate-500 py-4 text-center">No debt payments this month.</p>}
          </Card>
          <Card>
            <h3 className="font-bold mb-2">Accounts — Opening → Closing</h3>
            <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-xs uppercase text-slate-400"><tr><th>Account</th><th className="text-right">Opening</th><th className="text-right">Closing</th></tr></thead>
              <tbody>{d.accounts.map((a: any) => <tr key={a._id} className="border-t border-slate-100 dark:border-slate-800"><td className="py-2"><span className="inline-block w-2.5 h-2.5 rounded-full mr-2" style={{ background: a.color }} />{a.name}</td><td className="text-right">{fmtMoney(a.openingBalance, sym)}</td><td className="text-right font-bold">{fmtMoney(a.closingBalance, sym)}</td></tr>)}</tbody></table></div>
          </Card>
        </div>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <div><h3 className="font-bold">Transaction History — {d.monthLabel}</h3><p className="text-xs text-slate-500">Categorized by type · each month has its own independent records</p></div>
          <button className="btn btn-primary !py-1.5" onClick={() => { setEditing(null); setTxnModal(true); }}><Plus size={15} /> Add</button>
        </div>
        {grouped.length ? grouped.map(g => (
          <div key={g.type} className="mb-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold text-white" style={{ background: TYPE_META[g.type]?.color }}>{TYPE_META[g.type]?.label}</span>
              <span className="text-xs text-slate-400">{g.items.length} entries</span>
              <span className="ml-auto text-sm font-bold" style={{ color: TYPE_META[g.type]?.color }}>{TYPE_META[g.type]?.sign}{fmtMoney(g.items.reduce((s: number, x: any) => s + x.amount, 0), sym)}</span>
            </div>
            {g.items.map((t: any) => (
              <div key={t._id} className="py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0 text-sm">
                <div className="flex items-center gap-2.5">
                  <span className="hidden min-[480px]:block text-xs text-slate-400 w-24 shrink-0 [font-variant-numeric:tabular-nums]">{fmtDate(t.date)}</span>
                  <span className="flex-1 min-w-0"><b className="truncate block">{t.title}</b><span className="text-[11px] text-slate-400 block truncate">{[fmtDate(t.date), t.category?.name, t.account?.name, t.debt?.title && `Debt: ${t.debt.title}`].filter(Boolean).join(' · ') || '—'}</span></span>
                  <b className="shrink-0 [font-variant-numeric:tabular-nums]" style={{ color: TYPE_META[t.type]?.color }}>{TYPE_META[t.type]?.sign}{fmtMoney(t.amount, sym)}</b>
                  <span className="hidden min-[480px]:flex gap-1.5 shrink-0">
                    <button className="btn-icon btn-ghost" title="Edit" aria-label="Edit transaction" onClick={() => { setEditing({ ...t, category: t.category?._id || '', account: t.account?._id || '', destinationAccount: t.destinationAccount?._id || '', savingsGoal: t.savingsGoal?._id || '', date: String(t.date).slice(0, 10) }); setTxnModal(true); }}><Pencil size={16} /></button>
                    <button className="btn-icon btn-ghost" title="Delete" aria-label="Delete transaction" onClick={() => setDel({ kind: 'txn', item: t })}><Trash2 size={16} /></button>
                  </span>
                </div>
                {/* Thumb-sized actions on narrow phones */}
                <div className="flex min-[480px]:hidden gap-2 mt-2">
                  <button className="btn btn-ghost btn-chip flex-1" onClick={() => { setEditing({ ...t, category: t.category?._id || '', account: t.account?._id || '', destinationAccount: t.destinationAccount?._id || '', savingsGoal: t.savingsGoal?._id || '', date: String(t.date).slice(0, 10) }); setTxnModal(true); }}><Pencil size={14} /> Edit</button>
                  <button className="btn btn-ghost btn-chip flex-1" onClick={() => setDel({ kind: 'txn', item: t })}><Trash2 size={14} /> Delete</button>
                </div>
              </div>))}
          </div>
        )) : <p className="text-sm text-slate-500 py-10 text-center">No transactions this month yet — add your first one.</p>}
      </Card>

      <Modal open={debtModal} title="New Debt (payable)" onClose={() => setDebtModal(false)}>
        <form onSubmit={submitDebt} className="space-y-4">
          <div><label className="label">Title *</label><input className="input" required value={debtForm.title} onChange={e => setDForm('title', e.target.value)} placeholder="e.g. Borrowed from Ravi / Shop credit" /></div>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3">
            <div><label className="label">Amount owed *</label><input type="number" inputMode="decimal" step="0.01" min="0" required className="input" value={debtForm.amount} onChange={e => setDForm('amount', e.target.value)} placeholder="0.00" /></div>
            <div><label className="label">Owed to (person/shop)</label><input className="input" value={debtForm.party} onChange={e => setDForm('party', e.target.value)} placeholder="Name" /></div>
          </div>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3">
            <div><label className="label">Money went to account</label><select className="input" value={debtForm.account} onChange={e => setDForm('account', e.target.value)}><option value="">No account (track only)</option>{d.accounts.map((a: any) => <option key={a._id} value={a._id}>{a.name}</option>)}</select></div>
            <div><label className="label">Date taken</label><input type="date" className="input" value={debtForm.dateTaken} onChange={e => setDForm('dateTaken', e.target.value)} /></div>
          </div>
          <div><label className="label">Due date (optional)</label><input type="date" className="input" value={debtForm.dueDate} onChange={e => setDForm('dueDate', e.target.value)} /></div>
          <div><label className="label">Notes</label><textarea className="input" rows={2} value={debtForm.notes} onChange={e => setDForm('notes', e.target.value)} /></div>
          <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 sm:justify-end pb-safe"><button type="button" className="btn btn-ghost w-full sm:w-auto min-h-[48px]" onClick={() => setDebtModal(false)}>Cancel</button><button className="btn btn-primary w-full sm:w-auto min-h-[48px]">Record Debt</button></div>
        </form>
      </Modal>

      <Modal open={!!payFor} title={payFor ? `Pay debt — ${payFor.title}` : ''} onClose={() => setPayFor(null)}>
        {payFor && <form onSubmit={submitPay} className="space-y-4">
          <p className="text-sm text-slate-500">Outstanding: <b className="text-red-600">{fmtMoney(payFor.remainingAtMonthEnd ?? payFor.remainingAmount ?? payFor.amount, sym)}</b> of {fmtMoney(payFor.amount, sym)} owed{payFor.party ? ` to ${payFor.party}` : ''}</p>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3">
            <div><label className="label">Amount paying *</label><input type="number" inputMode="decimal" step="0.01" min="0" required className="input" value={payForm.amount} onChange={e => setPForm('amount', e.target.value)} /></div>
            <div><label className="label">Pay from account *</label><select className="input" required value={payForm.account} onChange={e => setPForm('account', e.target.value)}><option value="">Select…</option>{d.accounts.map((a: any) => <option key={a._id} value={a._id}>{a.name}</option>)}</select></div>
          </div>
          <div><label className="label">Date</label><input type="date" className="input" value={payForm.date} onChange={e => setPForm('date', e.target.value)} /></div>
          <div><label className="label">Notes</label><input className="input" value={payForm.notes} onChange={e => setPForm('notes', e.target.value)} placeholder="Optional" /></div>
          <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 sm:justify-end pb-safe"><button type="button" className="btn btn-ghost w-full sm:w-auto min-h-[48px]" onClick={() => setPayFor(null)}>Cancel</button><button className="btn btn-primary w-full sm:w-auto min-h-[48px]">Record Payment</button></div>
        </form>}
      </Modal>

      <Modal open={txnModal} title={editing ? 'Edit Transaction' : 'Add Transaction'} onClose={() => setTxnModal(false)} wide>
        <TransactionForm initial={editing} onDone={() => { setTxnModal(false); load(); }} onCancel={() => setTxnModal(false)} />
      </Modal>

      <Confirm open={!!del} title={del?.kind === 'debt' ? 'Delete debt?' : 'Delete transaction?'} onClose={() => setDel(null)} onConfirm={doDelete} loading={deleting} />
    </div>
  );
}
