/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50:  "#f0f4f8",
          100: "#d9e2ec",
          700: "#1e3a5f",
          800: "#162d47",
          900: "#0d1f30",
        },
      },
    },
  },
  plugins: [],
};
