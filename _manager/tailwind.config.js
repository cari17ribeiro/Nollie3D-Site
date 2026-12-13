/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      colors: {
        slate: { 850: '#151e2e', 950: '#020617' },
        primary: { 500: '#10b981', 600: '#059669' }
      }
    },
  },
  plugins: [],
}