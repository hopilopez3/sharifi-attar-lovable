/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        emeraldVelvet: {
          950: '#040a08',
          900: '#071510',
          800: '#0d231b',
          700: '#123025',
        },
        gold: {
          DEFAULT: '#d8b05b',
          hi: '#f7df9f',
          lo: '#8c6520',
        },
        ivory: {
          DEFAULT: '#f7f1e5',
          soft: '#d6cebe',
          cream: '#f6efe2',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Hind Siliguri"', '"Noto Sans Bengali"', 'Didot', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Hind Siliguri"', '"Noto Sans Bengali"', '"Avenir Next"', 'system-ui', 'sans-serif'],
        bn: ['"Hind Siliguri"', '"Noto Sans Bengali"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
