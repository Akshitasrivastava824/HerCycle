import React, { useEffect, useState } from 'react';
import { Search, Filter, GitCompare, AlertCircle, RotateCcw, Sparkles } from 'lucide-react';
import { searchApi } from '../services/api';
import {
  MONTHS,
  PAIN_INTENSITIES,
  SYMPTOM_TYPES,
  formatDate,
  getPainBadge,
  getSymptomLabel,
  extractErrorMessage,
} from '../utils/constants';
import { ListSkeleton, PageWrapper } from '../components/MotionPrimitives';
import { WellnessJournalIllustration } from '../components/Illustrations';

const initialFilters = {
  month: '',
  year: '',
  specificDate: '',
  startDate: '',
  endDate: '',
  painIntensity: '',
  symptom: '',
  hasPain: '',
  lastMonths: '',
  recordType: 'ALL',
};

export default function SearchPage() {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(0);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const currentYear = new Date().getFullYear();
  const [cmp, setCmp] = useState({ year1: currentYear, month1: 1, year2: currentYear, month2: 2 });
  const [cmpResult, setCmpResult] = useState(null);
  const [cmpLoading, setCmpLoading] = useState(false);

  const runSearch = async (targetPage = 0, activeFilters = filters) => {
    setLoading(true);
    setError('');
    const params = { page: targetPage, size: 10, recordType: activeFilters.recordType };
    if (activeFilters.month) params.month = Number(activeFilters.month);
    if (activeFilters.year) params.year = Number(activeFilters.year);
    if (activeFilters.specificDate) params.specificDate = activeFilters.specificDate;
    if (activeFilters.startDate) params.startDate = activeFilters.startDate;
    if (activeFilters.endDate) params.endDate = activeFilters.endDate;
    if (activeFilters.painIntensity) params.painIntensity = activeFilters.painIntensity;
    if (activeFilters.symptom) params.symptom = activeFilters.symptom;
    if (activeFilters.hasPain !== '') params.hasPain = activeFilters.hasPain === 'true';
    if (activeFilters.lastMonths) params.lastMonths = Number(activeFilters.lastMonths);

    try {
      const res = await searchApi.records(params);
      setResults(res.data);
      setPage(targetPage);
    } catch (err) {
      setError(extractErrorMessage(err, 'Search failed.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch(0, initialFilters);
  }, []);

  const handleReset = () => {
    setFilters(initialFilters);
    runSearch(0, initialFilters);
  };

  const applyPreset = (patch) => {
    const updated = { ...initialFilters, ...patch };
    setFilters(updated);
    runSearch(0, updated);
  };

  const handleCompare = async (e) => {
    e.preventDefault();
    setCmpLoading(true);
    try {
      const res = await searchApi.compareMonths(cmp);
      setCmpResult(res.data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Month comparison failed.'));
    } finally {
      setCmpLoading(false);
    }
  };

  const periods = results?.periods?.content || [];
  const symptoms = results?.symptoms?.content || [];
  const totalPages = Math.max(results?.periods?.totalPages || 0, results?.symptoms?.totalPages || 0);

  return (
    <PageWrapper>
      {/* Header + Quick Preset Chips */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-lavender-900">Advanced Search & Filter</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Explore your complete menstrual history by date, month, year, pain intensity, or symptoms
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => applyPreset({ lastMonths: '12' })}
            className="px-3.5 py-2 rounded-xl bg-lavender-100 hover:bg-lavender-200 text-lavender-900 text-xs font-bold transition inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Last 12 Months</span>
          </button>
          <button
            onClick={() => applyPreset({ hasPain: 'true' })}
            className="px-3.5 py-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold transition"
          >
            With Pain Only
          </button>
          <button
            onClick={() => applyPreset({ hasPain: 'false' })}
            className="px-3.5 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold transition"
          >
            No Pain Days
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Panel */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runSearch(0);
        }}
        className="hercycle-card p-6 sm:p-7 space-y-5"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Filter className="w-4 h-4 text-lavender-600" />
            <span>Search Criteria</span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-lavender-800 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Month</label>
            <select
              value={filters.month}
              onChange={(e) => setFilters({ ...filters, month: e.target.value })}
              className="hercycle-input py-2"
            >
              <option value="">All Months</option>
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Year</label>
            <input
              type="number"
              min="2000"
              max="2100"
              placeholder="e.g. 2026"
              value={filters.year}
              onChange={(e) => setFilters({ ...filters, year: e.target.value })}
              className="hercycle-input py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Specific Date</label>
            <input
              type="date"
              value={filters.specificDate}
              onChange={(e) => setFilters({ ...filters, specificDate: e.target.value })}
              className="hercycle-input py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Range Start</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="hercycle-input py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Range End</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="hercycle-input py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Pain Intensity</label>
            <select
              value={filters.painIntensity}
              onChange={(e) => setFilters({ ...filters, painIntensity: e.target.value })}
              className="hercycle-input py-2"
            >
              <option value="">Any Intensity</option>
              {PAIN_INTENSITIES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Symptom</label>
            <select
              value={filters.symptom}
              onChange={(e) => setFilters({ ...filters, symptom: e.target.value })}
              className="hercycle-input py-2"
            >
              <option value="">Any Symptom</option>
              {SYMPTOM_TYPES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Pain Presence</label>
            <select
              value={filters.hasPain}
              onChange={(e) => setFilters({ ...filters, hasPain: e.target.value })}
              className="hercycle-input py-2"
            >
              <option value="">With or Without Pain</option>
              <option value="true">With Pain Only</option>
              <option value="false">No Pain Only</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Record Type</label>
            <select
              value={filters.recordType}
              onChange={(e) => setFilters({ ...filters, recordType: e.target.value })}
              className="hercycle-input py-2"
            >
              <option value="ALL">All Records</option>
              <option value="PERIODS">Periods Only</option>
              <option value="SYMPTOMS">Symptoms Only</option>
            </select>
          </div>

          <div className="flex items-end">
            <button type="submit" disabled={loading} className="hercycle-btn-primary w-full py-2">
              <Search className="w-4 h-4" />
              <span>{loading ? 'Searching...' : 'Apply Filters'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Search Results */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="hercycle-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Matched Periods ({results?.totalPeriodsMatched || 0})
            </h2>
          </div>

          {loading ? (
            <ListSkeleton rows={3} />
          ) : periods.length === 0 ? (
            <div className="py-8 flex flex-col items-center text-center">
              <WellnessJournalIllustration className="w-24 h-24 mb-2" />
              <p className="text-sm font-semibold text-slate-700">No matching period records</p>
              <p className="text-xs text-slate-500 mt-1">Try adjusting your date range or clearing filters.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {periods.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl border border-lavender-100 hover:border-lavender-300 transition">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">
                      {formatDate(p.startDate)} — {formatDate(p.endDate)}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blush-100 text-blush-600">
                      {p.flowIntensity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5">
                    Bleeding: {p.bleedingDurationDays || '—'} days · Cycle: {p.cycleLengthDays || '—'} days
                  </p>
                  {p.notes && <p className="text-xs text-slate-600 mt-1.5">{p.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="hercycle-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Matched Symptom Logs ({results?.totalSymptomsMatched || 0})
            </h2>
          </div>

          {loading ? (
            <ListSkeleton rows={3} />
          ) : symptoms.length === 0 ? (
            <div className="py-8 flex flex-col items-center text-center">
              <WellnessJournalIllustration className="w-24 h-24 mb-2" />
              <p className="text-sm font-semibold text-slate-700">No matching symptom records</p>
              <p className="text-xs text-slate-500 mt-1">Try adjusting your pain intensity or symptom filter.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {symptoms.map((s) => (
                <div
                  key={s.id}
                  className="p-4 rounded-2xl border border-lavender-100 hover:border-lavender-300 transition space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">{formatDate(s.recordDate)}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getPainBadge(s.painIntensity)}`}>
                      {s.painIntensityLabel}
                    </span>
                  </div>
                  {s.symptoms?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {s.symptoms.map((sym) => (
                        <span key={sym} className="px-2 py-0.5 rounded-md bg-lavender-50 text-lavender-900 text-xs font-medium">
                          {getSymptomLabel(sym)}
                        </span>
                      ))}
                    </div>
                  )}
                  {s.notes && <p className="text-xs text-slate-600">{s.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            disabled={page === 0}
            onClick={() => runSearch(page - 1)}
            className="hercycle-btn-secondary py-2 text-xs disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm font-semibold text-slate-600">
            Page {page + 1} of {totalPages}
          </span>
          <button
            disabled={page + 1 >= totalPages}
            onClick={() => runSearch(page + 1)}
            className="hercycle-btn-secondary py-2 text-xs disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Month-to-Month Comparison */}
      <div className="hercycle-card p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-2">
          <GitCompare className="w-5 h-5 text-lavender-700" />
          <h2 className="text-lg font-bold text-slate-900">Compare Pain & Symptoms Between Two Months</h2>
        </div>

        <form onSubmit={handleCompare} className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Month 1</label>
            <select
              value={cmp.month1}
              onChange={(e) => setCmp({ ...cmp, month1: Number(e.target.value) })}
              className="hercycle-input py-2"
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Year 1</label>
            <input
              type="number"
              value={cmp.year1}
              onChange={(e) => setCmp({ ...cmp, year1: Number(e.target.value) })}
              className="hercycle-input py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Month 2</label>
            <select
              value={cmp.month2}
              onChange={(e) => setCmp({ ...cmp, month2: Number(e.target.value) })}
              className="hercycle-input py-2"
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Year 2</label>
            <input
              type="number"
              value={cmp.year2}
              onChange={(e) => setCmp({ ...cmp, year2: Number(e.target.value) })}
              className="hercycle-input py-2"
            />
          </div>
          <button type="submit" disabled={cmpLoading} className="hercycle-btn-primary py-2">
            {cmpLoading ? 'Comparing...' : 'Compare'}
          </button>
        </form>

        {cmpResult && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {[cmpResult.month1, cmpResult.month2].map((m, idx) => (
              <div key={idx} className="p-5 rounded-2xl hercycle-soft-gradient border border-lavender-100 space-y-1.5">
                <h3 className="font-bold text-lavender-900">{m.label}</h3>
                <p className="text-xs text-slate-700">Periods recorded: <strong>{m.periodCount}</strong></p>
                <p className="text-xs text-slate-700">Avg bleeding duration: <strong>{m.averageBleedingDuration} days</strong></p>
                <p className="text-xs text-slate-700">Days with pain: <strong>{m.painDaysCount}</strong></p>
                <p className="text-xs text-slate-700">Highest pain level: <strong>{m.highestPainIntensity}</strong></p>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageWrapper>
  );
}
