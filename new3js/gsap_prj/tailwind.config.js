/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        font1: ["font1", "sans-serif"],
        font2: ["font2", "sans-serif"],
      },
    },
  },
  plugins: [],
}
