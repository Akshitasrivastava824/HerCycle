import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  X,
  AlertCircle,
  Plus,
  HeartPulse,
} from 'lucide-react';
import { calendarApi } from '../services/api';
import { MONTHS, formatDate, getPainBadge, getSymptomLabel, extractErrorMessage } from '../utils/constants';
import { PageWrapper } from '../components/MotionPrimitives';
import { CalendarBloomIllustration } from '../components/Illustrations';

export default function CalendarPage() {
  const navigate = useNavigate();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [calendarData, setCalendarData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedDate, setSelectedDate] = useState(null);
  const [dayDetail, setDayDetail] = useState(null);
  const [loadingDay, setLoadingDay] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    calendarApi
      .getMonth(year, month)
      .then((res) => setCalendarData(res.data))
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load calendar.')))
      .finally(() => setLoading(false));
  }, [year, month]);

  const handlePrevMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setYear(now.getFullYear());
    setMonth(now.getMonth() + 1);
  };

  const handleDayClick = async (dateStr) => {
    setSelectedDate(dateStr);
    setLoadingDay(true);
    try {
      const res = await calendarApi.getDay(dateStr);
      setDayDetail(res.data);
    } catch {
      setDayDetail(null);
    } finally {
      setLoadingDay(false);
    }
  };

  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();
  const leadingBlanks = Array.from({ length: firstDayOfWeek });
  const todayStr = now.toISOString().split('T')[0];

  return (
    <PageWrapper>
      {/* Header & Month/Year Controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-lavender-900">Menstrual Calendar</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Interactive view of actual periods, estimated cycles, pain, and daily symptoms
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button onClick={goToday} className="hercycle-btn-secondary py-2 text-xs">
            Today
          </button>
          <button
            onClick={handlePrevMonth}
            className="p-2.5 rounded-xl bg-white border border-lavender-200 hover:bg-lavender-50 transition"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4 text-slate-700" />
          </button>
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="px-3.5 py-2 rounded-xl bg-white border border-lavender-200 font-semibold text-sm text-lavender-900"
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="2000"
            max="2100"
            value={year}
            onChange={(e) => setYear(Number(e.target.value) || now.getFullYear())}
            className="w-24 px-3 py-2 rounded-xl bg-white border border-lavender-200 font-semibold text-sm text-lavender-900 text-center"
          />
          <button
            onClick={handleNextMonth}
            className="p-2.5 rounded-xl bg-white border border-lavender-200 hover:bg-lavender-50 transition"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4 text-slate-700" />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="hercycle-card p-4 flex flex-wrap items-center gap-6 text-xs font-semibold text-slate-700">
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-md bg-blush-500 shadow-xs inline-block" />
          <span>Actual Period Day</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-md bg-lavender-100 border-2 border-dashed border-lavender-400 inline-block" />
          <span>Predicted Period Day</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-md bg-amber-100 border border-amber-400 inline-block" />
          <span>Pain Recorded</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-md bg-purple-200 border border-purple-500 inline-block" />
          <span>Symptoms Recorded</span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {/* Full-Width Grid: 8 Cols Calendar + 4 Cols Detail Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="hercycle-card p-5 sm:p-7 xl:col-span-8">
          <div className="grid grid-cols-7 gap-2.5 text-center text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          {loading ? (
            <div className="h-96 flex items-center justify-center text-sm text-slate-500">Loading calendar...</div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${year}-${month}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-7 gap-2.5"
              >
                {leadingBlanks.map((_, i) => (
                  <div key={`blank-${i}`} className="h-20 sm:h-24" />
                ))}

                {calendarData?.days?.map((day) => {
                  const dayNum = Number(day.date.split('-')[2]);
                  const isSelected = selectedDate === day.date;
                  const isToday = day.date === todayStr;

                  let cellStyle = 'bg-white border-lavender-100 text-slate-800 hover:border-lavender-400 hover:shadow-sm';
                  if (day.actualPeriodDay) {
                    cellStyle = 'bg-blush-500 border-blush-600 text-white shadow-sm';
                  } else if (day.predictedPeriodDay) {
                    cellStyle = 'bg-lavender-100/80 border-2 border-dashed border-lavender-400 text-lavender-900';
                  } else if (day.hasPain) {
                    cellStyle = 'bg-amber-50 border-amber-300 text-amber-900';
                  } else if (day.hasSymptoms) {
                    cellStyle = 'bg-purple-50 border-purple-300 text-purple-900';
                  }

                  return (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      key={day.date}
                      onClick={() => handleDayClick(day.date)}
                      className={`h-20 sm:h-24 rounded-2xl border p-2 flex flex-col items-start justify-between transition text-left ${cellStyle} ${
                        isSelected ? 'ring-2 ring-lavender-700 ring-offset-2' : ''
                      }`}
                    >
                      <div className="w-full flex items-center justify-between">
                        <span className="text-xs sm:text-sm font-bold">{dayNum}</span>
                        {isToday && (
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                              day.actualPeriodDay ? 'bg-white/25 text-white' : 'bg-lavender-600 text-white'
                            }`}
                          >
                            Today
                          </span>
                        )}
                      </div>

                      <div className="w-full flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          {day.hasPain && (
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${
                                day.actualPeriodDay ? 'bg-amber-200' : 'bg-amber-500'
                              }`}
                              title="Pain recorded"
                            />
                          )}
                          {day.hasSymptoms && (
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${
                                day.actualPeriodDay ? 'bg-white' : 'bg-lavender-600'
                              }`}
                              title="Symptoms recorded"
                            />
                          )}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Selected Date Details Panel */}
        <div className="hercycle-card p-6 xl:col-span-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-lavender-600" />
                <span>{selectedDate ? formatDate(selectedDate) : 'Date Details'}</span>
              </h2>
              {selectedDate && (
                <button onClick={() => setSelectedDate(null)} className="p-1.5 rounded-lg hover:bg-lavender-50">
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              )}
            </div>

            {!selectedDate ? (
              <div className="py-10 flex flex-col items-center text-center">
                <CalendarBloomIllustration className="w-28 h-28 mb-3" />
                <p className="text-sm font-semibold text-slate-700">Select any date on the calendar</p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  Click any day to inspect period logs, predicted cycle status, pain intensity, and recorded symptoms.
                </p>
              </div>
            ) : loadingDay ? (
              <p className="text-sm text-slate-500 py-8 text-center">Loading day details...</p>
            ) : (
              <div className="space-y-5 text-sm">
                {dayDetail?.isPredictedPeriodDay && (
                  <div className="p-3.5 rounded-xl hercycle-soft-gradient border border-lavender-200 text-lavender-900 font-semibold text-xs">
                    Estimated predicted period day
                  </div>
                )}

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Period Records</h3>
                  {dayDetail?.periods?.length ? (
                    dayDetail.periods.map((p) => (
                      <div key={p.id} className="p-3.5 rounded-xl bg-blush-50/70 border border-blush-200 mb-2">
                        <p className="font-bold text-slate-900">
                          {formatDate(p.startDate)} — {formatDate(p.endDate)}
                        </p>
                        <p className="text-xs text-slate-600 mt-1">Flow: {p.flowIntensity}</p>
                        {p.notes && <p className="text-xs text-slate-600 mt-1">{p.notes}</p>}
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400">No period logged on this date.</p>
                  )}
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Symptom & Pain Logs
                  </h3>
                  {dayDetail?.symptoms?.length ? (
                    dayDetail.symptoms.map((s) => (
                      <div key={s.id} className="p-3.5 rounded-xl border border-lavender-100 bg-white mb-2 space-y-2">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${getPainBadge(
                            s.painIntensity
                          )}`}
                        >
                          {s.painIntensityLabel}
                        </span>
                        {s.symptoms?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {s.symptoms.map((sym) => (
                              <span
                                key={sym}
                                className="px-2 py-0.5 rounded-md bg-lavender-50 text-lavender-900 text-xs font-medium"
                              >
                                {getSymptomLabel(sym)}
                              </span>
                            ))}
                          </div>
                        )}
                        {s.notes && <p className="text-xs text-slate-600">{s.notes}</p>}
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400">No symptoms logged on this date.</p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="pt-6 mt-6 border-t border-lavender-100 flex flex-wrap gap-2.5">
            <button onClick={() => navigate('/periods?new=true')} className="hercycle-btn-primary flex-1 text-xs py-2.5">
              <Plus className="w-3.5 h-3.5" />
              <span>Log Period</span>
            </button>
            <button onClick={() => navigate('/symptoms?new=true')} className="hercycle-btn-secondary flex-1 text-xs py-2.5">
              <HeartPulse className="w-3.5 h-3.5" />
              <span>Log Symptoms</span>
            </button>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
