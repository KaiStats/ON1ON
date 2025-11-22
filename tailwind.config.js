/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        vegas: {
          neon: {
            pink: '#FF006E',
            cyan: '#00D9FF',
            green: '#00FF88',
            purple: '#B537F2',
            gold: '#FFD700',
            orange: '#FF6B35',
          },
          dark: {
            deepest: '#0a0a0a',
            deeper: '#0f0f1e',
            deep: '#1a1a2e',
            mid: '#2d2d44',
          }
        }
      },
      backgroundImage: {
        'vegas-gradient': 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #0a0a0a 100%)',
        'neon-glow': 'radial-gradient(circle at center, rgba(0, 255, 136, 0.1) 0%, transparent 70%)',
        'card-gradient': 'linear-gradient(135deg, #1a1a2e 0%, #0f0f1e 100%)',
      },
      boxShadow: {
        'neon-cyan': '0 0 20px rgba(0, 217, 255, 0.3), 0 0 40px rgba(0, 217, 255, 0.1)',
        'neon-green': '0 0 20px rgba(0, 255, 136, 0.3), 0 0 40px rgba(0, 255, 136, 0.1)',
        'neon-pink': '0 0 20px rgba(255, 0, 110, 0.3), 0 0 40px rgba(255, 0, 110, 0.1)',
        'neon-purple': '0 0 20px rgba(181, 55, 242, 0.3), 0 0 40px rgba(181, 55, 242, 0.1)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 20px rgba(0, 255, 136, 0.3)' },
          '100%': { boxShadow: '0 0 40px rgba(0, 217, 255, 0.5)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        }
      }
    },
  },
  plugins: [],
};
