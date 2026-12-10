import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export const COLOR_PALETTES = [
  {
    id: 'plum-rose',
    name: 'Plum & Rose Quartz',
    description: 'Velvet plum with warm rose-quartz',
    primary: '#4d2268',
    accent: '#7b2f69',
    secondary: '#9b3b6b',
    bgFrom: '#f7eef9',
    bgTo: '#fbeff3',
    orb1: 'rgba(155, 59, 107, 0.28)',
    orb2: 'rgba(77, 34, 104, 0.24)',
  },
  {
    id: 'ocean-teal',
    name: 'Oceanic Teal & Aqua',
    description: 'Crisp deep teal with refreshing aqua',
    primary: '#0f766e',
    accent: '#0d9488',
    secondary: '#06b6d4',
    bgFrom: '#ecfdf5',
    bgTo: '#ecfeff',
    orb1: 'rgba(15, 118, 110, 0.25)',
    orb2: 'rgba(6, 182, 212, 0.25)',
  },
  {
    id: 'sunset-coral',
    name: 'Sunset Coral & Amber',
    description: 'Vibrant coral rose with golden amber',
    primary: '#be123c',
    accent: '#e11d48',
    secondary: '#f59e0b',
    bgFrom: '#fff1f2',
    bgTo: '#fffbeb',
    orb1: 'rgba(225, 29, 72, 0.24)',
    orb2: 'rgba(245, 158, 11, 0.24)',
  },
  {
    id: 'emerald-gold',
    name: 'Emerald Sage & Gold',
    description: 'Botanical emerald with champagne gold',
    primary: '#166534',
    accent: '#15803d',
    secondary: '#ca8a04',
    bgFrom: '#f0fdf4',
    bgTo: '#fefce8',
    orb1: 'rgba(22, 101, 52, 0.24)',
    orb2: 'rgba(202, 138, 4, 0.22)',
  },
  {
    id: 'royal-sapphire',
    name: 'Royal Sapphire & Sky',
    description: 'Classic cobalt blue with sky mist',
    primary: '#1e40af',
    accent: '#2563eb',
    secondary: '#38bdf8',
    bgFrom: '#eff6ff',
    bgTo: '#f0f9ff',
    orb1: 'rgba(37, 99, 235, 0.24)',
    orb2: 'rgba(56, 189, 248, 0.26)',
  },
  {
    id: 'prism-mix',
    name: 'Prism Rainbow Mix',
    description: 'All colors blended — adjustable with sliders',
    isMixed: true,
    primary: '#7c3aed',
    accent: '#ec4899',
    secondary: '#f59e0b',
    extra: '#06b6d4',
    bgFrom: '#f5f3ff',
    bgTo: '#fff1f2',
    orb1: 'rgba(236, 72, 153, 0.28)',
    orb2: 'rgba(6, 182, 212, 0.26)',
  },
];

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [paletteId, setPaletteId] = useState(() => localStorage.getItem('hercycle_palette') || 'plum-rose');
  // 0 = Lightest airy pastel, 100 = Deepest rich dark mood
  const [toneLevel, setToneLevel] = useState(() => Number(localStorage.getItem('hercycle_tone') ?? 15));
  // 0-360 hue shift for the Mixed / Custom multi-color blend
  const [mixHue, setMixHue] = useState(() => Number(localStorage.getItem('hercycle_mix_hue') ?? 320));
  // 0-100 color vibrancy for the Mixed / Custom blend
  const [mixSpread, setMixSpread] = useState(() => Number(localStorage.getItem('hercycle_mix_spread') ?? 75));

  const activePalette = useMemo(() => {
    const base = COLOR_PALETTES.find((p) => p.id === paletteId) || COLOR_PALETTES[0];
    if (base.id !== 'prism-mix') {
      return base;
    }
    const h1 = mixHue % 360;
    const h2 = (mixHue + Math.round(mixSpread * 1.1)) % 360;
    const h3 = (mixHue + Math.round(mixSpread * 2.2)) % 360;
    const sat = 65 + Math.round(mixSpread * 0.25);
    return {
      ...base,
      primary: `hsl(${h1}, ${sat}%, 42%)`,
      accent: `hsl(${h2}, ${sat}%, 52%)`,
      secondary: `hsl(${h3}, ${sat}%, 55%)`,
      bgFrom: `hsl(${h1}, 60%, 95%)`,
      bgTo: `hsl(${h3}, 65%, 94%)`,
      orb1: `hsla(${h1}, ${sat}%, 58%, 0.30)`,
      orb2: `hsla(${h2}, ${sat}%, 58%, 0.28)`,
      orb3: `hsla(${h3}, ${sat}%, 60%, 0.28)`,
    };
  }, [paletteId, mixHue, mixSpread]);

  useEffect(() => {
    localStorage.setItem('hercycle_palette', activePalette.id);
    localStorage.setItem('hercycle_tone', String(toneLevel));
    localStorage.setItem('hercycle_mix_hue', String(mixHue));
    localStorage.setItem('hercycle_mix_spread', String(mixSpread));

    const root = document.documentElement;
    root.style.setProperty('--hc-primary', activePalette.primary);
    root.style.setProperty('--hc-secondary', activePalette.secondary);
    root.style.setProperty('--hc-accent', activePalette.accent);
    root.style.setProperty('--hc-bg-from', activePalette.bgFrom);
    root.style.setProperty('--hc-bg-to', activePalette.bgTo);
    root.style.setProperty('--hc-tone', String(toneLevel / 100));

    // Adjust card surface & sidebar darkness smoothly based on toneLevel (0..100)
    const isDark = toneLevel >= 55;
    if (isDark) {
      root.style.setProperty('--hc-card-bg', `rgba(22, 18, 34, ${0.72 + (toneLevel - 55) * 0.004})`);
      root.style.setProperty('--hc-card-border', 'rgba(255, 255, 255, 0.14)');
      root.style.setProperty('--hc-sidebar-bg', 'rgba(18, 14, 28, 0.90)');
      root.style.setProperty('--hc-text-main', '#f8fafc');
      root.style.setProperty('--hc-text-muted', '#cbd5e1');
      root.classList.add('hc-dark');
    } else {
      const cardAlpha = 0.88 - toneLevel * 0.003;
      root.style.setProperty('--hc-card-bg', `rgba(255, 255, 255, ${cardAlpha.toFixed(2)})`);
      root.style.setProperty('--hc-card-border', 'rgba(255, 255, 255, 0.78)');
      root.style.setProperty('--hc-sidebar-bg', 'rgba(255, 255, 255, 0.88)');
      root.style.setProperty('--hc-text-main', '#0f172a');
      root.style.setProperty('--hc-text-muted', '#64748b');
      root.classList.remove('hc-dark');
    }
  }, [activePalette, toneLevel, mixHue, mixSpread]);

  return (
    <ThemeContext.Provider
      value={{
        paletteId: activePalette.id,
        activePalette,
        setPaletteId,
        palettes: COLOR_PALETTES,
        toneLevel,
        setToneLevel,
        mixHue,
        setMixHue,
        mixSpread,
        setMixSpread,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
