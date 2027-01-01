import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store, RootState, thunks } from './store/store';
import Layout from './components/Layout';
import { Login, Register, Forgot, Reset } from './pages/Auth';
import { Skeleton } from './components/ui';
import { useMediaQuery } from './hooks/useViewport';

// Route-level code splitting: phones on mobile networks download only the
// page they open (Report charts / Recharts stay out of the initial bundle).
const Dashboard = lazy(() => import('./pages/Dashboard'));
const TransactionsPage = lazy(() => import('./pages/Transactions'));
const CalendarPage = lazy(() => import('./pages/Transactions').then(m => ({ default: m.CalendarPage })));
const Monthly = lazy(() => import('./pages/Monthly'));
const Accounts = lazy(() => import('./pages/Manage').then(m => ({ default: m.Accounts })));
const Categories = lazy(() => import('./pages/Manage').then(m => ({ default: m.Categories })));
const Budgets = lazy(() => import('./pages/Manage').then(m => ({ default: m.Budgets })));
const Goals = lazy(() => import('./pages/Manage').then(m => ({ default: m.Goals })));
const Recurring = lazy(() => import('./pages/Manage').then(m => ({ default: m.Recurring })));
const Reports = lazy(() => import('./pages/Reports'));
const Settings = lazy(() => import('./pages/Settings'));
const Notifications = lazy(() => import('./pages/Settings').then(m => ({ default: m.Notifications })));

const Fallback = () => (
  <div className="animate-in" aria-label="Loading page">
    <div className="h-7 w-44 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse mb-2" />
    <div className="h-4 w-64 max-w-full bg-slate-200 dark:bg-slate-700 rounded animate-pulse mb-5" />
    <Skeleton />
  </div>
);

function Protected({ children }: any) {
  const token = useSelector((s: RootState) => s.app.token);
  const user = useSelector((s: RootState) => s.app.user);
  const loading = useSelector((s: RootState) => s.app.loading);
  if (!token) return <Navigate to="/login" replace />;
  if (loading && !user) return <div className="min-h-dvh flex items-center justify-center text-slate-500 px-6 text-center">Loading FinTrack…</div>;
  return children;
}
function Boot() {
  const dispatch = useDispatch<any>(); const token = useSelector((s: RootState) => s.app.token);
  useEffect(() => { if (token) dispatch(thunks.fetchMe()); }, [token]);
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<Forgot />} />
      <Route path="/reset-password/:token" element={<Reset />} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route path="/" element={<Suspense fallback={<Fallback />}><Dashboard /></Suspense>} />
        <Route path="/transactions" element={<Suspense fallback={<Fallback />}><TransactionsPage /></Suspense>} />
        <Route path="/calendar" element={<Suspense fallback={<Fallback />}><CalendarPage /></Suspense>} />
        <Route path="/monthly" element={<Suspense fallback={<Fallback />}><Monthly /></Suspense>} />
        <Route path="/accounts" element={<Suspense fallback={<Fallback />}><Accounts /></Suspense>} />
        <Route path="/categories" element={<Suspense fallback={<Fallback />}><Categories /></Suspense>} />
        <Route path="/budgets" element={<Suspense fallback={<Fallback />}><Budgets /></Suspense>} />
        <Route path="/goals" element={<Suspense fallback={<Fallback />}><Goals /></Suspense>} />
        <Route path="/recurring" element={<Suspense fallback={<Fallback />}><Recurring /></Suspense>} />
        <Route path="/reports" element={<Suspense fallback={<Fallback />}><Reports /></Suspense>} />
        <Route path="/notifications" element={<Suspense fallback={<Fallback />}><Notifications /></Suspense>} />
        <Route path="/settings" element={<Suspense fallback={<Fallback />}><Settings /></Suspense>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
function Toasts() {
  const isPhone = useMediaQuery('(max-width: 767px)');
  return (
    <Toaster
      position={isPhone ? 'top-center' : 'top-right'}
      toastOptions={{
        style: { borderRadius: 12, fontSize: 14, maxWidth: 'calc(100vw - 24px)', wordBreak: 'break-word' },
      }}
    />
  );
}
export default function App() {
  return <Provider store={store}><BrowserRouter><Toasts /><Boot /></BrowserRouter></Provider>;
}
