/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  safelist: [
    'w-20',
    'h-20',
    'w-8',
    'h-8',
    'w-10',
    'h-10',
    'w-12',
    'h-12',
    'grid-cols-6',
    'gap-4',
    'border-2',
    'border-gray-300',
    'border-blue-500',
    'hover:border-gray-400'
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        doctor: {
          blue: '#E8F4FD',
          alice: '#F0F8FF',
          beige: '#F5F5DC',
          cornsilk: '#FFF8DC',
          honeydew: '#F0FFF0',
          lavender: '#FFF0F5',
          oldlace: '#FDF5E6',
          ghost: '#F8F8FF',
          lightgray: '#FAFAFA',
          whitesmoke: '#F5F5F5',
          problue: '#F7F9FC',
          slate: '#F0F2F5',
          steel: '#F5F7FA',
          navy: '#F0F4F8',
          purple: '#F5F0F8',
          tan: '#F8F5F0',
          mint: '#F0F8F0',
          rose: '#F8F0F0',
          lightlavender: '#F0F0F8',
          cream: '#F8F8F0',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Manrope', 'monospace'],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'bounce-gentle': 'bounceGentle 0.6s ease-in-out',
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
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
      },
    },
  },
  plugins: [],
} 