/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: '#0b0f17',
          secondary: '#0f172a',
          tertiary: '#1e293b',
          elevated: '#172033',
        },
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          glow: '#6366f1',
        },
        schema: {
          string: '#38bdf8', // sky
          number: '#f59e0b', // amber
          integer: '#fbbf24', // yellow
          boolean: '#a855f7', // purple
          object: '#ec4899', // pink
          array: '#10b981', // emerald
          null: '#94a3b8', // slate
        },
        contract: {
          valid: '#10b981', // emerald
          breaking: '#f43f5e', // rose
          lenient: '#f59e0b', // amber
          unknown: '#64748b', // slate
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'glow-valid': '0 0 20px -3px rgba(16, 185, 129, 0.45)',
        'glow-breaking': '0 0 20px -3px rgba(244, 63, 94, 0.55)',
        'glow-lenient': '0 0 20px -3px rgba(245, 158, 11, 0.45)',
        'glow-brand': '0 0 20px -3px rgba(99, 102, 241, 0.45)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'flow-glow': 'flowGlow 2s linear infinite',
      },
      keyframes: {
        flowGlow: {
          '0%, 100%': { filter: 'drop-shadow(0 0 4px rgba(99, 102, 241, 0.6))' },
          '50%': { filter: 'drop-shadow(0 0 12px rgba(99, 102, 241, 0.9))' },
        }
      }
    },
  },
  plugins: [],
}
