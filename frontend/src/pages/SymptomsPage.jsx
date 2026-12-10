import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Plus,
  Pencil,
  Trash2,
  HeartPulse,
  AlertCircle,
  Activity,
  Brain,
  CloudRain,
  Flame,
  Zap,
  Sparkles,
  Smile,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { symptomApi } from '../services/api';
import {
  PAIN_INTENSITIES,
  SYMPTOM_TYPES,
  formatDate,
  getPainBadge,
  getSymptomLabel,
  extractErrorMessage,
} from '../utils/constants';
import ConfirmModal from '../components/ConfirmModal';
import { WellnessJournalIllustration } from '../components/Illustrations';
import { ListSkeleton, PageWrapper } from '../components/MotionPrimitives';

const SYMPTOM_ICONS = {
  LOWER_ABDOMINAL_PAIN: Activity,
  BACK_PAIN: Flame,
  HEADACHE: Brain,
  CRAMPS: Zap,
  BREAST_TENDERNESS: HeartPulse,
  BLOATING: Wind,
  FATIGUE: CloudRain,
  NAUSEA: Thermometer,
  MOOD_SWINGS: Smile,
  OTHER: Sparkles,
};

const PAIN_SCALE_COLORS = {
  NO_PAIN: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  MILD: 'border-amber-300 bg-amber-50 text-amber-800',
  MODERATE: 'border-orange-300 bg-orange-50 text-orange-800',
  SEVERE: 'border-rose-400 bg-rose-50 text-rose-800',
  VERY_SEVERE: 'border-red-500 bg-red-100 text-red-900',
};

const emptySymptomForm = {
  recordDate: new Date().toISOString().split('T')[0],
  painIntensity: 'NO_PAIN',
  symptoms: [],
  painStartDate: '',
  painEndDate: '',
  painBeforePeriod: false,
  painDuringPeriod: false,
  painAfterPeriod: false,
  experiencedPainPreviousCycle: false,
  otherSymptomText: '',
  notes: '',
};

export default function SymptomsPage() {
  const [searchParams] = useSearchParams();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(searchParams.get('new') === 'true');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptySymptomForm);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSymptoms = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await symptomApi.list(0, 50);
      setRecords(res.data.content || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load symptom records.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSymptoms();
  }, []);

  const toggleSymptom = (value) => {
    setForm((prev) => {
      const exists = prev.symptoms.includes(value);
      return {
        ...prev,
        symptoms: exists ? prev.symptoms.filter((s) => s !== value) : [...prev.symptoms, value],
      };
    });
  };

  const openEdit = (rec) => {
    setEditingId(rec.id);
    setForm({
      recordDate: rec.recordDate || '',
      painIntensity: rec.painIntensity || 'NO_PAIN',
      symptoms: rec.symptoms || [],
      painStartDate: rec.painStartDate || '',
      painEndDate: rec.painEndDate || '',
      painBeforePeriod: Boolean(rec.painBeforePeriod),
      painDuringPeriod: Boolean(rec.painDuringPeriod),
      painAfterPeriod: Boolean(rec.painAfterPeriod),
      experiencedPainPreviousCycle: Boolean(rec.experiencedPainPreviousCycle),
      otherSymptomText: rec.otherSymptomText || '',
      notes: rec.notes || '',
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload = {
      ...form,
      painStartDate: form.painStartDate || null,
      painEndDate: form.painEndDate || null,
      otherSymptomText: form.otherSymptomText || null,
      notes: form.notes || null,
    };

    try {
      if (editingId) {
        await symptomApi.update(editingId, payload);
      } else {
        await symptomApi.create(payload);
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptySymptomForm);
      await loadSymptoms();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not save symptom record.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await symptomApi.remove(deleteTarget.id);
      setDeleteTarget(null);
      await loadSymptoms();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete symptom record.'));
    } finally {
      setDeleting(false);
    }
  };

  // Compute pain intensity distribution from real records
  const painChartData = PAIN_INTENSITIES.map((p) => ({
    name: p.label.replace(' Pain', ''),
    count: records.filter((r) => r.painIntensity === p.value).length,
  }));

  return (
    <PageWrapper>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-lavender-900">Pain & Symptom Tracking</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track daily pain levels, timing, symptoms, and personal health observations
          </p>
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setForm(emptySymptomForm);
            setShowForm(!showForm);
          }}
          className="hercycle-btn-primary self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? 'Close Form' : 'Log Daily Symptoms'}</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Interactive Symptom Form */}
      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={handleSubmit}
            className="hercycle-card p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? 'Edit Symptom Log' : 'New Daily Symptom Check-in'}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-1.5 rounded-lg hover:bg-lavender-50 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Record Date *</label>
                <input
                  type="date"
                  required
                  value={form.recordDate}
                  onChange={(e) => setForm({ ...form, recordDate: e.target.value })}
                  className="hercycle-input"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Pain Start Date</label>
                <input
                  type="date"
                  value={form.painStartDate}
                  onChange={(e) => setForm({ ...form, painStartDate: e.target.value })}
                  className="hercycle-input"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Pain End Date</label>
                <input
                  type="date"
                  value={form.painEndDate}
                  onChange={(e) => setForm({ ...form, painEndDate: e.target.value })}
                  className="hercycle-input"
                />
              </div>
            </div>

            {/* Visual Pain Intensity Scale */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2.5">Pain Intensity Scale *</label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {PAIN_INTENSITIES.map((p, idx) => {
                  const active = form.painIntensity === p.value;
                  return (
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      type="button"
                      key={p.value}
                      onClick={() => setForm({ ...form, painIntensity: p.value })}
                      className={`p-3 rounded-2xl border-2 text-left transition ${
                        active
                          ? `${PAIN_SCALE_COLORS[p.value]} shadow-sm ring-2 ring-lavender-500/30`
                          : 'border-lavender-100 bg-white hover:border-lavender-300 text-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold opacity-70">Level {idx}</div>
                      <div className="text-sm font-bold mt-0.5">{p.label}</div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Selectable Symptom Cards */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2.5">Select Symptoms</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {SYMPTOM_TYPES.map((s) => {
                  const selected = form.symptoms.includes(s.value);
                  const Icon = SYMPTOM_ICONS[s.value] || HeartPulse;
                  return (
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      type="button"
                      key={s.value}
                      onClick={() => toggleSymptom(s.value)}
                      className={`p-3.5 rounded-2xl border text-left flex items-center gap-2.5 transition ${
                        selected
                          ? 'hercycle-gradient text-white border-transparent shadow-glow'
                          : 'bg-white text-slate-700 border-lavender-200 hover:bg-lavender-50/70'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${selected ? 'text-white' : 'text-lavender-600'}`} />
                      <span className="text-xs font-semibold leading-tight">{s.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {form.symptoms.includes('OTHER') && (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Describe Other Symptoms</label>
                <input
                  type="text"
                  value={form.otherSymptomText}
                  onChange={(e) => setForm({ ...form, otherSymptomText: e.target.value })}
                  placeholder="e.g., dizziness, lower leg aches..."
                  className="hercycle-input"
                />
              </div>
            )}

            {/* Timing Checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              {[
                { key: 'painBeforePeriod', label: 'Pain before periods' },
                { key: 'painDuringPeriod', label: 'Pain during periods' },
                { key: 'painAfterPeriod', label: 'Pain after periods' },
                { key: 'experiencedPainPreviousCycle', label: 'Pain in previous cycle' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center gap-2.5 p-3 rounded-xl border border-lavender-100 bg-lavender-50/40 text-sm font-medium text-slate-700 cursor-pointer hover:bg-lavender-50"
                >
                  <input
                    type="checkbox"
                    checked={form[item.key]}
                    onChange={(e) => setForm({ ...form, [item.key]: e.target.checked })}
                    className="rounded text-lavender-600 focus:ring-lavender-500 w-4 h-4"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Notes & Personal Observations</label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="How did you feel today? Any triggers or relief methods?"
                className="hercycle-input"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="hercycle-btn-primary">
                {saving ? 'Saving...' : editingId ? 'Update Log' : 'Save Log'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Bottom Layout: History + Pain Breakdown Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="hercycle-card p-6 sm:p-8 xl:col-span-8">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Symptom History</h2>
              <p className="text-xs text-slate-500">Your recorded daily pain levels and symptoms</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-lavender-50 text-lavender-800 text-xs font-semibold">
              {records.length} {records.length === 1 ? 'entry' : 'entries'}
            </span>
          </div>

          {loading ? (
            <ListSkeleton rows={4} />
          ) : records.length === 0 ? (
            <div className="py-10 flex flex-col items-center text-center">
              <WellnessJournalIllustration className="w-28 h-28 mb-3" />
              <h3 className="text-base font-bold text-slate-800">No symptom records yet</h3>
              <p className="text-sm text-slate-500 max-w-sm mt-1 mb-4">
                Log your daily pain intensity and symptoms to visualize trends over time.
              </p>
              <button onClick={() => setShowForm(true)} className="hercycle-btn-primary">
                <Plus className="w-4 h-4" />
                <span>Log Today's Symptoms</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {records.map((rec) => (
                <div
                  key={rec.id}
                  className="p-4 rounded-2xl border border-lavender-100 bg-white hover:border-lavender-300 hover:shadow-sm transition flex flex-col md:flex-row md:items-start md:justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{formatDate(rec.recordDate)}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getPainBadge(rec.painIntensity)}`}>
                        {rec.painIntensityLabel}
                      </span>
                      {rec.painBeforePeriod && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-lavender-100 text-lavender-800">
                          Before period
                        </span>
                      )}
                      {rec.painDuringPeriod && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blush-100 text-blush-600">
                          During period
                        </span>
                      )}
                      {rec.painAfterPeriod && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          After period
                        </span>
                      )}
                    </div>

                    {rec.symptoms?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {rec.symptoms.map((sym) => (
                          <span
                            key={sym}
                            className="px-2.5 py-1 rounded-lg bg-lavender-50 text-lavender-900 text-xs font-medium"
                          >
                            {getSymptomLabel(sym)}
                          </span>
                        ))}
                      </div>
                    )}

                    {rec.notes && <p className="text-sm text-slate-600">{rec.notes}</p>}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => openEdit(rec)}
                      className="p-2 rounded-xl text-slate-600 hover:bg-lavender-50 hover:text-lavender-800 transition"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(rec)}
                      className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Pain Intensity Chart */}
        <div className="hercycle-card p-6 xl:col-span-4 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Pain Distribution</h2>
            <p className="text-xs text-slate-500 mb-4">Frequency of recorded pain levels across your logs</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={painChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1e8ff" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={28} />
                <Tooltip />
                <Bar dataKey="count" name="Days Logged" fill="#e84d85" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Symptom Record?"
        message={`Are you sure you want to delete the symptom record for ${formatDate(deleteTarget?.recordDate)}?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </PageWrapper>
  );
}
