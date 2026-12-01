/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        sea: {
          950: '#07111A',
          900: '#0F172A',
          800: '#102A3A',
          700: '#163B4D',
        },
        brass: {
          500: '#D97706',
          400: '#F59E0B',
        },
        safety: {
          500: '#EAB308',
        },
        alarm: {
          600: '#DC2626',
          500: '#EF4444',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};
