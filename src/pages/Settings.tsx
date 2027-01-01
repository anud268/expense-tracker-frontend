import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api, download } from '../services/api';
import { RootState, setUser, setTheme, logout, thunks } from '../store/store';
import { Card, PageHead } from '../components/ui';

export function Notifications() {
  const dispatch = useDispatch<any>(); const items = useSelector((s: RootState) => s.app.notifications);
  const [loading, setLoading] = useState(false);
  const doReload = () => dispatch(thunks.fetchNotifications());
  const mark = async (id: string) => { try { await api.put(`/notifications/${id}/read`); doReload(); } catch (e: any) { toast.error(e.message); } };
  const markAll = async () => { try { await api.put('/notifications/read-all'); toast.success('All marked read'); doReload(); } catch (e: any) { toast.error(e.message); } };
  const remove = async (id: string) => { try { await api.delete(`/notifications/${id}`); doReload(); } catch (e: any) { toast.error(e.message); } };
  const icon = (t: string) => ({ budget: '🎯', expense: '⚠️', recurring: '🔁', goal: '🏆', bill: '🧾', info: 'ℹ️' } as any)[t] || 'ℹ️';
  return <div className="animate-in">
    <PageHead title="Notifications" desc="Budget alerts, recurring executions & savings goal updates">
      <button className="btn btn-primary" onClick={markAll}>Mark all read</button></PageHead>
    <Card className="!p-0 overflow-hidden">
      {items.length ? items.map((n: any) => <div key={n._id} className={`flex flex-wrap gap-x-3 gap-y-2.5 px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-slate-800 last:border-0 ${n.isRead ? 'opacity-60' : 'bg-blue-50/50 dark:bg-blue-950/30'}`}>
        <span className="text-xl shrink-0" aria-hidden>{icon(n.type)}</span>
        <div className="flex-1 min-w-[180px]"><b className="text-sm block break-words">{n.title}</b><p className="text-sm text-slate-500 break-words">{n.message}</p><p className="text-xs text-slate-400 mt-0.5">{new Date(n.createdAt).toLocaleString('en-IN')} · {n.type}</p></div>
        <div className="flex gap-2 w-full min-[480px]:w-auto shrink-0 [&>*]:flex-1 min-[480px]:[&>*]:flex-none">{!n.isRead && <button className="btn btn-ghost btn-chip" onClick={() => mark(n._id)}>Mark read</button>}<button className="btn btn-danger btn-chip" onClick={() => remove(n._id)}>Delete</button></div>
      </div>) : <p className="p-6 sm:p-10 text-center text-slate-500">🔔 No notifications yet. Budget-limit and goal-completion alerts will appear here.</p>}
    </Card>
  </div>;
}

export default function Settings() {
  const user = useSelector((s: RootState) => s.app.user); const theme = useSelector((s: RootState) => s.app.theme);
  const dispatch = useDispatch<any>(); const nav = useNavigate();
  const [f, setF] = useState<any>(user || {}); const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  React.useEffect(() => { if (user) setF(user); }, [user]);
  const saveProfile = async (e: React.FormEvent) => { e.preventDefault(); try { const r = await api.put('/users/profile', f); dispatch(setUser(r.data.user)); toast.success('Profile saved'); } catch (e: any) { toast.error(e.message); } };
  const changePw = async (e: React.FormEvent) => { e.preventDefault(); if (pw.newPassword !== pw.confirm) return toast.error('New passwords do not match'); try { await api.put('/users/change-password', pw); toast.success('Password changed'); setPw({ currentPassword: '', newPassword: '', confirm: '' }); } catch (e: any) { toast.error(e.message); } };
  const backup = async () => { try { await download('/users/backup', 'backup.json'); toast.success('Backup downloaded'); } catch (e: any) { toast.error(e.message); } };
  const set = (k: string, v: any) => setF({ ...f, [k]: v });
  return <div className="animate-in max-w-3xl">
    <PageHead title="Settings" desc="Profile, currency, theme, security & data" />
    <div className="space-y-4">
      <Card><h3 className="font-bold mb-4">Profile & preferences</h3>
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">Full name</label><input className="input" value={f.name || ''} onChange={e => set('name', e.target.value)} /></div>
            <div><label className="label">Email</label><input className="input opacity-60" value={f.email || ''} disabled /></div>
            <div><label className="label">Currency code</label><select className="input" value={f.currency || 'INR'} onChange={e => { set('currency', e.target.value); set('currencySymbol', { INR: '₹', USD: '$', EUR: '€', GBP: '£' }[e.target.value] || e.target.value); }}>{['INR', 'USD', 'EUR', 'GBP'].map(c => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label">Symbol</label><input className="input" value={f.currencySymbol || '₹'} onChange={e => set('currencySymbol', e.target.value)} /></div>
            <div><label className="label">Date format</label><select className="input" value={f.dateFormat || ''} onChange={e => set('dateFormat', e.target.value)}>{['DD MMM YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'].map(d => <option key={d}>{d}</option>)}</select></div>
            <div><label className="label">Theme</label><div className="flex gap-2">{(['light', 'dark'] as const).map(t => <button type="button" key={t} onClick={() => { set('theme', t); dispatch(setTheme(t)); }} className={`btn capitalize ${theme === t ? 'btn-primary' : 'btn-ghost'}`}>{t}</button>)}</div></div>
          </div>
          <label className="flex items-center gap-2.5 text-sm min-h-[44px] cursor-pointer"><input type="checkbox" className="w-5 h-5 shrink-0 accent-blue-600" checked={!!f.notificationsEnabled} onChange={e => set('notificationsEnabled', e.target.checked)} /> Enable notifications</label>
          <label className="flex items-center gap-2.5 text-sm min-h-[44px] cursor-pointer"><input type="checkbox" className="w-5 h-5 shrink-0 accent-blue-600" checked={!!f.budgetAlertEnabled} onChange={e => set('budgetAlertEnabled', e.target.checked)} /> Budget limit alerts</label>
          <button className="btn btn-primary w-full sm:w-auto min-h-[48px]">Save Preferences</button>
        </form></Card>

      <Card><h3 className="font-bold mb-4">Change password</h3>
        <form onSubmit={changePw} className="space-y-4">
          <div><label className="label">Current password</label><input type="password" className="input" value={pw.currentPassword} onChange={e => setPw({ ...pw, currentPassword: e.target.value })} /></div>
          <div className="grid sm:grid-cols-2 gap-4"><div><label className="label">New password</label><input type="password" className="input" value={pw.newPassword} onChange={e => setPw({ ...pw, newPassword: e.target.value })} /></div>
            <div><label className="label">Confirm new</label><input type="password" className="input" value={pw.confirm} onChange={e => setPw({ ...pw, confirm: e.target.value })} /></div></div>
          <button className="btn btn-primary w-full sm:w-auto min-h-[48px]">Update Password</button>
        </form></Card>

      <Card><h3 className="font-bold mb-2">Data & account</h3><p className="text-sm text-slate-500 mb-4">Download a full JSON backup of all your accounts, transactions, budgets, goals and categories.</p>
        <div className="flex flex-col min-[480px]:flex-row min-[480px]:flex-wrap gap-2 sm:gap-3 [&>*]:w-full min-[480px]:[&>*]:w-auto"><button className="btn btn-ghost" onClick={backup}>⬇ Download Backup (JSON)</button>
          <button className="btn btn-ghost" onClick={() => nav('/accounts')}>Manage Accounts</button>
          <button className="btn bg-red-50 text-red-600" onClick={() => { dispatch(logout()); nav('/login'); }}>Logout</button></div></Card>
    </div>
  </div>;
}
