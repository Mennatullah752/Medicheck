/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        'dark-bg': '#07070a',
        'dark-card': '#0f111a',
        'dark-border': 'rgba(255, 255, 255, 0.05)',
        'dark-hover': 'rgba(255, 255, 255, 0.08)',
        'med-red': '#ef4444',
        'med-redGlow': 'rgba(239, 68, 68, 0.15)',
        'med-teal': '#06b6d4',
        'med-tealGlow': 'rgba(6, 182, 212, 0.15)',
        'med-green': '#10b981',
        'med-yellow': '#f59e0b',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%': { boxShadow: '0 0 5px rgba(239, 68, 68, 0.2), 0 0 10px rgba(239, 68, 68, 0.1)' },
          '100%': { boxShadow: '0 0 15px rgba(239, 68, 68, 0.6), 0 0 25px rgba(239, 68, 68, 0.3)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
