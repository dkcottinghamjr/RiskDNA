import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: '#1B2A4A',
        teal: {
          DEFAULT: '#0D7377',
          50: '#e6f5f5',
          100: '#b3e0e2',
          200: '#80cbce',
          300: '#4db7ba',
          400: '#26a3a7',
          500: '#0D7377',
          600: '#0a5c60',
          700: '#084549',
          800: '#052e30',
          900: '#021718',
        },
        sand: '#E8E0D0',
        'off-white': '#F9F7F4',
      },
      fontFamily: {
        display: ['var(--font-cormorant)', 'serif'],
        sans: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
