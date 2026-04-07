/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito', 'system-ui', 'sans-serif'],
      },
      colors: {
        lego: {
          red: '#E3000B',
          yellow: '#FFED00',
          blue: '#0055BF',
          green: '#237841',
          orange: '#FE8A18',
          black: '#1B1B1B',
          white: '#FFFFFF',
          cream: '#F8F4E3',
          'light-gray': '#F0EDE1',
        },
      },
      borderRadius: {
        'lego': '16px',
      },
      boxShadow: {
        'lego': '0 4px 0 0 rgba(0,0,0,0.15)',
        'lego-lg': '0 6px 0 0 rgba(0,0,0,0.15)',
        'lego-pressed': '0 2px 0 0 rgba(0,0,0,0.15)',
        'lego-card': '0 4px 0 0 rgba(0,0,0,0.08), 0 2px 8px 0 rgba(0,0,0,0.06)',
      },
    },
  },
  plugins: [],
}
