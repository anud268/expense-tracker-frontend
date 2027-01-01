import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import { Wallet, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { thunks } from '../store/store'; 

const Shell = ({ children, title, sub }: any) => (
  <div className="min-h-dvh flex flex-col lg:flex-row">
    <div className="hidden lg:flex flex-1 bg-gradient-to-br from-blue-700 via-blue-600 to-emerald-500 text-white p-12 flex-col justify-between">
      <div className="flex items-center gap-3"><div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center"><Wallet /></div><span className="font-extrabold text-xl">FinTrack</span></div>
      <div><h1 className="text-4xl font-extrabold leading-tight">Your money,<br />beautifully organized.</h1><p className="mt-4 text-white/80 max-w-md">Track income, expenses, accounts, budgets and savings goals in one secure dashboard — with real-time analytics.</p>
        <div className="grid grid-cols-3 gap-4 mt-10 max-w-md">{[['₹2.4L', 'Avg. tracked'], ['100%', 'Private & secure'], ['12+', 'Report types']].map(([a, b]) => <div key={b}><p className="font-extrabold text-xl">{a}</p><p className="text-xs text-white/70">{b}</p></div>)}</div></div>
      <p className="text-xs text-white/60">INR ₹ by default · JWT-secured · Your data stays yours</p>
    </div>
    <div className="flex-1 flex flex-col min-h-0">
      {/* Phones/tablets: compact branded header instead of the bare form */}
      <div className="lg:hidden shrink-0 bg-gradient-to-br from-blue-700 via-blue-600 to-emerald-500 text-white px-5 pb-6 rounded-b-[28px] shadow-sm" style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top))' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0"><Wallet size={20} /></div>
          <span className="font-extrabold text-lg">FinTrack</span>
        </div>
        <h1 className="text-[22px] font-extrabold leading-snug mt-4">Your money, beautifully organized.</h1>
        <p className="text-sm text-white/80 mt-1">Income, expenses, budgets & savings — in one secure dashboard.</p>
      </div>
      <div className="flex-1 flex items-start sm:items-center justify-center px-5 py-6 sm:p-8 pb-safe">
        <div className="w-full max-w-md animate-in">
          <h2 className="text-2xl font-extrabold">{title}</h2><p className="text-sm text-slate-500 mt-1 mb-6">{sub}</p>{children}
        </div>
      </div>
    </div>
  </div>
);
const Err = () => <ErrorMessage name={undefined as any} className="hidden" />;
function FieldErr({ name }: { name: string }) { return <ErrorMessage name={name}>{m => <p className="text-red-500 text-xs mt-1">{m}</p>}</ErrorMessage>; }

export function Login() {
  const nav = useNavigate(); const dispatch = useDispatch<any>();
  return <Shell title="Welcome back" sub="Sign in to your FinTrack account">
    <Formik initialValues={{ email: '', password: '' }} validationSchema={Yup.object({ email: Yup.string().email('Invalid email').required('Required'), password: Yup.string().required('Required') })}
      onSubmit={async (v, { setSubmitting }) => { try { await dispatch(thunks.login(v)).unwrap(); toast.success('Welcome back!'); nav('/'); } catch (e: any) { toast.error(e.message); } setSubmitting(false); }}>
      {({ isSubmitting }) => <Form className="space-y-4">
        <div><label className="label">Email</label><Field name="email" type="email" inputMode="email" autoComplete="email" className="input" placeholder="you@example.com" /><FieldErr name="email" /></div>
        <div><label className="label">Password</label><Field name="password" type="password" autoComplete="current-password" className="input" placeholder="••••••••" /><FieldErr name="password" /></div>
        <div className="text-right"><Link className="inline-flex items-center min-h-[44px] text-sm text-blue-600 hover:underline" to="/forgot-password">Forgot password?</Link></div>
        <button className="btn btn-primary w-full justify-center !py-3 !min-h-[50px] text-base" disabled={isSubmitting}>{isSubmitting && <Loader2 className="animate-spin" size={16} />} Sign In</button>
        <p className="text-sm text-center text-slate-500">New here? <Link className="text-blue-600 font-semibold" to="/register">Create account</Link></p>
      </Form>}
    </Formik></Shell>;
}

export function Register() {
  const nav = useNavigate(); const dispatch = useDispatch<any>();
  return <Shell title="Create your account" sub="Start tracking your finances in minutes — default Cash & Bank accounts are created for you.">
    <Formik initialValues={{ name: '', email: '', password: '', confirm: '' }}
      validationSchema={Yup.object({ name: Yup.string().required('Required'), email: Yup.string().email('Invalid email').required('Required'), password: Yup.string().min(6, 'At least 6 characters').required('Required'), confirm: Yup.string().oneOf([Yup.ref('password')], 'Passwords must match').required('Required') })}
      onSubmit={async (v, { setSubmitting }) => { try { await dispatch(thunks.register({ name: v.name, email: v.email, password: v.password })).unwrap(); toast.success('Account created!'); nav('/'); } catch (e: any) { toast.error(e.message); } setSubmitting(false); }}>
      {({ isSubmitting }) => <Form className="space-y-4">
        <div><label className="label">Full name</label><Field name="name" autoComplete="name" className="input" placeholder="Aarav Sharma" /><FieldErr name="name" /></div>
        <div><label className="label">Email</label><Field name="email" type="email" inputMode="email" autoComplete="email" className="input" placeholder="you@example.com" /><FieldErr name="email" /></div>
        <div><label className="label">Password</label><Field name="password" type="password" autoComplete="new-password" className="input" /><FieldErr name="password" /></div>
        <div><label className="label">Confirm password</label><Field name="confirm" type="password" autoComplete="new-password" className="input" /><FieldErr name="confirm" /></div>
        <button className="btn btn-primary w-full justify-center !py-3 !min-h-[50px] text-base" disabled={isSubmitting}>{isSubmitting && <Loader2 className="animate-spin" size={16} />} Create Account</button>
        <p className="text-sm text-center text-slate-500">Already have an account? <Link className="text-blue-600 font-semibold" to="/login">Sign in</Link></p>
      </Form>}
    </Formik></Shell>;
}

export function Forgot() {
  const [token, setToken] = useState('');
  return <Shell title="Forgot password?" sub="Enter your email and we'll send a reset token (valid 1 hour).">
    <Formik initialValues={{ email: '' }} validationSchema={Yup.object({ email: Yup.string().email().required('Required') })}
      onSubmit={async (v, { setSubmitting }) => { try { const r = await api.post('/auth/forgot-password', v); toast.success(r.data.message); if (r.data.resetToken) setToken(r.data.resetToken); } catch (e: any) { toast.error(e.message); } setSubmitting(false); }}>
      {({ isSubmitting }) => <Form className="space-y-4">
        <div><label className="label">Email</label><Field name="email" type="email" inputMode="email" autoComplete="email" className="input" /><FieldErr name="email" /></div>
        <button className="btn btn-primary w-full justify-center !min-h-[50px] text-base" disabled={isSubmitting}>Send Reset Token</button>
        <Link className="block text-center text-sm text-blue-600" to="/login">Back to sign in</Link>
      </Form>}
    </Formik>
    {token && <div className="mt-4 card p-4 text-sm">Dev reset token: <code className="break-all text-blue-600">{token}</code><br /><Link className="text-blue-600 underline" to={`/reset-password/${token}`}>Open reset page →</Link></div>}
  </Shell>;
}

export function Reset() {
  const { token } = useParams(); const nav = useNavigate(); const dispatch = useDispatch<any>();
  return <Shell title="Reset password" sub="Choose a new password for your account.">
    <Formik initialValues={{ password: '', confirm: '' }} validationSchema={Yup.object({ password: Yup.string().min(6).required('Required'), confirm: Yup.string().oneOf([Yup.ref('password')], 'Must match').required('Required') })}
      onSubmit={async (v, { setSubmitting }) => { try { const r = await api.post(`/auth/reset-password/${token}`, { password: v.password }); localStorage.setItem('token', r.data.token); toast.success('Password reset!'); nav('/'); } catch (e: any) { toast.error(e.message); } setSubmitting(false); }}>
      {({ isSubmitting }) => <Form className="space-y-4">
        <div><label className="label">New password</label><Field name="password" type="password" autoComplete="new-password" className="input" /><FieldErr name="password" /></div>
        <div><label className="label">Confirm</label><Field name="confirm" type="password" autoComplete="new-password" className="input" /><FieldErr name="confirm" /></div>
        <button className="btn btn-primary w-full justify-center !min-h-[50px] text-base" disabled={isSubmitting}>Reset Password</button>
      </Form>}
    </Formik></Shell>;
}
