/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      colors: {
        primary: '#5F4A8B',   
        secondary: '#FEFACD', 
      },
      fontSize: {
        xs: "clamp(0.75rem, 0.7rem + 0.25vw, 0.8rem)",
        sm: "clamp(0.875rem, 0.85rem + 0.15vw, 1rem)",
        base: "clamp(1rem, 0.95rem + 0.25vw, 1.125rem)",
        lg: "clamp(1.125rem, 1.05rem + 0.5vw, 1.35rem)",
        xl: "clamp(1.25rem, 1.15rem + 0.75vw, 1.75rem)",
        '2xl': "clamp(1.5rem, 1.3rem + 1vw, 2.25rem)",
        '3xl': "clamp(1.875rem, 1.5rem + 1.5vw, 3rem)",
        '4xl': "clamp(2.25rem, 1.8rem + 2vw, 4rem)",
      },
    },
  },
  plugins: [],
}