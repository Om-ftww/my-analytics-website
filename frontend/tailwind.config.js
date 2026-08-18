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
        brand: {
          50:  '#f7ffe0',
          100: '#edffa0',
          200: '#d9f53a',
          300: '#c6e400',
          400: '#b8d400',
          500: '#a3bc00',
          600: '#8ba200',
          700: '#6d7f00',
          800: '#4f5c00',
          900: '#303800',
        },
        panel: {
          dark:    '#111213',
          card:    '#1a1b1e',
          card2:   '#222327',
          border:  '#2d2f36',
          hover:   '#252830',
        },
        accent: {
          lime:   '#b8d400',
          green:  '#2d7d32',
          teal:   '#006064',
          dark:   '#1c3a00',
        },
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card:       'var(--card)',
        'card-foreground': 'var(--card-foreground)',
        border: 'var(--border)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
        display: ['Outfit', 'Inter', 'sans-serif'],
      },
      animation: {
        'fade-in':    'fadeIn 0.4s ease-out',
        'slide-up':   'slideUp 0.45s ease-out',
        'pulse-lime': 'pulseLime 2s ease-in-out infinite',
        'glow-text':  'glowText 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseLime: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.6' },
        },
        glowText: {
          '0%, 100%': { textShadow: '0 0 6px rgba(184,212,0,0.4)' },
          '50%':      { textShadow: '0 0 20px rgba(184,212,0,0.8)' },
        },
      },
      boxShadow: {
        'lime-glow': '0 0 20px rgba(184,212,0,0.25)',
        'lime-glow-lg': '0 0 40px rgba(184,212,0,0.35)',
        'card-dark': '0 4px 24px rgba(0,0,0,0.5)',
        'card-dark-lg': '0 8px 48px rgba(0,0,0,0.7)',
      },
    },
  },
  plugins: [],
}
