/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          950: '#060911',
          900: '#090d16',
          850: '#0e1524',
          800: '#141d30',
          750: '#1a263d',
          700: '#23324d',
          600: '#344768'
        },
        gold: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309'
        }
      }
    },
  },
  plugins: [],
}
