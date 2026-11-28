/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F4F6FB',
        ink: '#142144',
        copy: '#354564',
        muted: '#596985',
        'on-accent': '#FFFFFF',
        surface: {
          card: '#FFFFFF',
          inset: '#F8FAFD',
          hover: '#EEF2FA',
          border: '#E0E6F1',
          muted: '#D9E2EF',
        },
        brand: {
          cyan: '#394BE8',
          blue: '#1866C2',
          emerald: '#08796B',
          amber: '#A35C0D',
          rose: '#C63256',
          purple: '#704AC5',
        },
      },
      fontFamily: {
        sans: ['DM Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 1px 2px rgb(20 33 68 / 4%)',
      },
    },
  },
  plugins: [],
};
