/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fff4ef',
          100: '#ffe4d4',
          200: '#ffc5a8',
          300: '#ff9d72',
          400: '#ff6b35',
          500: '#f5490f',
          600: '#e63005',
          700: '#bf2207',
          DEFAULT: '#FF6B35',
        },
        secondary: {
          DEFAULT: '#2D6A4F',
          50: '#edfaf4',
        },
        background: '#FAFAF7',
        surface: '#FFFFFF',
        'border-color': '#E8E4DF',
        muted: '#F4F1ED',
        'text-secondary': '#6B6560',
        'text-muted': '#767068',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        typing: 'typing 1.4s infinite',
        'widget-pop': 'widgetPop 0.22s ease-out',
        'fab-pulse': 'fabPulse 2.5s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        typing: {
          '0%, 60%, 100%': { transform: 'translateY(0)' },
          '30%': { transform: 'translateY(-6px)' },
        },
        widgetPop: {
          '0%': { opacity: '0', transform: 'scale(0.92) translateY(10px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        fabPulse: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(255,107,53,0.35)' },
          '50%': { boxShadow: '0 0 0 8px rgba(255,107,53,0)' },
        },
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.12), 0 2px 4px rgba(0,0,0,0.06)',
      },
    },
  },
  plugins: [],
};

