
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./index.html"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Lato', 'sans-serif'],
        mono: ['Lato', 'sans-serif'], // Override mono to prevent typewriter look
      },
    },
  },
  plugins: [],
}
