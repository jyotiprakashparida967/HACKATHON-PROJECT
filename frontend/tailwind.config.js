/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', '"Inter"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        lab: {
          bg: '#090E17',
          surface: '#101927',
          panel: '#142132',
          lime: '#B6F36A',
          mint: '#67D8CB',
          amber: '#F2A65A',
          ink: '#F4F5F1',
          muted: '#A4B1C0',
        },
      },
      boxShadow: {
        'lab-lime': '0 0 28px -10px rgba(182, 243, 106, 0.35)',
        'lab-mint': '0 0 28px -10px rgba(103, 216, 203, 0.28)',
        'lab-amber': '0 0 26px -10px rgba(242, 166, 90, 0.32)',
        card: '0 1px 2px rgba(2, 6, 23, 0.06), 0 8px 24px -12px rgba(2, 6, 23, 0.14)',
        'card-dark':
          'inset 0 1px 0 0 rgba(255, 255, 255, 0.05), 0 12px 32px -16px rgba(0, 0, 0, 0.72)',
      },
      backgroundImage: {
        'radial-lab':
          'radial-gradient(ellipse 75% 50% at 50% -15%, rgba(103, 216, 203, 0.12), rgba(182, 243, 106, 0.05) 45%, transparent 75%)',
      },
    },
  },
  plugins: [],
};
