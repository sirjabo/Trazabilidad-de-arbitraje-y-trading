/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0e1117',
        bg1: '#131720',
        bg2: '#181d28',
        bg3: '#1e2535',
        border: '#252d3d',
        up: '#26a69a',
        dn: '#ef5350',
        warn: '#f5a623',
        accent: '#2962ff',
        text: '#d1d8e8',
        text2: '#8a96aa',
        text3: '#4a5468',
      },
      fontFamily: {
        sans: ['IBM Plex Sans', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
