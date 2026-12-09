import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#FAFAF8',
        surface: '#FFFFFF',
        border: '#E8E6E0',
        accent: '#4A6741',
        'accent-light': '#EBF0E9',
        'text-primary': '#1A1916',
        'text-secondary': '#6B6860',
        'text-muted': '#9B9890',
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
      },
      boxShadow: {
        card: '0 2px 16px 0 rgba(26,25,22,0.08)',
        'card-hover': '0 4px 24px 0 rgba(26,25,22,0.12)',
      },
    },
  },
  plugins: [],
};

export default config;
