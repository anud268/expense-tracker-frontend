import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store, RootState, thunks } from './store/store';
import Layout from './components/Layout';
import { Login, Register, Forgot, Reset } from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Transactions, { CalendarPage } from './pages/Transactions';
import { Accounts, Categories, Budgets, Goals, Recurring } from './pages/Manage';
import Reports from './pages/Reports';
import Settings, { Notifications } from './pages/Settings';
import Monthly from './pages/Monthly';

function Protected({ children }: any) {
  const token = useSelector((s: RootState) => s.app.token);
  const user = useSelector((s: RootState) => s.app.user);
  const loading = useSelector((s: RootState) => s.app.loading);
  if (!token) return <Navigate to="/login" replace />;
  if (loading && !user) return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading FinTrack…</div>;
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
        <Route path="/" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/monthly" element={<Monthly />} />
        <Route path="/accounts" element={<Accounts />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/budgets" element={<Budgets />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/recurring" element={<Recurring />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
export default function App() {
  return <Provider store={store}><BrowserRouter><Toaster position="top-right" toastOptions={{ style: { borderRadius: 12, fontSize: 14 } }} /><Boot /></BrowserRouter></Provider>;
}
