export const PAIN_INTENSITIES = [
  { value: 'NO_PAIN', label: 'No Pain', badge: 'bg-emerald-100 text-emerald-700' },
  { value: 'MILD', label: 'Mild Pain', badge: 'bg-amber-100 text-amber-700' },
  { value: 'MODERATE', label: 'Moderate Pain', badge: 'bg-orange-100 text-orange-700' },
  { value: 'SEVERE', label: 'Severe Pain', badge: 'bg-rose-100 text-rose-700' },
  { value: 'VERY_SEVERE', label: 'Very Severe Pain', badge: 'bg-red-200 text-red-900' },
];

export const SYMPTOM_TYPES = [
  { value: 'LOWER_ABDOMINAL_PAIN', label: 'Lower abdominal pain' },
  { value: 'BACK_PAIN', label: 'Back pain' },
  { value: 'HEADACHE', label: 'Headache' },
  { value: 'CRAMPS', label: 'Cramps' },
  { value: 'BREAST_TENDERNESS', label: 'Breast tenderness' },
  { value: 'BLOATING', label: 'Bloating' },
  { value: 'FATIGUE', label: 'Fatigue' },
  { value: 'NAUSEA', label: 'Nausea' },
  { value: 'MOOD_SWINGS', label: 'Mood swings' },
  { value: 'OTHER', label: 'Other symptoms' },
];

export const FLOW_INTENSITIES = [
  { value: 'LIGHT', label: 'Light' },
  { value: 'MODERATE', label: 'Moderate' },
  { value: 'HEAVY', label: 'Heavy' },
  { value: 'VERY_HEAVY', label: 'Very Heavy' },
];

export const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getPainBadge(painValue) {
  return PAIN_INTENSITIES.find((p) => p.value === painValue)?.badge || 'bg-slate-100 text-slate-700';
}

export function getSymptomLabel(symValue) {
  return SYMPTOM_TYPES.find((s) => s.value === symValue)?.label || symValue;
}

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data;
  if (!data) return fallback;
  if (data.fieldErrors) {
    return Object.values(data.fieldErrors).join(' · ');
  }
  return data.message || fallback;
}
