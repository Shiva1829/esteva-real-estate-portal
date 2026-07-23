/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#14291F',
          light: '#1D3A2B',
          dark: '#0D1B14',
        },
        brass: {
          DEFAULT: '#B98B4E',
          light: '#D2AC79',
          dark: '#8F6A38',
        },
        paper: '#F7F4EE',
        charcoal: '#242E29',
        sage: '#7E9686',
        success: '#3F7D58',
        warn: '#C08A2E',
        danger: '#B23A2E',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        sans: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(20,41,31,0.06), 0 4px 16px rgba(20,41,31,0.08)',
        cardHover: '0 8px 30px rgba(20,41,31,0.16)',
      },
      borderRadius: {
        card: '10px',
      },
    },
  },
  plugins: [],
};
