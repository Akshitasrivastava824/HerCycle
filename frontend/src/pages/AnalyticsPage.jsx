import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { BarChart3, AlertCircle, Calendar, Activity, Droplets, HeartPulse } from 'lucide-react';
import { analyticsApi } from '../services/api';
import { MONTHS, formatDate, extractErrorMessage } from '../utils/constants';
import { DashboardSkeleton, PageWrapper } from '../components/MotionPrimitives';

const PIE_COLORS = ['#10b981', '#f59e0b', '#f97316', '#e84d85', '#991b1b'];

export default function AnalyticsPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [monthly, setMonthly] = useState(null);
  const [yearly, setYearly] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([analyticsApi.monthly(year, month), analyticsApi.yearly(year)])
      .then(([mRes, yRes]) => {
        setMonthly(mRes.data);
        setYearly(yRes.data);
      })
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load analytics.')))
      .finally(() => setLoading(false));
  }, [year, month]);

  const yearOptions = Array.from({ length: 10 }, (_, i) => now.getFullYear() - i);

  const painDonutData = monthly?.painIntensityBreakdown
    ? Object.entries(monthly.painIntensityBreakdown)
        .filter(([, count]) => count > 0)
        .map(([name, value]) => ({ name, value }))
    : [];

  return (
    <PageWrapper>
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-lavender-900">Cycle & Symptom Analytics</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Comprehensive monthly and yearly insights calculated from your real records
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="px-4 py-2.5 rounded-xl bg-white border border-lavender-200 text-sm font-semibold text-lavender-900"
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="px-4 py-2.5 rounded-xl bg-white border border-lavender-200 text-sm font-semibold text-lavender-900"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <DashboardSkeleton />
      ) : (
        <>
          {/* Yearly KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <div className="hercycle-card-hover p-5 flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-lavender-100 text-lavender-700">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Periods in {year}</p>
                <p className="text-2xl font-extrabold text-lavender-900 mt-0.5">{yearly?.totalPeriodsRecorded ?? 0}</p>
              </div>
            </div>
            <div className="hercycle-card-hover p-5 flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-purple-100 text-purple-700">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Avg Cycle Length</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
                  {yearly?.averageCycleLengthDays ?? 0} days
                </p>
              </div>
            </div>
            <div className="hercycle-card-hover p-5 flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-blush-100 text-blush-600">
                <Droplets className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Avg Bleeding</p>
                <p className="text-2xl font-extrabold text-blush-600 mt-0.5">
                  {yearly?.averageBleedingDurationDays ?? 0} days
                </p>
              </div>
            </div>
            <div className="hercycle-card-hover p-5 flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-amber-100 text-amber-700">
                <HeartPulse className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Days With Pain</p>
                <p className="text-2xl font-extrabold text-amber-700 mt-0.5">{yearly?.totalDaysWithPain ?? 0} days</p>
              </div>
            </div>
          </div>

          {/* Monthly Snapshot */}
          <div className="hercycle-card p-6 sm:p-7">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
              <h2 className="text-lg font-bold text-slate-900">Monthly Snapshot: {monthly?.monthLabel}</h2>
              {monthly?.comparisonWithPreviousMonth && (
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-lavender-50 text-lavender-800">
                  vs {monthly.comparisonWithPreviousMonth.previousMonthLabel}: Pain days{' '}
                  {monthly.comparisonWithPreviousMonth.painDaysDelta >= 0 ? '+' : ''}
                  {monthly.comparisonWithPreviousMonth.painDaysDelta}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 text-sm">
              <div className="p-4 rounded-2xl hercycle-soft-gradient border border-lavender-100">
                <p className="text-xs font-semibold text-slate-500">Period Start</p>
                <p className="font-bold text-slate-900 mt-1">{formatDate(monthly?.periodStartDate)}</p>
              </div>
              <div className="p-4 rounded-2xl hercycle-soft-gradient border border-lavender-100">
                <p className="text-xs font-semibold text-slate-500">Period End</p>
                <p className="font-bold text-slate-900 mt-1">{formatDate(monthly?.periodEndDate)}</p>
              </div>
              <div className="p-4 rounded-2xl hercycle-soft-gradient border border-lavender-100">
                <p className="text-xs font-semibold text-slate-500">Cycle Length</p>
                <p className="font-bold text-slate-900 mt-1">
                  {monthly?.cycleLengthDays ? `${monthly.cycleLengthDays} days` : '—'}
                </p>
              </div>
              <div className="p-4 rounded-2xl hercycle-soft-gradient border border-lavender-100">
                <p className="text-xs font-semibold text-slate-500">Bleeding Duration</p>
                <p className="font-bold text-slate-900 mt-1">
                  {monthly?.bleedingDurationDays ? `${monthly.bleedingDurationDays} days` : '—'}
                </p>
              </div>
              <div className="p-4 rounded-2xl hercycle-soft-gradient border border-lavender-100">
                <p className="text-xs font-semibold text-slate-500">Highest Pain Level</p>
                <p className="font-bold text-slate-900 mt-1">{monthly?.dominantPainIntensity}</p>
              </div>
            </div>
          </div>

          {/* 4 Charts Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Bar Chart: Month-wise Pain & Symptoms */}
            <div className="hercycle-card p-6">
              <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-lavender-600" />
                <span>Month-wise Pain Days & Symptom Logs ({year})</span>
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={yearly?.monthlyComparison || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1e8ff" />
                    <XAxis dataKey="monthName" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="painDaysCount" name="Pain Days" fill="#e84d85" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="symptomEntriesCount" name="Symptom Logs" fill="#9155fd" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Area Chart: Bleeding & Cycle Trend */}
            <div className="hercycle-card p-6">
              <h3 className="text-base font-bold text-slate-900 mb-4">
                Cycle Length & Bleeding Area Trend ({year})
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={yearly?.monthlyComparison || []}>
                    <defs>
                      <linearGradient id="cycleGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7b3fe4" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#7b3fe4" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="bleedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#e84d85" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#e84d85" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1e8ff" />
                    <XAxis dataKey="monthName" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="averageCycleLength"
                      name="Cycle Length (days)"
                      stroke="#652ec7"
                      fill="url(#cycleGrad)"
                      strokeWidth={2.5}
                      connectNulls
                    />
                    <Area
                      type="monotone"
                      dataKey="averageBleedingDuration"
                      name="Bleeding (days)"
                      stroke="#e84d85"
                      fill="url(#bleedGrad)"
                      strokeWidth={2.5}
                      connectNulls
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Donut Chart: Monthly Pain Breakdown */}
            <div className="hercycle-card p-6">
              <h3 className="text-base font-bold text-slate-900 mb-4">
                Pain Intensity Breakdown ({monthly?.monthLabel})
              </h3>
              {painDonutData.length === 0 ? (
                <div className="h-72 flex items-center justify-center text-sm text-slate-500">
                  No pain entries recorded in {monthly?.monthLabel}.
                </div>
              ) : (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={painDonutData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={58}
                        outerRadius={92}
                        paddingAngle={4}
                      >
                        {painDonutData.map((_, idx) => (
                          <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Line Chart: Period Count per Month */}
            <div className="hercycle-card p-6">
              <h3 className="text-base font-bold text-slate-900 mb-4">Monthly Period Frequency ({year})</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={yearly?.monthlyComparison || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1e8ff" />
                    <XAxis dataKey="monthName" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="periodCount"
                      name="Periods Recorded"
                      stroke="#9155fd"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Most Frequent Symptoms */}
          <div className="hercycle-card p-6">
            <h3 className="text-base font-bold text-slate-900 mb-4">Most Frequently Reported Symptoms ({year})</h3>
            {!yearly?.mostFrequentSymptoms?.length ? (
              <p className="text-sm text-slate-500">No symptoms recorded in {year}.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {yearly.mostFrequentSymptoms.map((s) => (
                  <div
                    key={s.symptom}
                    className="p-4 rounded-2xl hercycle-soft-gradient border border-lavender-100 flex items-center justify-between"
                  >
                    <span className="text-sm font-semibold text-lavender-900">{s.displayName}</span>
                    <span className="px-3 py-1 rounded-full bg-white text-lavender-800 text-xs font-extrabold shadow-xs">
                      {s.count}x
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </PageWrapper>
  );
}
