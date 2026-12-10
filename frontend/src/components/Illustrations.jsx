import React from 'react';

export function HerCycleBrandMark({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="15" stroke="currentColor" strokeWidth="2.2" strokeOpacity="0.35" />
      <path
        d="M18 5C25.18 5 31 10.82 31 18C31 25.18 25.18 31 18 31C11.9 31 6.78 26.8 5.38 21.13"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M18 11.5C18 11.5 23 16.3 23 19.8C23 22.56 20.76 24.8 18 24.8C15.24 24.8 13 22.56 13 19.8C13 16.3 18 11.5 18 11.5Z"
        fill="currentColor"
        fillOpacity="0.92"
      />
    </svg>
  );
}

export function CycleLotusIllustration({ className = 'w-44 h-44' }) {
  return (
    <svg viewBox="0 0 220 220" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="lotusGrad1" x1="20" y1="20" x2="200" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFD0E0" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id="lotusGrad2" x1="110" y1="40" x2="110" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#F3ECFF" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <circle cx="110" cy="110" r="88" stroke="url(#lotusGrad1)" strokeWidth="2" strokeDasharray="6 6" />
      <circle cx="110" cy="110" r="66" fill="url(#lotusGrad1)" />
      {/* Center petal */}
      <path
        d="M110 48C110 48 136 84 136 116C136 136 124 150 110 150C96 150 84 136 84 116C84 84 110 48 110 48Z"
        fill="url(#lotusGrad2)"
      />
      {/* Left petal */}
      <path
        d="M66 78C66 78 92 92 100 120C104 134 98 148 86 150C70 152 56 132 58 106C60 90 66 78 66 78Z"
        fill="#FFFFFF"
        fillOpacity="0.35"
      />
      {/* Right petal */}
      <path
        d="M154 78C154 78 128 92 120 120C116 134 122 148 134 150C150 152 164 132 162 106C160 90 154 78 154 78Z"
        fill="#FFFFFF"
        fillOpacity="0.35"
      />
      {/* Sparkles */}
      <circle cx="52" cy="58" r="4" fill="#FFFFFF" fillOpacity="0.6" />
      <circle cx="172" cy="64" r="3" fill="#FFD0E0" fillOpacity="0.8" />
      <circle cx="164" cy="164" r="5" fill="#FFFFFF" fillOpacity="0.45" />
    </svg>
  );
}

export function CalendarBloomIllustration({ className = 'w-28 h-28' }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <rect x="16" y="24" width="88" height="78" rx="16" fill="#F3ECFF" stroke="#D1B8FF" strokeWidth="2" />
      <path d="M16 44C16 33 25 24 36 24H84C95 24 104 33 104 44V48H16V44Z" fill="#9155FD" fillOpacity="0.18" />
      <rect x="34" y="16" width="8" height="16" rx="4" fill="#7B3FE4" />
      <rect x="78" y="16" width="8" height="16" rx="4" fill="#7B3FE4" />
      <circle cx="42" cy="66" r="6" fill="#E84D85" fillOpacity="0.75" />
      <circle cx="60" cy="66" r="6" fill="#E84D85" fillOpacity="0.5" />
      <circle cx="78" cy="66" r="6" fill="#D1B8FF" />
      <circle cx="42" cy="84" r="6" fill="#E5D6FF" />
      <circle cx="60" cy="84" r="6" fill="#9155FD" fillOpacity="0.35" />
      <circle cx="78" cy="84" r="6" fill="#FFE8F0" />
    </svg>
  );
}

export function WellnessJournalIllustration({ className = 'w-28 h-28' }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <circle cx="60" cy="60" r="48" fill="#FFF5F8" />
      <rect x="30" y="22" width="60" height="76" rx="12" fill="#FFFFFF" stroke="#D1B8FF" strokeWidth="2" />
      <path
        d="M60 40C60 40 69 49 69 55C69 59.97 64.97 64 60 64C55.03 64 51 59.97 51 55C51 49 60 40 60 40Z"
        fill="#E84D85"
        fillOpacity="0.8"
      />
      <rect x="42" y="73" width="36" height="5" rx="2.5" fill="#E5D6FF" />
      <rect x="46" y="83" width="28" height="4" rx="2" fill="#F3ECFF" />
    </svg>
  );
}
