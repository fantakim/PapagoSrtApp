import type { Config } from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        border: 'hsl(220 16% 84%)',
        input: 'hsl(220 16% 84%)',
        ring: 'hsl(215 32% 46%)',
        background: 'hsl(210 20% 96%)',
        foreground: 'hsl(222 20% 20%)',
        primary: {
          DEFAULT: 'hsl(216 28% 36%)',
          foreground: 'hsl(210 40% 98%)',
        },
        secondary: {
          DEFAULT: 'hsl(210 22% 92%)',
          foreground: 'hsl(222 20% 24%)',
        },
        muted: {
          DEFAULT: 'hsl(210 22% 92%)',
          foreground: 'hsl(215 12% 42%)',
        },
        accent: {
          DEFAULT: 'hsl(210 22% 92%)',
          foreground: 'hsl(222 20% 24%)',
        },
        destructive: {
          DEFAULT: 'hsl(0 45% 48%)',
          foreground: 'hsl(210 40% 98%)',
        },
        card: {
          DEFAULT: 'hsl(0 0% 100%)',
          foreground: 'hsl(222 20% 20%)',
        },
      },
      borderRadius: {
        lg: '0.75rem',
        md: '0.5rem',
        sm: '0.375rem',
      },
    },
  },
  plugins: [],
} satisfies Config;
