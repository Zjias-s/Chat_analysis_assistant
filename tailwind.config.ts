import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))'
      },
      boxShadow: {
        soft: '0 18px 60px rgba(15, 23, 42, 0.08)'
      },
      animation: {
        'fade-in': 'fadeIn .3s ease-out',
        'slide-up': 'slideUp .5s ease-out',
        'highlight-in': 'highlightIn .28s ease-out both',
        'annotation-open': 'annotationOpen .2s ease-out',
        'toast-in': 'toastIn 2s ease-in-out both',
        shimmer: 'shimmer 1.6s infinite linear',
        flash: 'flash 2s ease-in-out'
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        highlightIn: { from: { opacity: '0', transform: 'translateY(4px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        annotationOpen: { from: { opacity: '0', maxHeight: '0', transform: 'translateY(-4px)' }, to: { opacity: '1', maxHeight: '160px', transform: 'translateY(0)' } },
        toastIn: { '0%': { opacity: '0', transform: 'translate(-50%, -100%)' }, '12%,88%': { opacity: '1', transform: 'translate(-50%, 0)' }, '100%': { opacity: '0', transform: 'translate(-50%, -100%)' } },
        shimmer: { from: { backgroundPosition: '-200% 0' }, to: { backgroundPosition: '200% 0' } },
        flash: { '0%,100%': { boxShadow: '0 0 0 rgba(99,102,241,0)' }, '40%': { boxShadow: '0 0 0 8px rgba(99,102,241,.3)' } }
      }
    }
  },
  plugins: [require('tailwindcss-animate')]
};

export default config;
