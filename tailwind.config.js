/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./*.html', './js/**/*.js'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: '#FAF7F2',
        surface: '#FFFFFF',
        ink: '#262422',
        accent: '#9C4A2F',
        error: '#B3261E',
        success: '#2E6B45',
        'dark-canvas': '#1C1A18',
        'dark-surface': '#282522',
        'dark-ink': '#F2EDE6',
        'dark-accent': '#E59A7C',
        'dark-error': '#FF9B94',
        'dark-success': '#86CFA0'
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'Arial', 'sans-serif']
      },
      fontSize: {
        h1: ['2rem', { lineHeight: '1.2' }],
        h2: ['1.625rem', { lineHeight: '1.25' }],
        h3: ['1.25rem', { lineHeight: '1.3' }],
        body: ['1rem', { lineHeight: '1.65' }]
      },
      maxWidth: {
        site: '76rem'
      },
      boxShadow: {
        soft: '0 18px 50px rgba(38, 36, 34, 0.08)'
      }
    }
  },
  plugins: []
};
