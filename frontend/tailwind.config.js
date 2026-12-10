/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        lavender: {
          50: '#FAF7FF',
          100: '#F3ECFF',
          200: '#E5D6FF',
          300: '#D1B8FF',
          400: '#B288FF',
          500: '#9155FD',
          600: '#7B3FE4',
          700: '#652EC7',
          800: '#4F21A1',
          900: '#3B167A',
        },
        blush: {
          50: '#FFF5F8',
          100: '#FFE8F0',
          200: '#FFD0E0',
          300: '#FFABC8',
          400: '#F77CA6',
          500: '#E84D85',
          600: '#D12F6B',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(101, 46, 199, 0.08), 0 2px 8px -2px rgba(232, 77, 133, 0.05)',
        glow: '0 10px 30px -6px rgba(123, 63, 228, 0.28)',
      },
    },
  },
  plugins: [],
};
