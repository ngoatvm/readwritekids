/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Andika: designed for early readers, single-storey "a".
        sans: ['Andika', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Primary: friendly royal blue (buttons, links, focus).
        primary: {
          50: '#eef3ff',
          100: '#dbe6ff',
          200: '#b8ccff',
          300: '#89a8f5',
          400: '#5a80ea',
          500: '#3563e0',
          600: '#1f4fd8',
          700: '#1a42b8',
          800: '#14338f',
          900: '#0e2467',
        },
        // Accent: deep blue for headings.
        accent: {
          600: '#14338f',
          700: '#102a77',
        },
        // Teal and green for learning and success states.
        teal: { 500: '#0e9f94', 600: '#0b8279' },
        success: { 50: '#effaf3', 500: '#2f9e5f', 600: '#278050' },
        // Yellow accent for highlights and hints.
        sun: { 400: '#ffc933', 500: '#f5b800' },
        // Soft backgrounds.
        cream: '#fff8e7',
        sky: '#e6f4ff',
        // Text.
        ink: { DEFAULT: '#17224d', soft: '#4b5784' },
        // Errors and destructive actions.
        danger: { 600: '#b3261e', 700: '#8f1d17' },
      },
      borderRadius: {
        card: '24px',
      },
      boxShadow: {
        card: '0 6px 0 rgba(20, 51, 143, 0.15)',
      },
      keyframes: {
        glow: {
          from: { boxShadow: '0 0 0 0 rgba(255, 201, 51, 0.9)' },
          to: { boxShadow: '0 0 0 14px rgba(255, 201, 51, 0)' },
        },
        shake: {
          '25%': { transform: 'translateX(-6px)' },
          '75%': { transform: 'translateX(6px)' },
        },
        pop: {
          from: { transform: 'scale(0.4)', opacity: '0' },
          to: { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        glow: 'glow 1s ease-in-out infinite alternate',
        shake: 'shake 0.4s',
        pop: 'pop 0.6s ease-out',
      },
    },
  },
  plugins: [],
};
