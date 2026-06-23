import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/* ─── inline SVG icons (no extra dep) ─── */
const EyeIcon = ({ open }) =>
  open ? (
    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  ) : (
    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );

const SpinnerIcon = () => (
  <svg className="animate-spin" width="18" height="18" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
  </svg>
);

/* ─── Field wrapper ─── */
const Field = ({ label, error, children }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
      {label}
    </label>
    {children}
    {error && (
      <p className="text-xs text-rose-400 flex items-center gap-1">
        <span>⚠</span> {error}
      </p>
    )}
  </div>
);

/* ─── Text input ─── */
const Input = ({ type = 'text', placeholder, value, onChange, rightSlot, hasError }) => (
  <div className="relative">
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className={`w-full bg-slate-800/60 border rounded-xl px-4 py-3 text-sm text-white
        placeholder:text-slate-500 outline-none transition-all duration-200
        focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500
        ${hasError ? 'border-rose-500/70 bg-rose-500/5' : 'border-slate-700/60 hover:border-slate-600'}`}
    />
    {rightSlot && (
      <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightSlot}</div>
    )}
  </div>
);

/* ═══════════════════════════════════════════════════ LOGIN PAGE ═══ */
export default function LoginPage() {
  const { login }    = useAuth();
  const navigate     = useNavigate();
  const location     = useLocation();
  const from         = location.state?.from?.pathname || '/dashboard';

  const [form, setForm]       = useState({ email: '', password: '' });
  const [errors, setErrors]   = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  /* ── validation ── */
  const validate = () => {
    const e = {};
    if (!form.email.trim())                          e.email    = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password)                              e.password = 'Password is required';
    else if (form.password.length < 6)              e.password = 'Password must be at least 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const set = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
    if (apiError)      setApiError('');
  };

  /* ── submit ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await login(form.email.trim().toLowerCase(), form.password);
      navigate(from, { replace: true });
    } catch (err) {
      setApiError(
        err.response?.data?.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">

      {/* ── Left panel: branding ── */}
      <div className="hidden lg:flex flex-col justify-between w-[52%] bg-gradient-to-br from-slate-900 via-violet-950/40 to-slate-900 p-12 relative overflow-hidden">

        {/* subtle mesh */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full bg-violet-600/10 blur-[120px]"/>
          <div className="absolute bottom-0 right-0 w-[380px] h-[380px] rounded-full bg-indigo-600/10 blur-[100px]"/>
        </div>

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill="white" fillOpacity=".15"/>
              <path d="M8 12l3 3 5-5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="text-white font-bold text-lg tracking-tight">InterviewCoach</span>
        </div>

        {/* Hero text */}
        <div className="relative space-y-6 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse"/>
            AI-powered mock interviews
          </div>
          <h1 className="text-4xl font-bold text-white leading-tight tracking-tight">
            Practice until<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">
              confidence is&nbsp;habit
            </span>
          </h1>
          <p className="text-slate-400 text-base leading-relaxed">
            Real-time AI coaching, voice analysis, and actionable feedback — so the actual interview feels easy.
          </p>

          {/* Social proof */}
          <div className="flex items-center gap-4 pt-2">
            <div className="flex -space-x-2">
              {['V','A','M','R'].map((l, i) => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-slate-900 flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: ['#7c3aed','#4f46e5','#0891b2','#059669'][i] }}>
                  {l}
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-400">
              <span className="text-white font-semibold">2,400+</span> interviews practiced this week
            </p>
          </div>
        </div>

        {/* Quote */}
        <div className="relative border border-slate-700/50 rounded-2xl p-5 bg-slate-800/30 backdrop-blur-sm">
          <p className="text-slate-300 text-sm leading-relaxed italic">
            "After 3 sessions I stopped second-guessing my answers. Got the offer within two weeks."
          </p>
          <p className="text-slate-500 text-xs mt-3">— Priya S., Software Engineer at Stripe</p>
        </div>
      </div>

      {/* ── Right panel: form ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[400px]">

          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-3 mb-10">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                <path d="M8 12l3 3 5-5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="text-white font-bold text-lg">InterviewCoach</span>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-1.5">Welcome back</h2>
            <p className="text-slate-400 text-sm">Sign in to continue your practice</p>
          </div>

          {/* API error */}
          {apiError && (
            <div className="mb-5 flex items-start gap-3 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm">
              <span className="mt-0.5 text-rose-400">✕</span>
              <span>{apiError}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Field label="Email address" error={errors.email}>
              <Input
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={set('email')}
                hasError={!!errors.email}
              />
            </Field>

            <Field label="Password" error={errors.password}>
              <Input
                type={showPwd ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={set('password')}
                hasError={!!errors.password}
                rightSlot={
                  <button type="button" onClick={() => setShowPwd(p => !p)}
                    className="text-slate-500 hover:text-slate-300 transition-colors p-0.5">
                    <EyeIcon open={showPwd}/>
                  </button>
                }
              />
            </Field>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl
                bg-gradient-to-r from-violet-600 to-indigo-600
                hover:from-violet-500 hover:to-indigo-500
                disabled:opacity-60 disabled:cursor-not-allowed
                text-white font-semibold text-sm
                shadow-lg shadow-violet-500/25
                transition-all duration-200 active:scale-[0.98] mt-2"
            >
              {loading ? <><SpinnerIcon/> Signing in…</> : 'Sign in →'}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-slate-800"/>
            <span className="text-slate-600 text-xs">or</span>
            <div className="flex-1 h-px bg-slate-800"/>
          </div>

          {/* Sign up link */}
          <p className="text-center text-slate-400 text-sm">
            Don't have an account?{' '}
            <Link to="/register"
              className="text-violet-400 hover:text-violet-300 font-semibold transition-colors">
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
