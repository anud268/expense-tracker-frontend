import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Download, FileSpreadsheet, FileText, BarChart3 } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { api, download } from '../services/api';
import { RootState } from '../store/store';
import { Card, PageHead, RangePicker, useRange, Stat, Empty } from '../components/ui';
import { fmtMoney } from '../utils/format';

export default function Reports() {
  const sym = useSelector((s: RootState) => s.app.user?.currencySymbol || '₹');
  const r = useRange(); const [data, setData] = useState<any>(null); const [loading, setLoading] = useState(true);
  const [type, setType] = useState(''); const [cats, setCats] = useState<any[]>([]); const [accts, setAccts] = useState<any[]>([]);
  const load = () => { setLoading(true); api.get('/reports/summary', { params: { ...r.params, type } }).then(x => setData(x.data.data)).catch((e: any) => toast.error(e.message)).finally(() => setLoading(false)); };
  useEffect(load, [JSON.stringify(r.params), type]);
  useEffect(() => { api.get('/categories').then(x => setCats(x.data.data)); api.get('/accounts').then(x => setAccts(x.data.data)); }, []);
  const qs = () => { const q = new URLSearchParams(r.params as any); if (type) q.set('type', type); return q.toString(); };
  const catData = data ? Object.entries(data.byCategory).map(([name, total]: any) => ({ name, total })) : [];
  const COLORS = ['#2563eb', '#16a34a', '#dc2626', '#ea580c', '#7c3aed', '#0891b2', '#db2777', '#d97706', '#059669', '#64748b'];
  const byTypeData = data ? Object.entries(data.byType).map(([name, v]: any) => ({ name, total: v })) : [];

  return <div className="animate-in">
    <PageHead title="Reports & Analytics" desc="Daily · weekly · monthly · yearly, income, expense, category, account & cash-flow reports">
      <button className="btn btn-ghost" onClick={() => download(`/reports/export/csv?${qs()}`, 'report.csv')}><Download size={15} /> CSV</button>
      <button className="btn btn-ghost" onClick={() => download(`/reports/export/excel?${qs()}`, 'report.xlsx')}><FileSpreadsheet size={15} /> Excel</button>
      <button className="btn btn-primary" onClick={() => download(`/reports/export/pdf?${qs()}`, 'report.pdf')}><FileText size={15} /> PDF</button>
    </PageHead>
    <div className="flex flex-wrap gap-3 items-center mb-5"><RangePicker {...r} />
      <select className="input !w-auto" value={type} onChange={e => setType(e.target.value)}><option value="">All transaction types</option>{['income', 'expense', 'debit', 'credit', 'transfer', 'savings'].map(t => <option key={t} value={t}>{t}</option>)}</select>
      <span className="text-xs text-slate-500 flex items-center gap-1"><BarChart3 size={14} /> {data ? `${data.totals.count} transactions in range` : ''}</span></div>

    {loading || !data ? <Card><p className="text-center py-10 text-slate-500">Generating report…</p></Card> : <>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
        <Stat label="Income" value={data.totals.income} symbol={sym} icon="💰" color="#16a34a" />
        <Stat label="Expenses" value={data.totals.expense} symbol={sym} icon="🛒" color="#dc2626" />
        <Stat label="Debit / Credit" value={data.totals.debit} symbol={sym} icon="🏦" color="#ea580c" sub={`Credit ${fmtMoney(data.totals.credit, sym)}`} />
        <Stat label="Savings" value={data.totals.savings} symbol={sym} icon="🐷" color="#7c3aed" sub={`Transfers ${fmtMoney(data.totals.transfer, sym)} (excluded from income/expense)`} />
      </div>
      <div className="grid xl:grid-cols-2 gap-4 mb-4">
        <Card><h3 className="font-bold mb-3">By transaction type</h3>
          {byTypeData.length ? <ResponsiveContainer width="100%" height={250}><BarChart data={byTypeData}><CartesianGrid strokeDasharray="3 3" opacity={0.3} /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip formatter={(v: any) => fmtMoney(v, sym)} /><Bar dataKey="total" fill="#2563eb" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer> : <p className="text-slate-500 text-sm py-12 text-center">No data in this range.</p>}</Card>
        <Card><h3 className="font-bold mb-3">Category-wise report</h3>
          {catData.length ? <ResponsiveContainer width="100%" height={250}><PieChart><Pie data={catData} dataKey="total" nameKey="name" innerRadius={50} outerRadius={85}>{catData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip formatter={(v: any) => fmtMoney(v, sym)} /><Legend /></PieChart></ResponsiveContainer> : <p className="text-slate-500 text-sm py-12 text-center">No data in this range.</p>}</Card>
      </div>
      <div className="grid xl:grid-cols-2 gap-4">
        <Card><h3 className="font-bold mb-3">Account-wise report</h3>
          {Object.entries(data.byAccount).length ? Object.entries(data.byAccount).map(([k, v]: any) => <div key={k} className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800 text-sm"><span>{k}</span><b>{fmtMoney(v, sym)}</b></div>) : <p className="text-sm text-slate-500">No account activity.</p>}</Card>
        <Card><h3 className="font-bold mb-3">Budget performance hint</h3><p className="text-sm text-slate-500">Budget usage is tracked live on the Budgets page. Cash flow for this range: <b className="text-slate-800 dark:text-white">{fmtMoney((data.totals.income + data.totals.credit) - (data.totals.expense + data.totals.debit), sym)}</b> (transfers & savings excluded from income/expense).</p>
          <div className="mt-3 space-y-2">{['Daily Expense Report', 'Weekly Expense Report', 'Monthly Expense Report', 'Yearly Expense Report', 'Income Report', 'Expense Report', 'Cash Flow Report', 'Savings Report'].map(n => <p key={n} className="text-sm">✓ {n} — use the date range + type filter above, then export CSV / Excel / PDF.</p>)}</div></Card>
      </div>
      <Card className="mt-4 !p-0 overflow-hidden"><h3 className="font-bold px-5 py-4">Transaction detail</h3>
        <div className="overflow-x-auto max-h-[420px] overflow-y-auto"><table className="w-full min-w-[700px]"><thead className="bg-slate-50 dark:bg-slate-800 text-left text-xs uppercase text-slate-500 sticky top-0"><tr><th>Date</th><th>Title</th><th>Type</th><th>Category</th><th>Account</th><th className="text-right">Amount</th></tr></thead>
          <tbody>{data.transactions.map((t: any) => <tr key={t._id} className="border-t border-slate-100 dark:border-slate-800"><td>{new Date(t.date).toLocaleDateString('en-IN')}</td><td><b>{t.title}</b></td><td className="capitalize">{t.type}</td><td>{t.category?.name || '—'}</td><td>{t.account?.name}</td><td className="text-right font-bold">{fmtMoney(t.amount, sym)}</td></tr>)}
            {!data.transactions.length && <tr><td colSpan={6} className="text-center py-8 text-slate-500">No transactions in this range.</td></tr>}</tbody></table></div></Card>
    </>}
  </div>;
}
