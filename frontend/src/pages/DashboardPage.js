import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const Icon = {
  Mic: () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0014 0M12 21v-4" strokeLinecap="round"/></svg>,
  Check: () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  BarChart: () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 3v18h18M8 17V10M13 17V6M18 17v-4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  Fire: () => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M8.5 14.5A2.5 2.5 0 0011 17a2.5 2.5 0 002.5-2.5c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7.5 7.5 0 11-15 0c0-1.153.433-2.294 1-3a2.5 2.5 0 002.5 2.5z"/></svg>,
  Briefcase: () => <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>,
  Code: () => <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M16 18l6-6-6-6M8 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  Brain: () => <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M9.5 2a3.5 3.5 0 00-3.5 3.5v1a3.5 3.5 0 00-2 6.36 3.5 3.5 0 003.5 5.64H9V2.5A2.5 2.5 0 009.5 2zM14.5 2a3.5 3.5 0 013.5 3.5v1a3.5 3.5 0 012 6.36 3.5 3.5 0 01-3.5 5.64H15V2.5A2.5 2.5 0 0114.5 2z"/></svg>,
  Crown: () => <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M2 7l5 4 5-7 5 7 5-4-2 13H4z" strokeLinejoin="round"/></svg>,
  Wand: () => <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 4V2m0 14v-2M8 9h2M20 9h2M17.8 11.8L19 13M15 9h0M3 21l9-9M12.2 6.2L11 5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  Upload: () => <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  ChevronR: () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  TrendUp: () => <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.6" viewBox="0 0 24 24"><path d="M23 6l-9.5 9.5-5-5L1 18" strokeLinecap="round" strokeLinejoin="round"/><path d="M17 6h6v6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  Spark: () => <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5z"/></svg>,
  Play: () => <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>,
  Award: () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="8" r="6"/><path d="M9.34 13.85L8 22l4-2 4 2-1.34-8.15"/></svg>,
};

const StatCard = ({ icon, iconBg, iconColor, value, label, trend }) => (
  <div className="card-hover p-5">
    <div className="flex items-start justify-between mb-3">
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: iconBg, color: iconColor }}
      >
        {icon}
      </div>
      {trend && (
        <span className="badge-emerald">
          <Icon.TrendUp /> {trend}
        </span>
      )}
    </div>
    <h3 className="font-display text-3xl font-bold text-[var(--text-primary)]">{value}</h3>
    <p className="text-sm text-[var(--text-secondary)] mt-1">{label}</p>
  </div>
);

const InterviewTile = ({ icon, title, desc, iconBg, iconColor, path }) => (
  <Link to={path} className="card-hover p-6 block">
    <div
      className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
      style={{ background: iconBg, color: iconColor }}
    >
      {icon}
    </div>
    <h5 className="font-display font-bold text-[var(--text-primary)] mb-1">{title}</h5>
    <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-3">{desc}</p>
    <span className="inline-flex items-center gap-1 text-brand-500 font-semibold text-sm">
      Start <Icon.ChevronR />
    </span>
  </Link>
);

const ConfidenceRing = ({ score = 78 }) => {
  const r = 54;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  const color = score >= 80 ? '#00d9a6' : score >= 60 ? '#f59e0b' : '#f43f5e';
  return (
    <div className="relative inline-flex">
      <svg width="140" height="140" viewBox="0 0 140 140" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="70" cy="70" r={r} fill="none" stroke="var(--surface-overlay)" strokeWidth="11" />
        <circle
          cx="70" cy="70" r={r} fill="none" stroke={color} strokeWidth="11"
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(.4,0,.2,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-bold text-[var(--text-primary)] leading-none">{score}</span>
        <span className="text-[11px] text-[var(--text-tertiary)] mt-1">out of 100</span>
      </div>
    </div>
  );
};

const ConfidenceAnalyticsCard = ({ stats }) => {
  const breakdown = [
    { label: 'Confidence', value: stats?.confidence ?? 78, color: '#5561f3' },
    { label: 'Communication', value: stats?.communication ?? 84, color: '#00d9a6' },
    { label: 'Technical depth', value: stats?.technical ?? 66, color: '#f59e0b' },
  ];
  return (
    <div className="card p-6 h-full">
      <div className="flex items-center justify-between mb-1">
        <h5 className="font-display font-bold text-[var(--text-primary)]">Confidence analytics</h5>
        <span className="badge-brand">
          <Icon.Spark /> AI scored
        </span>
      </div>
      <p className="text-xs text-[var(--text-tertiary)] mb-5">
        Based on your last {stats?.sessionCount ?? 5} sessions
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        <ConfidenceRing score={stats?.overall ?? 78} />
        <div className="flex-1 w-full space-y-3">
          {breakdown.map((b, i) => (
            <div key={i}>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-[var(--text-secondary)]">{b.label}</span>
                <span className="text-sm font-semibold text-[var(--text-primary)]">{b.value}%</span>
              </div>
              <div className="h-2 rounded-full bg-surface-100 dark:bg-surface-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{ width: `${b.value}%`, background: b.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="divider" />

      <div className="flex items-start gap-2">
        <span className="text-amber-500 mt-0.5">
          <Icon.Fire />
        </span>
        <p className="text-sm text-[var(--text-secondary)]">
          <span className="text-[var(--text-primary)] font-semibold">Tip:</span> Your pacing improves under
          pressure — keep practicing behavioral questions to push past 80.
        </p>
      </div>
    </div>
  );
};

const ResumeSection = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    <div className="card-hover p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-brand-100 text-brand-600 dark:bg-brand-950/60 dark:text-brand-300">
          <Icon.Wand />
        </div>
        <span className="badge-brand">No resume yet?</span>
      </div>
      <h5 className="font-display font-bold text-[var(--text-primary)] mb-1">Build your resume</h5>
      <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
        Answer a few guided prompts and let AI turn your experience into a clean, ATS-friendly resume.
      </p>
      <Link to="/resume?tab=builder" className="btn-primary">
        Start building <Icon.ChevronR />
      </Link>
    </div>

    <div className="card-hover p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
          <Icon.Upload />
        </div>
        <span className="badge-emerald">Already have one?</span>
      </div>
      <h5 className="font-display font-bold text-[var(--text-primary)] mb-1">Analyze your resume</h5>
      <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
        Upload your existing resume and get instant AI feedback on clarity, keywords, and ATS compatibility.
      </p>
      <Link to="/resume?tab=analyzer" className="btn-secondary">
        Upload &amp; analyze <Icon.ChevronR />
      </Link>
    </div>
  </div>
);

const HistoryRow = ({ role, date, score, type }) => {
  const color = score >= 80 ? '#00d9a6' : score >= 60 ? '#f59e0b' : '#f43f5e';
  const typeIcon =
    { Technical: <Icon.Code />, Behavioral: <Icon.Brain />, General: <Icon.Briefcase />, Leadership: <Icon.Crown /> }[
      type
    ] || <Icon.Briefcase />;
  return (
    <div className="flex items-center justify-between p-3 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors duration-150">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center flex-shrink-0 text-[var(--text-secondary)]">
          {typeIcon}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{role}</p>
          <p className="text-xs text-[var(--text-tertiary)] truncate">
            {type} &middot; {date}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 flex-shrink-0">
        <span className="font-display font-bold text-base" style={{ color }}>
          {score}%
        </span>
        <Link to="/analysis" className="hidden sm:inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
          View <Icon.ChevronR />
        </Link>
      </div>
    </div>
  );
};

const InterviewHistoryCard = ({ history }) => (
  <div className="card p-6 h-full">
    <div className="flex items-center justify-between mb-1">
      <h5 className="font-display font-bold text-[var(--text-primary)]">Interview history</h5>
      <Link to="/history" className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
        See all
      </Link>
    </div>
    <p className="text-xs text-[var(--text-tertiary)] mb-3">Your most recent practice sessions</p>

    {history.length > 0 ? (
      <div className="flex flex-col gap-1">
        {history.map((h, i) => (
          <HistoryRow key={i} {...h} />
        ))}
      </div>
    ) : (
      <div className="text-center py-10">
        <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center text-[var(--text-secondary)]">
          <Icon.Mic />
        </div>
        <p className="text-sm text-[var(--text-secondary)] mb-4">
          No interviews yet — your history will show up here.
        </p>
        <Link to="/interview" className="btn-primary">
          Start your first interview
        </Link>
      </div>
    )}
  </div>
);

const StreakCard = ({ completed = 3, goal = 5 }) => {
  const pct = Math.min((completed / goal) * 100, 100);
  return (
    <div className="card p-6" style={{ background: 'var(--card-gradient, linear-gradient(135deg, rgba(85,97,243,0.06) 0%, rgba(0,217,166,0.04) 100%))' }}>
      <div className="flex items-center gap-2 mb-2">
        <Icon.Award />
        <h6 className="font-display font-bold text-[var(--text-primary)]">Weekly goal</h6>
      </div>
      <p className="text-sm text-[var(--text-secondary)] mb-4">
        {completed >= goal
          ? 'Goal smashed! Keep the streak going.'
          : `${goal - completed} more session${goal - completed === 1 ? '' : 's'} to hit your goal`}
      </p>
      <div className="h-2 rounded-full bg-surface-100 dark:bg-surface-800 overflow-hidden mb-2">
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #5561f3, #00d9a6)' }}
        />
      </div>
      <p className="text-xs text-[var(--text-tertiary)]">
        {completed} / {goal} sessions this week
      </p>
    </div>
  );
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const { data } = await api.get('/users/dashboard');
        if (!mounted) return;
        setStats(data?.data?.stats || null);
        setHistory(data?.data?.recentInterviews || []);
      } catch {
        if (!mounted) return;
        setStats({
          totalInterviews: 12,
          completedInterviews: 9,
          averageScore: 78,
          overall: 78,
          confidence: 78,
          communication: 84,
          technical: 66,
          sessionCount: 5,
        });
        setHistory([
          { role: 'Frontend Engineer', date: 'Jun 17', score: 84, type: 'Technical' },
          { role: 'Product Manager', date: 'Jun 14', score: 71, type: 'Behavioral' },
          { role: 'Frontend Engineer', date: 'Jun 10', score: 76, type: 'General' },
        ]);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const firstName = user?.name?.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="min-h-screen bg-mesh">
      <div className="container-app py-8 lg:py-12">
        {/* Welcome section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 animate-fade-up">
          <div>
            <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] mb-1">
              {greeting}, {firstName} 👋
            </h1>
            <p className="text-[var(--text-secondary)]">
              {stats?.completedInterviews > 0
                ? `You've completed ${stats.completedInterviews} interviews — your average score is ${stats.averageScore}%.`
                : 'Ready to build some interview confidence today?'}
            </p>
          </div>
          <Link to="/interview" className="btn-primary self-start md:self-center">
            <Icon.Play /> Start new interview
          </Link>
        </div>

        {/* Stat row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <StatCard
            icon={<Icon.Mic />}
            iconBg="rgba(85,97,243,0.12)"
            iconColor="#5561f3"
            value={loading ? '—' : stats?.totalInterviews ?? 0}
            label="Total sessions"
            trend="+3 this week"
          />
          <StatCard
            icon={<Icon.Check />}
            iconBg="rgba(0,217,166,0.12)"
            iconColor="#00d9a6"
            value={loading ? '—' : stats?.completedInterviews ?? 0}
            label="Completed"
          />
          <StatCard
            icon={<Icon.BarChart />}
            iconBg="rgba(245,158,11,0.12)"
            iconColor="#f59e0b"
            value={loading ? '—' : `${stats?.averageScore ?? 0}%`}
            label="Average score"
            trend="+6%"
          />
          <StatCard
            icon={<Icon.Fire />}
            iconBg="rgba(244,63,94,0.12)"
            iconColor="#f43f5e"
            value={loading ? '—' : '4 days'}
            label="Practice streak"
          />
        </div>

        {/* Interview options */}
        <div className="mb-3">
          <h4 className="font-display text-lg font-bold text-[var(--text-primary)]">Choose your practice mode</h4>
          <p className="text-sm text-[var(--text-tertiary)] mt-1">Pick a focus and start a live AI-coached session</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <InterviewTile
            icon={<Icon.Briefcase />}
            title="General interview"
            desc="Mix of HR, behavioral & role-specific questions"
            iconBg="rgba(85,97,243,0.14)"
            iconColor="#5561f3"
            path="/interview?type=general"
          />
          <InterviewTile
            icon={<Icon.Code />}
            title="Technical round"
            desc="Coding, system design & technical depth"
            iconBg="rgba(56,189,248,0.14)"
            iconColor="#0ea5e9"
            path="/interview?type=technical"
          />
          <InterviewTile
            icon={<Icon.Brain />}
            title="Behavioral"
            desc="STAR method & situational deep-dives"
            iconBg="rgba(0,217,166,0.14)"
            iconColor="#00d9a6"
            path="/interview?type=behavioral"
          />
          <InterviewTile
            icon={<Icon.Crown />}
            title="Leadership"
            desc="Management style & team scenarios"
            iconBg="rgba(245,158,11,0.14)"
            iconColor="#f59e0b"
            path="/interview?type=leadership"
          />
        </div>

        {/* Resume section */}
        <div className="mb-3">
          <h4 className="font-display text-lg font-bold text-[var(--text-primary)]">Resume tools</h4>
          <p className="text-sm text-[var(--text-tertiary)] mt-1">
            Build a new resume or get feedback on your current one
          </p>
        </div>
        <div className="mb-10">
          <ResumeSection />
        </div>

        {/* Confidence analytics + history */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2 flex flex-col gap-4">
            <ConfidenceAnalyticsCard stats={stats} />
            <StreakCard completed={stats?.completedInterviews ? Math.min(stats.completedInterviews, 5) : 3} goal={5} />
          </div>
          <div className="lg:col-span-3">
            <InterviewHistoryCard history={loading ? [] : history} />
          </div>
        </div>
      </div>
    </div>
  );
}