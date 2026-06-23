import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/* ─── icons ─── */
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

const CheckIcon = () => (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
    <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

/* ─── shared sub-components ─── */
const Field = ({ label, error, hint, children }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">{label}</label>
    {children}
    {error && <p className="text-xs text-rose-400 flex items-center gap-1"><span>⚠</span>{error}</p>}
    {!error && hint && <p className="text-xs text-slate-600">{hint}</p>}
  </div>
);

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
    {rightSlot && <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightSlot}</div>}
  </div>
);

/* ─── password-strength meter ─── */
const StrengthMeter = ({ password }) => {
  const checks = [
    { label: 'At least 6 characters', pass: password.length >= 6 },
    { label: 'Uppercase letter',       pass: /[A-Z]/.test(password) },
    { label: 'Number or symbol',       pass: /[\d!@#$%^&*]/.test(password) },
  ];
  const score = checks.filter(c => c.pass).length;
  const colors  = ['bg-rose-500', 'bg-amber-500', 'bg-emerald-500'];
  const labels  = ['Weak', 'Fair', 'Strong'];

  if (!password) return null;

  return (
    <div className="mt-2 space-y-2">
      {/* bar */}
      <div className="flex gap-1">
        {[0, 1, 2].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300
            ${i < score ? colors[score - 1] : 'bg-slate-700'}`}/>
        ))}
      </div>
      {/* checks */}
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {checks.map((c, i) => (
          <span key={i} className={`flex items-center gap-1.5 text-[11px] transition-colors
            ${c.pass ? 'text-emerald-400' : 'text-slate-600'}`}>
            {c.pass
              ? <span className="w-3.5 h-3.5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center"><CheckIcon/></span>
              : <span className="w-3.5 h-3.5 rounded-full border border-slate-700"/>}
            {c.label}
          </span>
        ))}
      </div>
      {score > 0 && (
        <p className={`text-[11px] font-medium ${['text-rose-400','text-amber-400','text-emerald-400'][score-1]}`}>
          {labels[score - 1]} password
        </p>
      )}
    </div>
  );
};

/* ─── role pill selector ─── */
const ROLES = [
  { value: 'Software Engineer',  emoji: '💻' },
  { value: 'Product Manager',    emoji: '🗂' },
  { value: 'Data Scientist',     emoji: '📊' },
  { value: 'UX Designer',        emoji: '🎨' },
  { value: 'Marketing Manager',  emoji: '📣' },
  { value: 'Business Analyst',   emoji: '📋' },
  { value: 'DevOps Engineer',    emoji: '⚙️' },
  { value: 'Sales Executive',    emoji: '🤝' },
  { value: 'Other',              emoji: '✦' },
];

const RolePicker = ({ value, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {ROLES.map(r => (
      <button
        key={r.value}
        type="button"
        onClick={() => onChange(r.value === value ? '' : r.value)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
          border transition-all duration-150 active:scale-95
          ${value === r.value
            ? 'border-violet-500 bg-violet-500/15 text-violet-300'
            : 'border-slate-700/60 bg-slate-800/40 text-slate-400 hover:border-slate-600 hover:text-slate-300'}`}
      >
        <span>{r.emoji}</span>{r.value}
      </button>
    ))}
  </div>
);

/* ─── step indicators ─── */
const StepDot = ({ active, done }) => (
  <div className={`w-2 h-2 rounded-full transition-all duration-300
    ${done ? 'bg-violet-400' : active ? 'bg-violet-500 w-4' : 'bg-slate-700'}`}/>
);

/* ═══════════════════════════════════════════════════ SIGNUP PAGE ═══ */
export default function SignupPage() {
  const { register } = useAuth();
  const navigate     = useNavigate();

  const [step, setStep]       = useState(1); // 1 = account details, 2 = role & finish
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const [form, setForm] = useState({
    name: '', email: '', password: '', jobRole: '',
  });
  const [errors, setErrors] = useState({});

  const set = (field) => (e) => {
    const val = typeof e === 'string' ? e : e.target.value;
    setForm(prev => ({ ...prev, [field]: val }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
    if (apiError)      setApiError('');
  };

  /* ── step-1 validation ── */
  const validateStep1 = () => {
    const e = {};
    if (!form.name.trim())                           e.name     = 'Name is required';
    else if (form.name.trim().length < 2)            e.name     = 'Name must be at least 2 characters';
    if (!form.email.trim())                          e.email    = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password)                              e.password = 'Password is required';
    else if (form.password.length < 6)              e.password = 'Password must be at least 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const nextStep = () => { if (validateStep1()) setStep(2); };

  /* ── final submit ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form.name.trim(), form.email.trim().toLowerCase(), form.password, form.jobRole);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setApiError(err.response?.data?.message || 'Something went wrong. Please try again.');
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">

      {/* ── Left panel ── */}
      <div className="hidden lg:flex flex-col justify-between w-[48%] bg-gradient-to-br from-slate-900 via-indigo-950/30 to-slate-900 p-12 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-40 -right-20 w-[480px] h-[480px] rounded-full bg-indigo-600/10 blur-[120px]"/>
          <div className="absolute bottom-20 -left-20 w-[360px] h-[360px] rounded-full bg-violet-600/10 blur-[100px]"/>
        </div>

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
              <path d="M8 12l3 3 5-5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="text-white font-bold text-lg tracking-tight">InterviewCoach</span>
        </div>

        {/* Feature list */}
        <div className="relative space-y-6">
          <h2 className="text-3xl font-bold text-white leading-tight">
            Your AI coach,<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">
              available 24/7
            </span>
          </h2>
          <div className="space-y-4">
            {[
              { icon: '🎤', title: 'Voice pitch analysis',   desc: 'Real-time feedback on clarity, pace, and confidence' },
              { icon: '🤖', title: 'AI mock interviews',     desc: 'Role-specific questions tailored to your experience' },
              { icon: '📊', title: 'Performance reports',    desc: 'Pie charts, scores, and actionable suggestions' },
              { icon: '📝', title: 'Resume tools',           desc: 'Build from scratch or get AI feedback on yours' },
            ].map((f, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center justify-center text-lg flex-shrink-0">
                  {f.icon}
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">{f.title}</p>
                  <p className="text-slate-500 text-xs mt-0.5">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="relative grid grid-cols-3 gap-4">
          {[
            { value: '10k+', label: 'Interviews' },
            { value: '94%',  label: 'More confident' },
            { value: '3×',   label: 'Success rate' },
          ].map((s, i) => (
            <div key={i} className="bg-slate-800/50 border border-slate-700/40 rounded-xl p-4 text-center">
              <p className="text-xl font-bold text-white">{s.value}</p>
              <p className="text-slate-500 text-xs mt-0.5">{s.label}</p>
            </div>
          ))}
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

          {/* Header + step indicator */}
          <div className="mb-6">
            <div className="flex items-center gap-1.5 mb-4">
              <StepDot active={step === 1} done={step > 1}/>
              <StepDot active={step === 2} done={false}/>
            </div>
            <h2 className="text-2xl font-bold text-white mb-1">
              {step === 1 ? 'Create your account' : 'Personalise your experience'}
            </h2>
            <p className="text-slate-400 text-sm">
              {step === 1
                ? 'Free forever. No credit card needed.'
                : 'Pick your target role so the AI tailors questions for you.'}
            </p>
          </div>

          {/* API error */}
          {apiError && (
            <div className="mb-5 flex items-start gap-3 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm">
              <span className="mt-0.5 text-rose-400">✕</span>
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* ── STEP 1 ── */}
            {step === 1 && (
              <div className="space-y-4">
                <Field label="Full name" error={errors.name}>
                  <Input
                    placeholder="Alex Johnson"
                    value={form.name}
                    onChange={set('name')}
                    hasError={!!errors.name}
                  />
                </Field>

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
                    placeholder="Create a password"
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
                  <StrengthMeter password={form.password}/>
                </Field>

                <button
                  type="button"
                  onClick={nextStep}
                  className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl
                    bg-gradient-to-r from-violet-600 to-indigo-600
                    hover:from-violet-500 hover:to-indigo-500
                    text-white font-semibold text-sm
                    shadow-lg shadow-violet-500/25
                    transition-all duration-200 active:scale-[0.98] mt-2"
                >
                  Continue →
                </button>
              </div>
            )}

            {/* ── STEP 2 ── */}
            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">
                    Target role{' '}
                    <span className="normal-case font-normal text-slate-600 ml-1">
                      (optional — you can change this later)
                    </span>
                  </p>
                  <RolePicker value={form.jobRole} onChange={set('jobRole')}/>
                </div>

                {/* Summary card */}
                <div className="rounded-xl border border-slate-700/50 bg-slate-800/30 p-4 space-y-2.5">
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Account summary</p>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-sm font-bold text-white">
                      {form.name.trim().charAt(0).toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{form.name || '—'}</p>
                      <p className="text-xs text-slate-500">{form.email || '—'}</p>
                    </div>
                  </div>
                  {form.jobRole && (
                    <p className="text-xs text-slate-400">
                      Target role: <span className="text-violet-300 font-medium">{form.jobRole}</span>
                    </p>
                  )}
                </div>

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 py-3 px-4 rounded-xl border border-slate-700/60
                      text-slate-400 hover:text-white hover:border-slate-600
                      text-sm font-medium transition-all duration-200 active:scale-[0.98]"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-[2] flex items-center justify-center gap-2 py-3 px-6 rounded-xl
                      bg-gradient-to-r from-violet-600 to-indigo-600
                      hover:from-violet-500 hover:to-indigo-500
                      disabled:opacity-60 disabled:cursor-not-allowed
                      text-white font-semibold text-sm
                      shadow-lg shadow-violet-500/25
                      transition-all duration-200 active:scale-[0.98]"
                  >
                    {loading ? <><SpinnerIcon/> Creating account…</> : 'Create account →'}
                  </button>
                </div>
              </div>
            )}
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-slate-800"/>
            <span className="text-slate-600 text-xs">already have an account?</span>
            <div className="flex-1 h-px bg-slate-800"/>
          </div>

          <Link to="/login"
            className="block w-full text-center py-3 rounded-xl border border-slate-700/60
              text-slate-400 hover:text-white hover:border-slate-600
              text-sm font-medium transition-all duration-200">
            Sign in instead
          </Link>

          {/* Terms */}
          <p className="text-center text-slate-600 text-xs mt-5 leading-relaxed">
            By creating an account you agree to our{' '}
            <a href="#" className="underline underline-offset-2 hover:text-slate-400 transition-colors">Terms</a>{' '}
            and{' '}
            <a href="#" className="underline underline-offset-2 hover:text-slate-400 transition-colors">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
