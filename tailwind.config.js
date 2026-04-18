/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e0f7ff',
          100: '#b3ecff',
          200: '#80dfff',
          300: '#4dd2ff',
          400: '#26c8ff',
          500: '#00bfff',
          600: '#0099cc',
          700: '#007399',
          800: '#004d66',
          900: '#002633',
        },
        cyan: {
          50: '#e0fafa',
          100: '#b3f2f2',
          200: '#80eaea',
          300: '#4de2e2',
          400: '#26dcdc',
          500: '#00d4d4',
          600: '#00aaaa',
          700: '#008080',
          800: '#005555',
          900: '#002b2b',
        },
        dark: {
          900: '#0a0e1a',
          800: '#0d1426',
          700: '#111827',
          600: '#1a2235',
          500: '#1e2d40',
          400: '#243447',
        }
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-primary': 'linear-gradient(135deg, #0099cc 0%, #00d4d4 100%)',
        'gradient-hero': 'linear-gradient(135deg, #0d1426 0%, #111827 50%, #0a0e1a 100%)',
      },
      boxShadow: {
        'glow': '0 0 20px rgba(0, 191, 255, 0.3)',
        'glow-lg': '0 0 40px rgba(0, 191, 255, 0.4)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.3)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 3s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}


