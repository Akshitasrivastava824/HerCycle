import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Plus,
  Pencil,
  Trash2,
  CalendarCheck,
  AlertCircle,
  Droplets,
  Clock,
  Calendar,
  X,
} from 'lucide-react';
import { periodApi } from '../services/api';
import { FLOW_INTENSITIES, formatDate, extractErrorMessage } from '../utils/constants';
import ConfirmModal from '../components/ConfirmModal';
import { CalendarBloomIllustration } from '../components/Illustrations';
import { ListSkeleton, PageWrapper } from '../components/MotionPrimitives';

const emptyForm = {
  startDate: '',
  endDate: '',
  bleedingDurationDays: '',
  flowIntensity: 'MODERATE',
  experiencedPainPreviousCycle: false,
  manualPredictedNextStartDate: '',
  notes: '',
};

export default function PeriodsPage() {
  const [searchParams] = useSearchParams();
  const [periods, setPeriods] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(searchParams.get('new') === 'true');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [overrideTarget, setOverrideTarget] = useState(null);
  const [overrideDate, setOverrideDate] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [listRes, predRes] = await Promise.all([periodApi.list(0, 50), periodApi.getPrediction()]);
      setPeriods(listRes.data.content || []);
      setPrediction(predRes.data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load period records.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      startDate: p.startDate || '',
      endDate: p.endDate || '',
      bleedingDurationDays: p.bleedingDurationDays || '',
      flowIntensity: p.flowIntensity || 'MODERATE',
      experiencedPainPreviousCycle: Boolean(p.experiencedPainPreviousCycle),
      manualPredictedNextStartDate: p.manualPredictedNextStartDate || '',
      notes: p.notes || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload = {
      startDate: form.startDate,
      endDate: form.endDate || null,
      bleedingDurationDays: form.bleedingDurationDays ? Number(form.bleedingDurationDays) : null,
      flowIntensity: form.flowIntensity,
      experiencedPainPreviousCycle: form.experiencedPainPreviousCycle,
      manualPredictedNextStartDate: form.manualPredictedNextStartDate || null,
      notes: form.notes || null,
    };

    try {
      if (editingId) {
        await periodApi.update(editingId, payload);
      } else {
        await periodApi.create(payload);
      }
      setShowModal(false);
      setEditingId(null);
      setForm(emptyForm);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not save period record.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await periodApi.remove(deleteTarget.id);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete record.'));
    } finally {
      setDeleting(false);
    }
  };

  const handleOverrideSave = async (e) => {
    e.preventDefault();
    if (!overrideTarget || !overrideDate) return;
    try {
      await periodApi.overridePredictedDate(overrideTarget.id, overrideDate);
      setOverrideTarget(null);
      setOverrideDate('');
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update predicted date.'));
    }
  };

  return (
    <PageWrapper>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-lavender-900">Period Tracker</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Record menstrual cycles, bleeding duration, flow intensity, and adjust predicted dates
          </p>
        </div>
        <button onClick={openCreate} className="hercycle-btn-primary self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          <span>Record Period</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Prediction Summary Cards */}
      {prediction && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="hercycle-card-hover p-5 flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-lavender-100 text-lavender-700">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Average Cycle Length</p>
              <p className="text-2xl font-extrabold text-lavender-900 mt-0.5">
                {prediction.averageCycleLengthDays} days
              </p>
            </div>
          </div>

          <div className="hercycle-card-hover p-5 flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-blush-100 text-blush-600">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Avg Bleeding Duration</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
                {prediction.averageBleedingDurationDays} days
              </p>
            </div>
          </div>

          <div className="hercycle-card-hover p-5 flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-purple-100 text-purple-700">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Next Estimated Period</p>
              <div className="flex items-center gap-2 mt-0.5">
                <p className="text-2xl font-extrabold text-blush-600">
                  {formatDate(prediction.nextPredictedPeriodStartDate)}
                </p>
                {prediction.isManuallyOverridden && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-lavender-100 text-lavender-800">
                    Manual
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Period History Timeline */}
      <div className="hercycle-card p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Cycle & Period Timeline</h2>
            <p className="text-xs text-slate-500">Chronological history of your logged menstrual cycles</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-lavender-50 text-lavender-800 text-xs font-semibold">
            {periods.length} {periods.length === 1 ? 'record' : 'records'}
          </span>
        </div>

        {loading ? (
          <ListSkeleton rows={4} />
        ) : periods.length === 0 ? (
          <div className="py-12 flex flex-col items-center text-center">
            <CalendarBloomIllustration className="w-32 h-32 mb-3" />
            <h3 className="text-lg font-bold text-slate-800">No period records yet</h3>
            <p className="text-sm text-slate-500 max-w-md mt-1 mb-5">
              Start recording your period start and end dates to build your cycle timeline and unlock accurate predictions.
            </p>
            <button onClick={openCreate} className="hercycle-btn-primary">
              <Plus className="w-4 h-4" />
              <span>Record First Period</span>
            </button>
          </div>
        ) : (
          <div className="relative pl-6 sm:pl-8 space-y-5 before:content-[''] before:absolute before:left-2.5 sm:before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-lavender-200">
            {periods.map((p, idx) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="relative p-5 rounded-2xl border border-lavender-100 bg-white hover:border-lavender-300 hover:shadow-md transition flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
              >
                {/* Timeline dot */}
                <span className="absolute -left-[22px] sm:-left-[26px] top-6 w-3.5 h-3.5 rounded-full bg-blush-500 ring-4 ring-white shadow-xs" />

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-base font-bold text-slate-900">
                      {formatDate(p.startDate)} — {p.endDate ? formatDate(p.endDate) : 'Ongoing'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blush-100 text-blush-600">
                      {p.flowIntensity}
                    </span>
                    {p.experiencedPainPreviousCycle && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                        Pain in previous cycle
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-600">
                    <span>
                      Bleeding Duration:{' '}
                      <strong className="text-slate-900">
                        {p.bleedingDurationDays ? `${p.bleedingDurationDays} days` : '—'}
                      </strong>
                    </span>
                    <span>
                      Cycle Length:{' '}
                      <strong className="text-slate-900">
                        {p.cycleLengthDays ? `${p.cycleLengthDays} days` : '—'}
                      </strong>
                    </span>
                    <span>
                      Predicted Next:{' '}
                      <strong className="text-lavender-800">{formatDate(p.effectivePredictedNextStartDate)}</strong>
                    </span>
                  </div>

                  {p.notes && <p className="text-sm text-slate-600 bg-lavender-50/50 px-3 py-2 rounded-xl">{p.notes}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      setOverrideTarget(p);
                      setOverrideDate(p.effectivePredictedNextStartDate || '');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-lavender-50 hover:bg-lavender-100 text-lavender-800 text-xs font-semibold transition"
                  >
                    <CalendarCheck className="w-3.5 h-3.5" />
                    <span>Adjust Prediction</span>
                  </button>
                  <button
                    onClick={() => openEdit(p)}
                    className="p-2 rounded-xl text-slate-600 hover:bg-lavender-50 hover:text-lavender-800 transition"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(p)}
                    className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Period Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onSubmit={handleSubmit}
              className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 border border-lavender-100 space-y-5 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-lavender-900">
                    {editingId ? 'Edit Period Record' : 'Record New Period'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">All fields are privately saved to your account</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="p-2 rounded-xl hover:bg-lavender-50 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="hercycle-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">End Date</label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="hercycle-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Bleeding Duration (days)</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    placeholder="Auto-computed if End Date set"
                    value={form.bleedingDurationDays}
                    onChange={(e) => setForm({ ...form, bleedingDurationDays: e.target.value })}
                    className="hercycle-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Flow Intensity</label>
                  <select
                    value={form.flowIntensity}
                    onChange={(e) => setForm({ ...form, flowIntensity: e.target.value })}
                    className="hercycle-input"
                  >
                    {FLOW_INTENSITIES.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Manual Predicted Next Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={form.manualPredictedNextStartDate}
                    onChange={(e) => setForm({ ...form, manualPredictedNextStartDate: e.target.value })}
                    className="hercycle-input"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.experiencedPainPreviousCycle}
                      onChange={(e) => setForm({ ...form, experiencedPainPreviousCycle: e.target.checked })}
                      className="rounded text-lavender-600 focus:ring-lavender-500 w-4 h-4"
                    />
                    <span>Experienced pain during previous menstrual cycle</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Notes</label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Optional personal observations..."
                  className="hercycle-input"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="hercycle-btn-primary">
                  {saving ? 'Saving...' : editingId ? 'Update Period' : 'Save Period'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Override Predicted Date Modal */}
      <AnimatePresence>
        {overrideTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onSubmit={handleOverrideSave}
              className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-2xl border border-lavender-100"
            >
              <h3 className="text-lg font-bold text-slate-900">Correct Predicted Period Date</h3>
              <p className="text-xs text-slate-500">
                Override the estimated next period start date for the cycle starting {formatDate(overrideTarget.startDate)}.
              </p>
              <input
                type="date"
                required
                value={overrideDate}
                onChange={(e) => setOverrideDate(e.target.value)}
                className="hercycle-input"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOverrideTarget(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" className="hercycle-btn-primary">
                  Save Date
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Period Record?"
        message={`Are you sure you want to delete the period record starting ${formatDate(deleteTarget?.startDate)}? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </PageWrapper>
  );
}
