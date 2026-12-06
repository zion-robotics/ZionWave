/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    fontSize: {
      sm: ["14px", { lineHeight: "1.5" }],
      base: ["16px", { lineHeight: "1.6" }],
      lg: ["20px", { lineHeight: "1.35" }],
      xl: ["28px", { lineHeight: "1.15" }],
      "2xl": ["40px", { lineHeight: "1.05" }],
      "3xl": ["64px", { lineHeight: "1" }]
    },
    extend: {
      colors: {
        paper: "var(--paper)",
        surface: "var(--surface)",
        ink: "var(--ink)",
        soft: "var(--soft)",
        tide: "var(--tide)",
        "on-tide": "var(--on-tide)",
        "tide-wash": "var(--tide-wash)",
        mist: "var(--mist)",
        line: "var(--line)",
        rec: "var(--rec)",
        "rec-wash": "var(--rec-wash)",
        amber: "var(--amber)",
        "amber-wash": "var(--amber-wash)",
        band: "var(--band)",
        "on-band": "var(--on-band)"
      },
      fontFamily: {
        display: ["Bricolage Grotesque", "system-ui", "sans-serif"],
        body: ["Public Sans", "system-ui", "sans-serif"]
      },
      borderRadius: { control: "8px", panel: "14px" },
      boxShadow: { soft: "0 12px 32px -16px rgb(18 32 46 / 0.28)" },
      maxWidth: { prose: "68ch", wrap: "1200px" },
      spacing: { tabbar: "64px" }
    }
  },
  plugins: []
};
