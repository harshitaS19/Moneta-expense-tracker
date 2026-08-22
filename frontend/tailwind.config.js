/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0a0e1a",
          card: "#111827",
          card2: "#161f32",
          border: "#1f2937",
        },
        accent: {
          blue: "#3b82f6",
          cyan: "#22d3ee",
          purple: "#8b5cf6",
          green: "#10b981",
          red: "#ef4444",
          yellow: "#f59e0b",
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(circle, var(--tw-gradient-stops))",
        "brand-gradient": "linear-gradient(135deg, #3b82f6 0%, #22d3ee 100%)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
