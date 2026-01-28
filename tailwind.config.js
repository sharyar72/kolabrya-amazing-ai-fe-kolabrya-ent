/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html", // Include this if applicable
],
  theme: {
    extend: {},
    fontFamily:{
      'sans':['Inter','sans-serif'],
      'ibm': ['"IBM Plex Sans"', 'sans-serif'],
    }
  },
  plugins: [],
}

