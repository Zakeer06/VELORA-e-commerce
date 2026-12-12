/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "-apple-system", "sans-serif"],
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
      },
      colors: {
        velora: {
          ink: "#111111",
          stone: "#F6F5F2",
          sand: "#EAE6DF",
          accent: "#9A7B4F",
          accentDark: "#7C6038",
          muted: "#6B6B6B",
        },
      },
      letterSpacing: {
        widest: "0.22em",
      },
    },
  },
  plugins: [],
};
