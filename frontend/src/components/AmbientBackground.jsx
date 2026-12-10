import React from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * Dreamy, softly blurred pastel/dark artwork background that adapts live
 * to the user's selected Color Palette, Light/Dark Tone slider, and Mixed Color sliders.
 */
export default function AmbientBackground() {
  const { activePalette, toneLevel } = useTheme();
  const darkOpacity = Math.max(0, (toneLevel - 15) / 100) * 0.82;

  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none transition-colors duration-500"
      style={{
        background: `linear-gradient(135deg, ${activePalette.bgFrom} 0%, ${activePalette.bgTo} 100%)`,
      }}
      aria-hidden="true"
    >
      {/* Dreamy pastel botanical & silk-ribbon artwork with soft blur */}
      <img
        src="/bg-pookie.jpg"
        alt=""
        className="absolute inset-0 w-full h-full object-cover scale-105 blur-[7px] opacity-65 transition-opacity duration-500"
      />

      {/* Palette-reactive multi-color gradient overlay */}
      <div
        className="absolute inset-0 transition-all duration-500 mix-blend-multiply opacity-45"
        style={{
          background: `radial-gradient(circle at 18% 22%, ${activePalette.orb1} 0%, transparent 55%), radial-gradient(circle at 82% 78%, ${activePalette.orb2} 0%, transparent 55%), linear-gradient(135deg, ${activePalette.primary}33 0%, ${activePalette.secondary}33 100%)`,
        }}
      />

      {/* Dark/Light Tone Adjustment Layer controlled by the user's slider */}
      <div
        className="absolute inset-0 transition-all duration-300"
        style={{
          backgroundColor: `rgba(14, 10, 26, ${darkOpacity.toFixed(3)})`,
        }}
      />
    </div>
  );
}
