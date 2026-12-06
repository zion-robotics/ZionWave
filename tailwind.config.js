/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "var(--paper)", ink: "var(--ink)", tide: "var(--tide)",
        mist: "var(--mist)", line: "var(--line)", rec: "var(--rec)", amber: "var(--amber)"
      },
      fontFamily: { display: ["Bricolage Grotesque", "system-ui", "sans-serif"], body: ["Public Sans", "system-ui", "sans-serif"] }
    }
  },
  plugins: []
};
