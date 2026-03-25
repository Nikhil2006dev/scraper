/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#BFF549",
        accent: "#BFF549",
        background: "#0D0D0D",
        surface: "#1A1A1A",
        surfaceHover: "#2A2A2A",
        textPrimary: "#FFFFFF",
        textSecondary: "#A0A0A0",
        textInverted: "#0D0D0D",
        link: "#0000EE",
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['Aspekta', 'Inter', 'sans-serif'],
        mono: ['Geist Mono', 'monospace'],
      },
      borderRadius: {
        none: '0px',
        sm: '0px',
        DEFAULT: '0px',
        md: '0px',
        lg: '0px',
        xl: '0px',
        '2xl': '0px',
        '3xl': '0px',
        full: '9999px',
      }
    },
  },
  plugins: [],
}
