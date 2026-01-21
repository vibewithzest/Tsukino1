// UnoCSS Configuration - Wa-Modern Design System
import { defineConfig, presetUno, presetIcons, presetTypography } from 'unocss'

export default defineConfig({
  presets: [
    presetUno(),
    presetIcons({
      scale: 1.2,
      cdn: 'https://esm.sh/'
    }),
    presetTypography(),
  ],
  theme: {
    colors: {
      // Sumi Ink Palette (Wa-Modern)
      bg: {
        primary: '#0d0d0d',
        secondary: '#1a1a1a',
        elevated: '#242424',
      },
      accent: {
        DEFAULT: '#c41e3a',
        soft: '#8b1a2b',
        hover: '#e02547',
      },
      text: {
        DEFAULT: '#f5f0e6',
        muted: '#8a8578',
      },
      border: '#2a2a2a',
    },
    fontFamily: {
      sans: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
    },
  },
  shortcuts: {
    // Glass card effect
    'card': 'bg-bg-elevated border border-border rounded-xl transition-all duration-200',
    'card-hover': 'hover:border-accent/30 hover:shadow-lg hover:shadow-accent/5 hover:scale-[1.02]',
    // Buttons
    'btn': 'px-4 py-2 rounded-lg font-medium transition-all duration-200',
    'btn-primary': 'btn bg-accent text-white hover:bg-accent-hover',
    'btn-ghost': 'btn bg-transparent text-text hover:bg-white/5',
    // Layout
    'container-page': 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
    // Typography
    'title-hero': 'text-4xl sm:text-5xl lg:text-6xl font-bold text-text',
    'title-section': 'text-2xl sm:text-3xl font-bold text-text',
    'text-body': 'text-base text-text-muted leading-relaxed',
  },
  rules: [
    // Custom ink-wash gradient
    ['bg-ink-wash', { background: 'radial-gradient(ellipse at top, #1a1a1a 0%, #0d0d0d 100%)' }],
    // Smooth entry animation
    ['animate-fade-in', { animation: 'fadeIn 0.3s ease-out forwards' }],
  ],
  preflights: [
    {
      getCSS: () => `
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `
    }
  ],
})
