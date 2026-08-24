/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        purple: {
          DEFAULT: '#9B7EDE',
          light: '#B79CE8',
          dark: '#7C5FC4',
        },
        bg: {
          DEFAULT: '#121014',
          surface: '#1E1B24',
          border: '#2E2A38',
        },
        text: {
          primary: '#F5F3F7',
          muted: '#A8A2B5',
        },
        status: {
          success: '#6FCF97',
          warning: '#E8B86D',
          danger: '#E08585',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        sans: ['var(--font-sans)', 'sans-serif'],
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
