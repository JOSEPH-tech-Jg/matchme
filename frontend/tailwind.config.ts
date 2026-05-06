import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      boxShadow: {
        romantic: '0 10px 40px rgba(217, 70, 166, 0.45), 0 0 6px rgba(254, 202, 202, 0.4)',
      },
    },
  },
  plugins: [],
};

export default config;
