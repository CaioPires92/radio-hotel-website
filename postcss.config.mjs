export default {
  plugins: {
    '@tailwindcss/postcss': {},
    // Tem de vir depois do Tailwind: adapta as cores para o Chrome 109 (Windows 7)
    './scripts/postcss-chrome109.cjs': {},
  },
}
