import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
    '../../packages/ui-components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Gaza Action brand colors
        brand: {
          50: '#fef7f0',
          100: '#fdede3',
          200: '#fad9c1',
          300: '#f6bc8d',
          400: '#f19455',
          500: '#ed752d',    // Primary orange
          600: '#e05d1a',
          700: '#c14615',
          800: '#9b3817',
          900: '#7d3016',
          950: '#421309',
        },
        // Semantic colors
        success: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
        },
        warning: {
          50: '#fffbeb',
          100: '#fef3c7',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
        },
        danger: {
          50: '#fef2f2',
          100: '#fee2e2',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
        },
        info: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
      },
      fontFamily: {
        sans: [
          'var(--font-sans)',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
        arabic: [
          'var(--font-arabic)',
          'Noto Naskh Arabic',
          'Noto Sans Arabic',
          'system-ui',
        ],
        farsi: [
          'var(--font-farsi)',
          'Vazirmatn',
          'Noto Sans Arabic',
          'system-ui',
        ],
        urdu: [
          'var(--font-urdu)',
          'Noto Nastaliq Urdu',
          'Noto Sans Arabic',
          'system-ui',
        ],
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'Liberation Mono',
          'Courier New',
          'monospace',
        ],
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        'inner-lg': 'inset 0 2px 4px 0 rgb(0 0 0 / 0.1)',
        'focus': '0 0 0 3px rgb(237 117 45 / 0.4)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'pulse-soft': 'pulseSoft 2s infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
      },
      transitionDuration: {
        '0': '0ms',
        '2000': '2000ms',
      },
      zIndex: {
        '60': '60',
        '70': '70',
        '80': '80',
        '90': '90',
        '100': '100',
      },
    },
  },
  plugins: [
    // RTL support plugin
    plugin(function ({ addVariant, e }) {
      addVariant('rtl', ({ modifySelectors, separator }) => {
        modifySelectors(({ className }) => {
          return `[dir="rtl"] .${e(`rtl${separator}${className}`)}`;
        });
      });
      addVariant('ltr', ({ modifySelectors, separator }) => {
        modifySelectors(({ className }) => {
          return `[dir="ltr"] .${e(`ltr${separator}${className}`)}`;
        });
      });
    }),
    // Focus visible plugin
    plugin(function ({ addVariant }) {
      addVariant('focus-visible', '&:focus-visible');
    }),
  ],
  safelist: [
    // Safelist RTL/LTR variants
    { pattern: /rtl:/ },
    { pattern: /ltr:/ },
    // Safelist dynamic classes
    { pattern: /bg-brand-/ },
    { pattern: /text-brand-/ },
    { pattern: /border-brand-/ },
    { pattern: /bg-success-/ },
    { pattern: /bg-warning-/ },
    { pattern: /bg-danger-/ },
    { pattern: /bg-info-/ },
  ],
};

export default config;