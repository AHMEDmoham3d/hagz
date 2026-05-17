

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Clash Display'", "sans-serif"],
        body: ["'Cabinet Grotesk'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        cream: {
          50: "#FEFCF8",
          100: "#FDF8F0",
          200: "#FAF0DC",
        },
        ink: {
          900: "#0A0A0F",
          800: "#111118",
          700: "#1A1A24",
          600: "#252530",
        },
        accent: {
          primary: "#E8FF47",
          secondary: "#FF6B35",
          blue: "#4ECDC4",
        },
        border: "#E2DDD4",
      },
    },
  },
  plugins: [],
};