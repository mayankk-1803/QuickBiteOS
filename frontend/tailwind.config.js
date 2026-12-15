/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/views/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-plus-jakarta)', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        oat: '#F7F4EF',
        alabaster: '#FFFFFF',
        espresso: '#1C1613',
        terracotta: '#C86D3B',
        sage: {
          DEFAULT: '#166534',
          soft: '#DCFCE7',
        },
        warmborder: '#E7E2D8',
        obsidian: '#111315',
        smoked: '#191C1F',
        cream: '#F5F2EB',
      },
    },
  },
  plugins: [],
};
