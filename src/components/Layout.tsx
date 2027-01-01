import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { LayoutDashboard, ArrowLeftRight, Wallet, Tags, PiggyBank, Target, Repeat, BarChart3, Bell, Settings, LogOut, Moon, Sun, Search, Menu, X, CalendarDays, CalendarRange, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { RootState, logout, setTheme, thunks } from '../store/store';
import { fmtMoney, fmtDate, TYPE_META } from '../utils/format';
import { useBodyScrollLock } from '../hooks/useViewport';

const LINKS = [
  { to: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
  { to: '/transactions', icon: <ArrowLeftRight size={20} />, label: 'Transactions' },
  { to: '/calendar', icon: <CalendarDays size={20} />, label: 'Calendar' },
  { to: '/monthly', icon: <CalendarRange size={20} />, label: 'Monthly' },
  { to: '/accounts', icon: <Wallet size={20} />, label: 'Accounts' },
  { to: '/categories', icon: <Tags size={20} />, label: 'Categories' },
  { to: '/budgets', icon: <PiggyBank size={20} />, label: 'Budgets' },
  { to: '/goals', icon: <Target size={20} />, label: 'Savings Goals' },
  { to: '/recurring', icon: <Repeat size={20} />, label: 'Recurring' },
  { to: '/reports', icon: <BarChart3 size={20} />, label: 'Reports' },
  { to: '/notifications', icon: <Bell size={20} />, label: 'Notifications' },
  { to: '/settings', icon: <Settings size={20} />, label: 'Settings' },
];

/** Primary destinations shown in the phone bottom bar (rest lives in the drawer). */
const BOTTOM_LINKS = [
  { to: '/', icon: <LayoutDashboard size={22} />, label: 'Home' },
  { to: '/transactions', icon: <ArrowLeftRight size={22} />, label: 'Activity' },
  { to: '/budgets', icon: <PiggyBank size={22} />, label: 'Budgets' },
  { to: '/reports', icon: <BarChart3 size={22} />, label: 'Reports' },
];

export default function Layout() {
  const user = useSelector((s: RootState) => s.app.user);
  const unread = useSelector((s: RootState) => s.app.unread);
  const theme = useSelector((s: RootState) => s.app.theme);
  const dispatch = useDispatch<any>(); const nav = useNavigate(); const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState(''); const [results, setResults] = useState<any>(null);
  const timer = useRef<any>(null);

  useEffect(() => { dispatch(thunks.fetchNotifications()); const iv = setInterval(() => dispatch(thunks.fetchNotifications()), 60000); return () => clearInterval(iv); }, []);
  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); }, [theme]);
  useEffect(() => { setOpen(false); setSearchOpen(false); }, [loc.pathname]);
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const search = (v: string) => {
    setQ(v); clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      if (!v.trim()) { setResults(null); return; }
      try { setResults((await api.get('/search', { params: { q: v } })).data.data); } catch {}
    }, 300);
  };
  const sym = user?.currencySymbol || '₹';
  const doLogout = () => { dispatch(logout()); nav('/login'); toast.success('Logged out'); };

  const searchBox = (
    <div className="relative w-full">
      <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
      <input
        className="input !pl-11 !rounded-full !bg-slate-100 dark:!bg-slate-800 !border-transparent focus:!bg-white dark:focus:!bg-slate-800"
        placeholder="Search transactions, accounts…"
        aria-label="Global search"
        value={q}
        onChange={e => search(e.target.value)}
        onBlur={() => setTimeout(() => setResults(null), 250)}
      />
      {results && (
        <div className="absolute mt-2 left-0 right-0 sm:left-auto sm:right-auto sm:w-[min(28rem,90vw)] card !p-2 shadow-2xl z-50 max-h-[60dvh] overflow-y-auto text-sm animate-pop">
          {['transactions', 'accounts', 'categories', 'goals'].map(k => results[k]?.length > 0 && (
            <div key={k} className="mb-2"><p className="text-[11px] font-bold uppercase text-slate-400 px-2 py-1">{k}</p>
              {results[k].map((x: any) => <button key={x._id} className="w-full min-h-[44px] text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-3" onMouseDown={e => e.preventDefault()} onClick={() => { nav(k === 'transactions' ? '/transactions' : k === 'accounts' ? '/accounts' : k === 'categories' ? '/categories' : '/goals'); setResults(null); setQ(''); setSearchOpen(false); }}>
                <span className="truncate">{x.title || x.name}</span><span className="text-slate-500 shrink-0">{x.amount ? fmtMoney(x.amount, sym) : fmtDate(x.date)}</span></button>)}
            </div>
          ))}
          {results && !Object.values(results).some((v: any) => v?.length) && <p className="p-3 text-slate-500 text-sm">No results for “{q}”</p>}
        </div>
      )}
    </div>
  );

  const brand = (
    <div className="flex items-center gap-3 min-w-0">
      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 text-white flex items-center justify-center font-extrabold shrink-0" aria-hidden>₹</div>
      <div className="min-w-0"><p className="font-extrabold leading-none">FinTrack</p><p className="text-[11px] text-slate-500 truncate">Personal Finance</p></div>
    </div>
  );

  const sidebarFull = (closable = false) => (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 sm:px-5 py-4 sm:py-5 flex items-center gap-3">
        <div className="flex-1 min-w-0">{brand}</div>
        {closable && (
          <button className="btn-icon btn-ghost shrink-0" onClick={() => setOpen(false)} aria-label="Close menu"><X size={20} /></button>
        )}
      </div>
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto no-scrollbar pb-3" aria-label="Primary">
        {LINKS.map(l => (
          <NavLink key={l.to} to={l.to} end={l.to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 px-3.5 min-h-[48px] rounded-xl text-[15px] sm:text-sm font-medium transition active:scale-[.98] ${isActive ? 'bg-blue-600 text-white shadow' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
            <span className="shrink-0">{l.icon}</span><span className="flex-1 truncate">{l.label}</span>
            {l.label === 'Notifications' && unread > 0 && <span className="bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0">{unread}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 pb-safe">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold shrink-0" aria-hidden>{user?.name?.[0]?.toUpperCase() || 'U'}</div>
          <div className="flex-1 min-w-0"><p className="text-sm font-semibold truncate">{user?.name}</p><p className="text-xs text-slate-500 truncate">{user?.email}</p></div>
        </div>
        <button className="btn btn-ghost w-full" onClick={doLogout}><LogOut size={16} /> Logout</button>
      </div>
    </div>
  );

  /* Tablet icon rail (768–1023px): icons + micro-labels, no drawer needed */
  const sidebarRail = (
    <div className="flex flex-col h-full min-h-0 items-stretch">
      <div className="pt-4 pb-3 flex justify-center"><div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 text-white flex items-center justify-center font-extrabold text-lg" aria-hidden>₹</div></div>
      <nav className="flex-1 px-2 space-y-1 overflow-y-auto no-scrollbar pb-2" aria-label="Primary">
        {LINKS.map(l => (
          <NavLink key={l.to} to={l.to} end={l.to === '/'} title={l.label} aria-label={l.label} className={({ isActive }) => `relative flex flex-col items-center justify-center gap-1 w-full min-h-[52px] py-1.5 rounded-xl transition active:scale-[.96] ${isActive ? 'bg-blue-600 text-white shadow' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
            {l.icon}
            <span className="text-[9px] font-semibold leading-none">{l.label.split(' ')[0]}</span>
            {l.label === 'Notifications' && unread > 0 && <span className="absolute top-1.5 right-2.5 bg-red-500 text-white text-[9px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center">{unread}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="p-2 border-t border-slate-200 dark:border-slate-800 flex flex-col items-center gap-2 pb-safe">
        <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold" title={user?.name || ''} aria-hidden>{user?.name?.[0]?.toUpperCase() || 'U'}</div>
        <button className="btn-icon btn-ghost" onClick={doLogout} aria-label="Logout" title="Logout"><LogOut size={18} /></button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh">
      {/* Desktop full sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 sticky top-0 h-dvh overflow-hidden">{sidebarFull()}</aside>
      {/* Tablet icon rail */}
      <aside className="hidden md:flex lg:hidden w-[76px] shrink-0 flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 sticky top-0 h-dvh overflow-hidden">{sidebarRail}</aside>

      {/* Mobile drawer (hamburger / "More") */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px] animate-fade" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-[86vw] max-w-[320px] bg-white dark:bg-slate-900 shadow-2xl animate-drawer overflow-hidden pt-safe">
            {sidebarFull(true)}
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 pt-safe">
          <div className="px-3 sm:px-4 lg:px-6 py-2.5 flex items-center gap-2 sm:gap-3">
            {/* Phone: hamburger + brand */}
            <button className="btn-icon btn-ghost md:hidden shrink-0" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={22} /></button>
            <div className="md:hidden shrink-0 [&>div>div:last-child]:hidden">{brand}</div>

            {/* Inline search (tablet & desktop) */}
            <div className="hidden sm:block flex-1 max-w-md min-w-0">{searchBox}</div>
            <div className="flex-1 sm:hidden" />

            {/* Search toggle (phones) */}
            <button className="btn-icon btn-ghost sm:hidden shrink-0" onClick={() => setSearchOpen(v => !v)} aria-label="Toggle search" aria-expanded={searchOpen}>
              {searchOpen ? <X size={20} /> : <Search size={20} />}
            </button>
            <button className="btn btn-primary hidden md:inline-flex shrink-0" onClick={() => nav('/transactions?action=new')}><Plus size={16} /> Quick Add</button>
            <button className="btn-icon btn-ghost relative shrink-0" onClick={() => nav('/notifications')} aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}>
              <Bell size={20} />
              {unread > 0 && <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center">{unread}</span>}
            </button>
            <button className="btn-icon btn-ghost shrink-0" onClick={() => dispatch(setTheme(theme === 'dark' ? 'light' : 'dark'))} aria-label="Toggle theme">{theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}</button>
          </div>
          {/* Expandable full-width search row (phones) */}
          {searchOpen && <div className="sm:hidden px-3 pb-3 animate-pop">{searchBox}</div>}
        </header>

        <main className="flex-1 w-full px-3 py-4 sm:p-6 max-w-[1400px] mx-auto pb-28 md:pb-6"><Outlet /></main>
      </div>

      {/* Phone bottom navigation with raised centre FAB */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe" aria-label="Primary mobile">
        <div className="grid grid-cols-5 items-end px-1">
          {BOTTOM_LINKS.slice(0, 2).map(l => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => `flex flex-col items-center justify-center gap-0.5 min-h-[56px] text-[10px] font-semibold ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}>
              {l.icon}<span>{l.label}</span>
            </NavLink>
          ))}
          <div className="flex justify-center">
            <button onClick={() => nav('/transactions?action=new')} aria-label="Add transaction" className="btn-icon !min-w-[52px] !min-h-[52px] -translate-y-3 rounded-full bg-blue-600 text-white shadow-2xl active:scale-95 ring-4 ring-slate-100 dark:ring-slate-950">
              <Plus size={26} strokeWidth={2.5} />
            </button>
          </div>
          {BOTTOM_LINKS.slice(2, 3).map(l => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => `flex flex-col items-center justify-center gap-0.5 min-h-[56px] text-[10px] font-semibold ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}>
              {l.icon}<span>{l.label}</span>
            </NavLink>
          ))}
          <button onClick={() => setOpen(true)} className="relative flex flex-col items-center justify-center gap-0.5 min-h-[56px] text-[10px] font-semibold text-slate-500 dark:text-slate-400" aria-label="More menu">
            <Menu size={22} /><span>More</span>
            {unread > 0 && <span className="absolute top-1.5 right-[18%] bg-red-500 text-white text-[9px] font-bold min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center">{unread}</span>}
          </button>
        </div>
      </nav>
    </div>
  );
}
