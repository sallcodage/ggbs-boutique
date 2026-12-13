/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    screens: { xs: '400px', sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1536px' },
    extend: {
      colors: {
        navy: { DEFAULT: '#10245F', 700: '#172B70' },
        brand: { orange: '#FF7900', gold: '#D9A441', cream: '#FFF9F4', ink: '#17213D' },
        wa: '#25A244',
      },
      fontFamily: {
        sans: ['Poppins', 'system-ui', 'sans-serif'],
        script: ['"Kaushan Script"', 'cursive'],
      },
      boxShadow: {
        card: '0 6px 22px -8px rgba(16,36,95,.18)',
        pill: '0 8px 28px -10px rgba(16,36,95,.25)',
      },
      keyframes: {
        fadeUp: { from: { opacity: 0, transform: 'translateY(24px)' }, to: { opacity: 1, transform: 'none' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        bump: { '0%,100%': { transform: 'scale(1)' }, '40%': { transform: 'scale(1.35)' } },
        wiggle: { '0%,100%': { transform: 'rotate(0)' }, '25%': { transform: 'rotate(-6deg)' }, '75%': { transform: 'rotate(6deg)' } },
        pulseRing: { '0%': { boxShadow: '0 0 0 0 rgba(37,162,68,.55)' }, '100%': { boxShadow: '0 0 0 16px rgba(37,162,68,0)' } },
        kenburns: { from: { transform: 'scale(1)' }, to: { transform: 'scale(1.08)' } },
        shine: { '0%': { transform: 'translateX(-120%) skewX(-20deg)' }, '100%': { transform: 'translateX(220%) skewX(-20deg)' } },
        twinkle: { '0%,100%': { opacity: .2, transform: 'scale(.6)' }, '50%': { opacity: 1, transform: 'scale(1)' } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        slideIn: { from: { transform: 'translateX(-100%)' }, to: { transform: 'none' } },
      },
      animation: {
        fadeUp: 'fadeUp .7s cubic-bezier(.2,.7,.2,1) both',
        float: 'float 4s ease-in-out infinite',
        bump: 'bump .45s ease',
        wiggle: 'wiggle 2.4s ease-in-out infinite',
        pulseRing: 'pulseRing 1.8s ease-out infinite',
        kenburns: 'kenburns 7s ease-out both',
        shine: 'shine 3.5s ease-in-out infinite',
        twinkle: 'twinkle 2.2s ease-in-out infinite',
        marquee: 'marquee 22s linear infinite',
        slideIn: 'slideIn .3s ease-out both',
      },
    },
  },
  plugins: [],
}
