import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { LayoutDashboard, ArrowLeftRight, Wallet, Tags, PiggyBank, Target, Repeat, BarChart3, Bell, Settings, LogOut, Moon, Sun, Search, Menu, X, CalendarDays, CalendarRange, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { RootState, logout, setTheme, thunks } from '../store/store';
import { fmtMoney, fmtDate, TYPE_META } from '../utils/format';

const LINKS = [
  { to: '/', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  { to: '/transactions', icon: <ArrowLeftRight size={18} />, label: 'Transactions' },
  { to: '/calendar', icon: <CalendarDays size={18} />, label: 'Calendar' },
  { to: '/monthly', icon: <CalendarRange size={18} />, label: 'Monthly' },
  { to: '/accounts', icon: <Wallet size={18} />, label: 'Accounts' },
  { to: '/categories', icon: <Tags size={18} />, label: 'Categories' },
  { to: '/budgets', icon: <PiggyBank size={18} />, label: 'Budgets' },
  { to: '/goals', icon: <Target size={18} />, label: 'Savings Goals' },
  { to: '/recurring', icon: <Repeat size={18} />, label: 'Recurring' },
  { to: '/reports', icon: <BarChart3 size={18} />, label: 'Reports' },
  { to: '/notifications', icon: <Bell size={18} />, label: 'Notifications' },
  { to: '/settings', icon: <Settings size={18} />, label: 'Settings' },
];

export default function Layout() {
  const user = useSelector((s: RootState) => s.app.user);
  const unread = useSelector((s: RootState) => s.app.unread);
  const theme = useSelector((s: RootState) => s.app.theme);
  const dispatch = useDispatch<any>(); const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(''); const [results, setResults] = useState<any>(null);
  const timer = useRef<any>(null);

  useEffect(() => { dispatch(thunks.fetchNotifications()); const iv = setInterval(() => dispatch(thunks.fetchNotifications()), 60000); return () => clearInterval(iv); }, []);
  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); }, [theme]);

  const search = (v: string) => {
    setQ(v); clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      if (!v.trim()) { setResults(null); return; }
      try { setResults((await api.get('/search', { params: { q: v } })).data.data); } catch {}
    }, 300);
  };
  const sym = user?.currencySymbol || '₹';

  const sidebar = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 text-white flex items-center justify-center font-extrabold">₹</div>
        <div><p className="font-extrabold leading-none">FinTrack</p><p className="text-[11px] text-slate-500">Personal Finance</p></div>
      </div>
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {LINKS.map(l => (
          <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${isActive ? 'bg-blue-600 text-white shadow' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
            {l.icon}<span className="flex-1">{l.label}</span>
            {l.label === 'Notifications' && unread > 0 && <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{unread}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
          <div className="flex-1 min-w-0"><p className="text-sm font-semibold truncate">{user?.name}</p><p className="text-xs text-slate-500 truncate">{user?.email}</p></div>
        </div>
        <button className="btn btn-ghost w-full justify-center" onClick={() => { dispatch(logout()); nav('/login'); toast.success('Logged out'); }}><LogOut size={16} /> Logout</button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="hidden lg:block w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 sticky top-0 h-screen">{sidebar}</aside>
      {open && <div className="lg:hidden fixed inset-0 z-40"><div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} /><div className="relative w-64 h-full bg-white dark:bg-slate-900">{sidebar}</div></div>}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-950/80 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center gap-3">
          <button className="lg:hidden btn-ghost btn !px-2" onClick={() => setOpen(true)}><Menu size={20} /></button>
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input !pl-9" placeholder="Global search transactions, accounts, categories…" value={q} onChange={e => search(e.target.value)} onBlur={() => setTimeout(() => setResults(null), 250)} />
            {results && (
              <div className="absolute mt-2 w-full card shadow-xl z-50 max-h-96 overflow-y-auto p-2 text-sm">
                {['transactions', 'accounts', 'categories', 'goals'].map(k => results[k]?.length > 0 && (
                  <div key={k} className="mb-2"><p className="text-[11px] font-bold uppercase text-slate-400 px-2">{k}</p>
                    {results[k].map((x: any) => <button key={x._id} className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex justify-between" onClick={() => { nav(k === 'transactions' ? '/transactions' : k === 'accounts' ? '/accounts' : k === 'categories' ? '/categories' : '/goals'); setResults(null); setQ(''); }}>
                      <span>{x.title || x.name}</span><span className="text-slate-500">{x.amount ? fmtMoney(x.amount, sym) : fmtDate(x.date)}</span></button>)}
                  </div>
                ))}
                {results && !Object.values(results).some((v: any) => v.length) && <p className="p-3 text-slate-500 text-sm">No results for “{q}”</p>}
              </div>
            )}
          </div>
          <button className="btn btn-primary hidden sm:inline-flex" onClick={() => nav('/transactions?action=new')}><Plus size={16} /> Quick Add</button>
          <button className="btn-ghost btn !px-2.5 relative" onClick={() => nav('/notifications')}><Bell size={18} />{unread > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center">{unread}</span>}</button>
          <button className="btn-ghost btn !px-2.5" onClick={() => dispatch(setTheme(theme === 'dark' ? 'light' : 'dark'))}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
        </header>
        <main className="p-4 sm:p-6 max-w-[1400px] mx-auto"><Outlet /></main>
      </div>
    </div>
  );
}
