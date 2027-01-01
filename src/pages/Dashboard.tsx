import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Wallet, TrendingUp, TrendingDown, ArrowDownToLine, ArrowUpFromLine, ArrowLeftRight, PiggyBank, CalendarDays, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { api } from '../services/api';
import { RootState } from '../store/store';
import { Card, Stat, Skeleton, RangePicker, PageHead, useRange, Progress } from '../components/ui';
import { fmtMoney, fmtDate, TYPE_META, rangeLabel as fmtRangeLabel } from '../utils/format';
import { useIsMobile, useIsSmallPhone } from '../hooks/useViewport';
import TransactionForm from '../components/TransactionForm';
import { Modal } from '../components/ui';

export default function Dashboard() {
  const user = useSelector((s: RootState) => s.app.user); const sym = user?.currencySymbol || '₹';
  const r = useRange(); const [d, setD] = useState<any>(null); const [loading, setLoading] = useState(true); const [showAdd, setShowAdd] = useState(false);
  const isMobile = useIsMobile(); const isSmall = useIsSmallPhone();
  const load = () => { setLoading(true); api.get('/dashboard', { params: r.params }).then(x => setD(x.data.data)).catch(e => toast.error(e.message)).finally(() => setLoading(false)); };
  useEffect(load, [JSON.stringify(r.params)]);

  if (loading && !d) return <><PageHead title="Dashboard" desc="Your complete financial overview" /><Skeleton /></>;
  if (!d) return null;
  const expCats = d.categoryBreakdown.filter((c: any) => ['expense', 'debit'].includes(c.type));
  const incCats = d.categoryBreakdown.filter((c: any) => ['income', 'credit'].includes(c.type));
  const rangeLabel = fmtRangeLabel(r.range);
  // Phones get shorter, calmer charts (no entrance animation = cheaper on mobile GPUs)
  const trendH = isMobile ? 220 : 280, pieH = isMobile ? 220 : 260, barH = isMobile ? 190 : 220;
  const pieInner = isSmall ? 38 : isMobile ? 46 : 55, pieOuter = isSmall ? 66 : isMobile ? 76 : 90;
  const anim = !isMobile;

  const recentRow = (t: any) => (
    <div key={t._id} className="flex items-center gap-3 px-4 py-3 border-t border-slate-100 dark:border-slate-800 first:border-t-0">
      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: TYPE_META[t.type]?.color }} aria-hidden />
      <div className="flex-1 min-w-0">
        <b className="block truncate text-sm">{t.title}</b>
        <p className="text-xs text-slate-400 truncate">{[t.category?.name, t.account?.name, fmtDate(t.date)].filter(Boolean).join(' · ')}</p>
      </div>
      <b className="text-sm shrink-0 [font-variant-numeric:tabular-nums]" style={{ color: TYPE_META[t.type]?.color }}>{TYPE_META[t.type]?.sign}{fmtMoney(t.amount, sym)}</b>
    </div>
  );

  return (
    <div className="animate-in">
      <PageHead title={`Hello, ${user?.name?.split(' ')[0] || 'there'} 👋`} desc="Here's what's happening with your money.">
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}><Plus size={16} /> Add Transaction</button>
      </PageHead>
      <div className="mb-4 sm:mb-5"><RangePicker {...r} /></div>
      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-3 sm:mb-4">
        <Stat icon={<Wallet size={22} />} label="Available Balance" value={d.availableBalance} symbol={sym} color="#2563eb" sub={`${d.accounts.length} accounts · current balance`} />
        <Stat icon={<TrendingUp size={22} />} label="Income" value={d.period.income} symbol={sym} color="#16a34a" sub={`All-time ${fmtMoney(d.totalIncome, sym)}`} />
        <Stat icon={<TrendingDown size={22} />} label="Expenses" value={d.period.expenses} symbol={sym} color="#dc2626" sub={`All-time ${fmtMoney(d.totalExpenses, sym)}`} />
        <Stat icon={<PiggyBank size={22} />} label="Savings" value={d.period.savings} symbol={sym} color="#7c3aed" sub={`In goals ${fmtMoney(d.totalSavings, sym)}`} />
        <Stat icon={<ArrowUpFromLine size={22} />} label="Debit" value={d.period.debit} symbol={sym} color="#ea580c" sub={`All-time ${fmtMoney(d.totalDebit, sym)}`} />
        <Stat icon={<ArrowDownToLine size={22} />} label="Credit" value={d.period.credit} symbol={sym} color="#0891b2" sub={`All-time ${fmtMoney(d.totalCredit, sym)}`} />
        <Stat icon={<CalendarDays size={22} />} label="Cash Flow" value={d.cashFlow} symbol={sym} color="#059669" sub={`${rangeLabel} · ${d.period.count} transactions`} />
        <Stat icon={<ArrowLeftRight size={22} />} label="Transfers" value={d.period.transfers} symbol={sym} color="#db2777" sub={`${rangeLabel} period`} />
      </div>

      <div className="grid lg:grid-cols-3 gap-3 sm:gap-4 mb-3 sm:mb-4">
        <Card className="lg:col-span-2 min-w-0">
          <h3 className="font-bold mb-1">Income vs Expense</h3><p className="text-xs text-slate-500 mb-3">{d.trendGranularity === 'day' ? 'Daily' : 'Monthly'} trend · {rangeLabel} period</p>
          <ResponsiveContainer width="100%" height={trendH}>
            <AreaChart data={d.trend || d.monthlyTrend} margin={{ top: 5, right: isMobile ? 4 : 12, left: isMobile ? -14 : 0, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" opacity={0.3} /><XAxis dataKey="label" tick={{ fontSize: isMobile ? 9 : 10 }} interval={Math.ceil((d.trend?.length || 1) / (isMobile ? 5 : 8))} tickMargin={6} /><YAxis width={isMobile ? 52 : 60} tick={{ fontSize: 11 }} tickFormatter={(v: any) => `${sym}${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} /><Tooltip formatter={(v: any) => fmtMoney(v, sym)} contentStyle={{ borderRadius: 12, fontSize: 13 }} wrapperStyle={{ maxWidth: '85vw' }} /><Legend wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="income" name="Income" stroke="#16a34a" fill="#16a34a" fillOpacity={0.18} strokeWidth={2} isAnimationActive={anim} />
              <Area type="monotone" dataKey="expense" name="Expense" stroke="#dc2626" fill="#dc2626" fillOpacity={0.15} strokeWidth={2} isAnimationActive={anim} /></AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card className="min-w-0">
          <h3 className="font-bold mb-1">Expense Categories</h3><p className="text-xs text-slate-500 mb-2">Period breakdown</p>
          {expCats.length ? <ResponsiveContainer width="100%" height={pieH}>
            <PieChart><Pie data={expCats} dataKey="total" nameKey="name" innerRadius={pieInner} outerRadius={pieOuter} paddingAngle={2} isAnimationActive={anim}>{expCats.map((c: any, i: number) => <Cell key={i} fill={c.color} />)}</Pie><Tooltip formatter={(v: any) => fmtMoney(v, sym)} contentStyle={{ borderRadius: 12, fontSize: 13 }} /><Legend wrapperStyle={{ fontSize: 12 }} /></PieChart>
          </ResponsiveContainer> : <p className="text-sm text-slate-500 py-12 text-center">No expenses in this period yet.</p>}
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-3 sm:gap-4 mb-3 sm:mb-4">
        <Card className="lg:col-span-2 min-w-0">
          <h3 className="font-bold mb-3">Daily spending (selected period)</h3>
          {d.dailySpending.length ? <ResponsiveContainer width="100%" height={barH}>
            <BarChart data={d.dailySpending} margin={{ top: 5, right: isMobile ? 4 : 12, left: isMobile ? -14 : 0, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" opacity={0.3} /><XAxis dataKey="date" tick={{ fontSize: isMobile ? 9 : 10 }} interval={Math.ceil(d.dailySpending.length / (isMobile ? 6 : 10))} tickMargin={6} /><YAxis width={isMobile ? 52 : 60} tick={{ fontSize: 11 }} tickFormatter={(v: any) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v} /><Tooltip formatter={(v: any) => fmtMoney(v, sym)} contentStyle={{ borderRadius: 12, fontSize: 13 }} /><Bar dataKey="amount" name="Spent" fill="#2563eb" radius={[6, 6, 0, 0]} isAnimationActive={anim} /></BarChart>
          </ResponsiveContainer> : <p className="text-sm text-slate-500 py-12 text-center">No spending recorded in this period.</p>}
        </Card>
        <Card className="min-w-0">
          <h3 className="font-bold mb-3">Income categories</h3>
          {incCats.length ? <div className="space-y-3">{incCats.slice(0, 6).map((c: any, i: number) => {
            const max = Math.max(...incCats.map((x: any) => x.total), 1);
            return <div key={i}><div className="flex justify-between gap-2 text-sm mb-1"><span className="truncate min-w-0">{c.name}</span><b className="shrink-0 [font-variant-numeric:tabular-nums]">{fmtMoney(c.total, sym)}</b></div><Progress pct={(c.total / max) * 100} color={c.color} /></div>;
          })}</div> : <p className="text-sm text-slate-500">No income in this period yet.</p>}
          <h3 className="font-bold mt-6 mb-3">Accounts</h3>
          <div className="space-y-2">{d.accounts.map((a: any) => <div key={a._id} className="flex items-center gap-3 text-sm min-w-0"><span className="w-3 h-3 rounded-full shrink-0" style={{ background: a.color }} /><span className="flex-1 truncate">{a.name}</span><b className="shrink-0 [font-variant-numeric:tabular-nums]">{fmtMoney(a.balance, sym)}</b></div>)}</div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-3 sm:gap-4">
        <Card className="lg:col-span-2 !p-0 overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-4"><h3 className="font-bold">Recent Transactions</h3><Link to="/transactions" className="text-sm text-blue-600 font-semibold shrink-0 min-h-[44px] inline-flex items-center">View all →</Link></div>
          {/* Phones: stacked activity list — no sideways table scrolling */}
          <div className="md:hidden border-t border-slate-100 dark:border-slate-800">
            {d.recentTransactions.length ? d.recentTransactions.map(recentRow) : <p className="px-4 py-8 text-center text-sm text-slate-500">No transactions in this period yet.</p>}
          </div>
          {/* Tablet & desktop: table */}
          <div className="hidden md:block overflow-x-auto"><table className="w-full min-w-[560px]"><thead className="bg-slate-50 dark:bg-slate-800 text-left text-xs uppercase text-slate-500"><tr><th>Transaction</th><th>Type</th><th>Category</th><th>Date</th><th className="text-right">Amount</th></tr></thead>
            <tbody>{d.recentTransactions.map((t: any) => <tr key={t._id} className="border-t border-slate-100 dark:border-slate-800">
              <td><b>{t.title}</b><p className="text-xs text-slate-400">{t.account?.name}</p></td>
              <td><span className="px-2 py-1 rounded-full text-xs font-semibold text-white whitespace-nowrap" style={{ background: TYPE_META[t.type]?.color }}>{TYPE_META[t.type]?.label}</span></td>
              <td>{t.category?.name || '—'}</td><td className="whitespace-nowrap">{fmtDate(t.date)}</td>
              <td className="text-right font-bold whitespace-nowrap [font-variant-numeric:tabular-nums]" style={{ color: TYPE_META[t.type]?.color }}>{TYPE_META[t.type]?.sign}{fmtMoney(t.amount, sym)}</td></tr>)}
              {!d.recentTransactions.length && <tr><td colSpan={5} className="text-center py-8 text-slate-500">No transactions in this period yet.</td></tr>}
            </tbody></table></div>
        </Card>
        <Card className="min-w-0">
          <h3 className="font-bold mb-3">Savings progress</h3>
          {d.savingsGoals.length ? d.savingsGoals.map((g: any) => <div key={g._id} className="mb-4"><div className="flex justify-between gap-2 text-sm mb-1"><span className="font-medium truncate min-w-0">{g.name}</span><span className="shrink-0 text-right [font-variant-numeric:tabular-nums]">{fmtMoney(g.currentAmount, sym)} <span className="text-slate-400">/ {fmtMoney(g.targetAmount, sym)}</span></span></div><Progress pct={g.progress} color={g.color} /><p className="text-xs text-slate-500 mt-1">{g.progress}% complete{g.targetDate ? ` · target ${fmtDate(g.targetDate)}` : ''}</p></div>) : <p className="text-sm text-slate-500">No savings goals yet. <Link className="text-blue-600 inline-flex items-center min-h-[32px]" to="/goals">Create one →</Link></p>}
          <h3 className="font-bold mt-6 mb-3">Budgets</h3>
          {d.budgets.length ? d.budgets.slice(0, 4).map((b: any) => <p key={b._id} className="text-sm mb-2 flex justify-between gap-2 min-w-0"><span className="truncate">{b.name}</span><b className="shrink-0 [font-variant-numeric:tabular-nums]">{fmtMoney(b.amount, sym)}</b></p>) : <p className="text-sm text-slate-500">No budgets set. <Link className="text-blue-600 inline-flex items-center min-h-[32px]" to="/budgets">Set a budget →</Link></p>}
        </Card>
      </div>

      <Modal open={showAdd} title="Quick Add Transaction" onClose={() => setShowAdd(false)}><TransactionForm onDone={() => { setShowAdd(false); load(); }} onCancel={() => setShowAdd(false)} /></Modal>
    </div>
  );
}
