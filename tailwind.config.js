/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/**/*.{js,ts,jsx,tsx,html}'],
  theme: {
    extend: {
      colors: {
        satisfactory: {
          orange: '#ea580c',
          'orange-light': '#fb923c',
          'orange-dark': '#c2410c'
        }
      }
    }
  },
  plugins: []
}
