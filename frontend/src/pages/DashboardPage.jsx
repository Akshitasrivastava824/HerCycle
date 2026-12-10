import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  Droplets,
  HeartPulse,
  Plus,
  Sparkles,
  Clock,
  Activity,
  Info,
  AlertCircle,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { analyticsApi, dashboardApi } from '../services/api';
import { formatDate, extractErrorMessage } from '../utils/constants';
import {
  CalendarBloomIllustration,
  CycleLotusIllustration,
  WellnessJournalIllustration,
} from '../components/Illustrations';
import {
  DashboardSkeleton,
  PageWrapper,
  StaggerGrid,
  StaggerItem,
} from '../components/MotionPrimitives';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [monthlyAnalytics, setMonthlyAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const now = new Date();
    Promise.all([
      dashboardApi.get(),
      analyticsApi.monthly(now.getFullYear(), now.getMonth() + 1).catch(() => null),
    ])
      .then(([dashRes, monthRes]) => {
        setData(dashRes.data);
        if (monthRes?.data) {
          setMonthlyAnalytics(monthRes.data);
        }
      })
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load dashboard.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="hercycle-card p-6 text-rose-700 flex items-center gap-3">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  const avgCycle = data?.averageCycleLength || 28;
  const cycleDay = data?.currentCycleDay || 0;
  const cycleProgressPct = cycleDay > 0 ? Math.min(100, Math.round((cycleDay / avgCycle) * 100)) : 0;

  const painChartData = monthlyAnalytics?.painIntensityBreakdown
    ? Object.entries(monthlyAnalytics.painIntensityBreakdown).map(([name, count]) => ({
        name: name.replace(' Pain', ''),
        count,
      }))
    : [];

  return (
    <PageWrapper>
      {/* Hero Banner */}
      <div className="relative overflow-hidden hercycle-gradient rounded-3xl p-6 sm:p-8 lg:p-10 text-white shadow-glow">
        {/* Decorative abstract shapes */}
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-blush-300/20 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{data?.currentCyclePhase || 'Cycle Overview'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              Welcome back, {data?.userName}
            </h1>
            <p className="text-white/85 text-sm sm:text-base leading-relaxed">
              Your private menstrual wellness space. Track cycle patterns, daily symptoms, and long-term health insights with confidence.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => navigate('/periods?new=true')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-lavender-900 font-bold text-sm shadow-md hover:bg-lavender-50 active:scale-[0.98] transition"
              >
                <Plus className="w-4 h-4" />
                <span>Quick Add Period</span>
              </button>
              <button
                onClick={() => navigate('/symptoms?new=true')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur-sm font-semibold text-sm active:scale-[0.98] transition"
              >
                <HeartPulse className="w-4 h-4" />
                <span>Quick Add Symptoms</span>
              </button>
            </div>
          </div>

          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden md:flex items-center justify-center shrink-0"
          >
            <CycleLotusIllustration className="w-40 h-40 lg:w-44 lg:h-44" />
          </motion.div>
        </div>
      </div>

      {/* 4 Staggered Statistics Cards */}
      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StaggerItem>
          <div className="hercycle-card-hover p-5 sm:p-6 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Current Cycle Day</span>
              <div className="p-2.5 rounded-xl bg-lavender-100 text-lavender-700">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-extrabold text-lavender-900">
                {data?.currentCycleDay ? `Day ${data.currentCycleDay}` : 'Not started'}
              </p>
              <p className="text-xs font-medium text-slate-500 mt-1.5">{data?.currentCyclePhase}</p>
            </div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="hercycle-card-hover p-5 sm:p-6 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Last Period Date</span>
              <div className="p-2.5 rounded-xl bg-blush-100 text-blush-600">
                <Droplets className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-extrabold text-slate-900">{formatDate(data?.lastPeriodDate)}</p>
              <p className="text-xs font-medium text-slate-500 mt-1.5">
                Avg bleeding duration: <span className="font-semibold text-slate-700">{data?.averageBleedingDuration || 0} days</span>
              </p>
            </div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="hercycle-card-hover p-5 sm:p-6 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Next Predicted Period</span>
              <div className="p-2.5 rounded-xl bg-purple-100 text-purple-700">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-extrabold text-blush-600">
                {formatDate(data?.nextPredictedPeriodDate)}
              </p>
              <p className="text-xs font-medium text-slate-500 mt-1.5">Estimated from cycle history</p>
            </div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="hercycle-card-hover p-5 sm:p-6 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Average Cycle Length</span>
              <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700">
                <Activity className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-extrabold text-slate-900">{avgCycle} days</p>
              <p className="text-xs font-medium text-slate-500 mt-1.5">Calculated from recorded cycles</p>
            </div>
          </div>
        </StaggerItem>
      </StaggerGrid>

      {/* Main Content Grid: Full Width Utilization */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left 8 Columns: Cycle Progress + Monthly Period History */}
        <div className="xl:col-span-8 space-y-6">
          {/* Cycle Overview & Progress */}
          <div className="hercycle-card p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-lavender-600" />
                  <span>Cycle Overview & Tracking Progress</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Visualizing your current position within your {avgCycle}-day average cycle
                </p>
              </div>
              <button
                onClick={() => navigate('/calendar')}
                className="text-xs font-semibold text-lavender-700 hover:text-lavender-900 inline-flex items-center gap-1"
              >
                <span>Open Calendar</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Day 1</span>
                <span className="text-lavender-800">
                  {cycleDay > 0 ? `Day ${cycleDay} of ~${avgCycle}` : 'Log a period to begin tracking progress'}
                </span>
                <span>Day {Math.round(avgCycle)}</span>
              </div>
              <div className="h-3.5 w-full rounded-full bg-lavender-100 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${cycleProgressPct}%` }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                  className="h-full rounded-full hercycle-gradient"
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-blush-50/80 border border-blush-100">
                  <p className="text-[11px] font-semibold text-blush-600 uppercase">Menstrual</p>
                  <p className="text-xs text-slate-600 mt-0.5">Days 1 – {Math.round(data?.averageBleedingDuration || 5)}</p>
                </div>
                <div className="p-3 rounded-xl bg-lavender-50 border border-lavender-100">
                  <p className="text-[11px] font-semibold text-lavender-700 uppercase">Follicular</p>
                  <p className="text-xs text-slate-600 mt-0.5">Post-bleeding</p>
                </div>
                <div className="p-3 rounded-xl bg-purple-50 border border-purple-100">
                  <p className="text-[11px] font-semibold text-purple-700 uppercase">Ovulation Window</p>
                  <p className="text-xs text-slate-600 mt-0.5">Mid-cycle</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[11px] font-semibold text-slate-600 uppercase">Luteal</p>
                  <p className="text-xs text-slate-600 mt-0.5">Pre-menstrual</p>
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Period History */}
          <div className="hercycle-card p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Monthly Period History</h2>
                <p className="text-xs text-slate-500">Your most recent recorded cycles</p>
              </div>
              <button
                onClick={() => navigate('/periods')}
                className="text-xs font-semibold text-lavender-700 hover:underline inline-flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {!data?.monthlyHistory?.length ? (
              <div className="py-8 flex flex-col items-center text-center">
                <CalendarBloomIllustration className="w-28 h-28 mb-3" />
                <h3 className="text-base font-bold text-slate-800">No period records yet</h3>
                <p className="text-sm text-slate-500 max-w-sm mt-1 mb-4">
                  Log your first period to unlock cycle predictions, progress tracking, and personalized analytics.
                </p>
                <button onClick={() => navigate('/periods?new=true')} className="hercycle-btn-primary">
                  <Plus className="w-4 h-4" />
                  <span>Log Your First Period</span>
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-lavender-100 text-slate-500 text-xs uppercase tracking-wider">
                      <th className="py-3 pr-4">Start Date</th>
                      <th className="py-3 pr-4">End Date</th>
                      <th className="py-3 pr-4">Bleeding</th>
                      <th className="py-3 pr-4">Cycle Length</th>
                      <th className="py-3">Flow</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-lavender-50">
                    {data.monthlyHistory.map((p) => (
                      <tr key={p.id} className="hover:bg-lavender-50/50 transition">
                        <td className="py-3.5 pr-4 font-semibold text-slate-800">{formatDate(p.startDate)}</td>
                        <td className="py-3.5 pr-4 text-slate-600">{formatDate(p.endDate)}</td>
                        <td className="py-3.5 pr-4 text-slate-600">
                          {p.bleedingDurationDays ? `${p.bleedingDurationDays} days` : '—'}
                        </td>
                        <td className="py-3.5 pr-4 text-slate-600">
                          {p.cycleLengthDays ? `${p.cycleLengthDays} days` : '—'}
                        </td>
                        <td className="py-3.5">
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blush-100 text-blush-600">
                            {p.flowIntensity}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right 4 Columns: Symptom Overview + Upcoming + Recent Activity */}
        <div className="xl:col-span-4 space-y-6">
          {/* Monthly Symptom Overview */}
          <div className="hercycle-card p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-slate-900">Monthly Symptom Overview</h2>
              <button
                onClick={() => navigate('/symptoms')}
                className="text-xs font-semibold text-lavender-700 hover:underline"
              >
                Log
              </button>
            </div>
            {painChartData.every((d) => d.count === 0) ? (
              <div className="py-4 flex flex-col items-center text-center">
                <WellnessJournalIllustration className="w-24 h-24 mb-2" />
                <p className="text-sm font-semibold text-slate-700">No symptoms logged this month</p>
                <p className="text-xs text-slate-500 mt-1 mb-3">Track pain and symptoms to spot monthly patterns.</p>
                <button
                  onClick={() => navigate('/symptoms?new=true')}
                  className="hercycle-btn-secondary text-xs py-2"
                >
                  <HeartPulse className="w-3.5 h-3.5" />
                  <span>Log Today's Symptoms</span>
                </button>
              </div>
            ) : (
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={painChartData}>
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={24} />
                    <Tooltip />
                    <Bar dataKey="count" name="Entries" fill="#9155FD" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Upcoming Predicted Periods */}
          <div className="hercycle-card p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-3">Upcoming Predicted Periods</h2>
            {!data?.upcomingPredictedPeriods?.length ? (
              <p className="text-sm text-slate-500">
                Record at least one period to generate upcoming estimated cycle windows.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {data.upcomingPredictedPeriods.slice(0, 3).map((w, idx) => (
                  <li
                    key={idx}
                    className="p-3.5 rounded-xl hercycle-soft-gradient border border-lavender-100 flex items-center justify-between text-sm"
                  >
                    <span className="font-bold text-lavender-900">{formatDate(w.predictedStartDate)}</span>
                    <span className="text-xs font-medium text-slate-600">to {formatDate(w.predictedEndDate)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Recent Activity */}
          <div className="hercycle-card p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-3">Recent Activity</h2>
            {!data?.recentActivity?.length ? (
              <p className="text-sm text-slate-500">Your logged periods and symptom check-ins will appear here.</p>
            ) : (
              <ul className="space-y-3">
                {data.recentActivity.slice(0, 5).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm">
                    <span
                      className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                        item.type === 'PERIOD' ? 'bg-blush-500' : 'bg-lavender-500'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800">{item.title}</p>
                      <p className="text-xs text-slate-500">
                        {formatDate(item.date)} · {item.subtitle}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="p-4 rounded-2xl bg-white/80 border border-lavender-200/80 text-xs text-slate-600 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-lavender-700 shrink-0 mt-0.5" />
        <span>{data?.disclaimer}</span>
      </div>
    </PageWrapper>
  );
}
