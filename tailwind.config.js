/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{html,js,ts,jsx,tsx}",
    "./src/popup/index.html",
    "./src/options/index.html"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        leetcode: {
          easy: '#00b8a3',
          medium: '#ffc01e',
          hard: '#ff375f',
          dark: '#1e1e1e',
          card: '#282828',
          accent: '#ffa116'
        }
      }
    },
  },
  plugins: [],
}
