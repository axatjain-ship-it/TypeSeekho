
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],

  theme: {
    extend: {
      colors: {
        ink: 'var(--color-ink)',
        'ink-soft': 'var(--color-ink-soft)',
        paper: 'var(--color-paper)',
        surface: 'var(--color-surface)',
        'surface-tint': 'var(--color-surface-tint)',
        border: 'var(--color-border)',

        primary: 'var(--color-primary)',
        'primary-hover': 'var(--color-primary-hover)',
        accent: 'var(--color-accent)',

        success: 'var(--color-success)',
        warning: 'var(--color-warning)',
        error: 'var(--color-error)',
        info: 'var(--color-info)',

        'finger-left-pinky': 'var(--finger-left-pinky)',
        'finger-left-ring': 'var(--finger-left-ring)',
        'finger-left-middle': 'var(--finger-left-middle)',
        'finger-left-index': 'var(--finger-left-index)',
        'finger-right-index': 'var(--finger-right-index)',
        'finger-right-middle': 'var(--finger-right-middle)',
        'finger-right-ring': 'var(--finger-right-ring)',
        'finger-right-pinky': 'var(--finger-right-pinky)',
      },

      spacing: {
        1: 'var(--space-1)',
        2: 'var(--space-2)',
        3: 'var(--space-3)',
        4: 'var(--space-4)',
        5: 'var(--space-5)',
        6: 'var(--space-6)',
        7: 'var(--space-7)',
        8: 'var(--space-8)',
        9: 'var(--space-9)',
        10: 'var(--space-10)',
        11: 'var(--space-11)',
        12: 'var(--space-12)',
        13: 'var(--space-13)',
        14: 'var(--space-14)',
        15: 'var(--space-15)',
        16: 'var(--space-16)',
        17: 'var(--space-17)',
        18: 'var(--space-18)',
        19: 'var(--space-19)',
        20: 'var(--space-20)',
        21: 'var(--space-21)',
        22: 'var(--space-22)',
        23: 'var(--space-23)',
        24: 'var(--space-24)',
      },

      borderRadius: {
        control: 'var(--radius-control)',
        card: 'var(--radius-card)',
        feature: 'var(--radius-feature)',
        panel: 'var(--radius-card)',
      },

      fontFamily: {
        display: ['var(--font-display)'],
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
      },
    },
  },

  plugins: [],
};
