/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        clinical: {
          bg: '#EFF2F7',
          surface: '#FFFFFF',
          border: '#E2E8F0',
          ink: '#0F172A',
          muted: '#64748B',
          blue: '#0066FF',
          blueDark: '#0052CC',
          sky: '#38BDF8',
          rose: '#E11D48',
          emerald: '#059669',
          amber: '#D97706',
        },
        biotech: {
          50: '#F0F7FF',
          100: '#E0EFFF',
          200: '#BAE0FF',
          300: '#7CC4FA',
          400: '#38BDF8',
          500: '#0EA5E9',
          600: '#0066FF',
          700: '#0052CC',
          800: '#1E40AF',
          900: '#0F2850',
          accent: '#06B6D4',
          indigo: '#4F46E5',
          rose: '#E11D48',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'glass': '0 10px 30px -8px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
        'glass-hover': '0 18px 40px -10px rgba(0, 102, 255, 0.14), 0 4px 10px -2px rgba(15, 23, 42, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
        'glass-pill': '0 4px 14px -2px rgba(15, 23, 42, 0.07), inset 0 1px 1px rgba(255, 255, 255, 0.95)',
        'glass-primary': '0 10px 26px -4px rgba(0, 102, 255, 0.42), inset 0 1px 1px rgba(255, 255, 255, 0.55)',
      }
    },
  },
  plugins: [],
}
