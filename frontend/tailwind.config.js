/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F8F3EA',
        sand: '#EDE1D0',
        caramel: '#B98255',
        cocoa: '#5B3A29',
        espresso: '#38251D',
        leaf: '#71805A'
      },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui'] }
    }
  },
  plugins: []
}
