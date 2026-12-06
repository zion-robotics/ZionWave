import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

function Demo() {
  const [clean, setClean] = useState(false);
  const { noisy, tidy } = useMemo(() => {
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
    const n: string[] = [], t: string[] = [];
    for (let x = 0; x <= 600; x += 3) {
      const env = Math.max(0, Math.sin(x / 38) * Math.sin(x / 11)) * 60 * (x > 90 && x < 520 ? 1 : 0.05);
      n.push(`${x},${100 + env * (rnd() > 0 ? 1 : -1) * 0.8 + rnd() * 46}`);
      t.push(`${x},${100 - env * Math.sin(x / 2.3) * 0.9}`);
    }
    return { noisy: n.join(" "), tidy: t.join(" ") };
  }, []);
  return (
    <div className="panel">
      <svg viewBox="0 0 600 200" width="100%" role="img" aria-label={clean ? "Clean waveform" : "Noisy waveform"}>
        <polyline points={clean ? tidy : noisy} fill="none" stroke={clean ? "#0f766e" : "#8a97a3"} strokeWidth="1.5" />
      </svg>
      <div className="flex gap-2" style={{ marginTop: 12 }}>
        <button className={"btn" + (!clean ? " primary" : "")} onClick={() => setClean(false)} aria-pressed={!clean}>Before</button>
        <button className={"btn" + (clean ? " primary" : "")} onClick={() => setClean(true)} aria-pressed={clean}>After</button>
      </div>
    </div>
  );
}

const features = [
  ["Clean while you record", "Switch on noise reduction before you press record. Your raw take is always saved too."],
  ["Fix files you already have", "Import WAV, MP3 or M4A and reduce hiss, hum and room noise with one strength slider."],
  ["Hear the difference", "Flip between the original and the cleaned version while the audio plays."],
  ["Trim, fade, export", "Cut the ends, add fades, and download a WAV file."]
];
const steps = [
  ["Record or import", "Press record, or drop in a file."],
  ["Set the strength", "Start at the default and adjust until it sounds natural."],
  ["Export", "Download your cleaned audio."]
];
const faqs = [
  ["Does my audio get uploaded?", "No. Recording, cleanup and export all run in your browser. Projects are stored on your device."],
  ["Can I use it offline?", "Yes. Install ZionWave from your browser menu and it keeps working without a connection."],
  ["Can it separate vocals from instruments?", "Not yet. Stem separation is planned for a later version."],
  ["Why does strong noise reduction sound robotic?", "Removing too much can also remove parts of the voice. Lower the strength if it sounds thin."]
];

export default function Landing() {
  return (
    <>
      <header className="wrap flex items-center justify-between" style={{ minHeight: 72 }}>
        <h3>ZionWave</h3>
        <Link className="btn" to="/dashboard">Open app</Link>
      </header>

      <section className="wrap" style={{ padding: "48px 20px 40px" }}>
        <div className="grid gap-10 md:grid-cols-2 items-center">
          <div className="grid gap-6">
            <h1 style={{ fontSize: "clamp(40px, 7vw, 68px)", fontWeight: 700 }}>Record it once. Hear it clean.</h1>
            <p className="muted" style={{ fontSize: 18, maxWidth: 480 }}>
              ZionWave removes background noise while you record and from files you import. Everything stays on your device.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link className="btn primary" to="/studio">Start recording</Link>
              <Link className="btn" to="/dashboard">Import a file</Link>
            </div>
          </div>
          <Demo />
        </div>
      </section>

      <section className="wrap" style={{ padding: "40px 20px" }}>
        <h2 style={{ fontSize: 32, marginBottom: 20 }}>What you can do</h2>
        <div style={{ borderTop: "1px solid var(--line)" }}>
          {features.map(([t, d]) => (
            <div key={t} className="grid md:grid-cols-3 gap-2" style={{ padding: "18px 0", borderBottom: "1px solid var(--line)" }}>
              <h3 style={{ fontSize: 20 }}>{t}</h3>
              <p className="muted md:col-span-2">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ background: "var(--ink)", color: "var(--paper)", padding: "56px 0" }}>
        <div className="wrap grid gap-3">
          <h2 style={{ fontSize: 34 }}>Your audio never leaves your device.</h2>
          <p style={{ maxWidth: 620, opacity: 0.85 }}>There is no upload and no account. Recordings are processed in your browser and saved in its local storage. Clear them any time in Settings.</p>
        </div>
      </section>

      <section className="wrap" style={{ padding: "48px 20px" }}>
        <h2 style={{ fontSize: 32, marginBottom: 20 }}>How it works</h2>
        <ol className="grid md:grid-cols-3 gap-6" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {steps.map(([t, d], i) => (
            <li key={t}><h3 style={{ fontSize: 20 }}>{i + 1}. {t}</h3><p className="muted" style={{ marginTop: 6 }}>{d}</p></li>
          ))}
        </ol>
      </section>

      <section className="wrap" style={{ padding: "24px 20px 64px" }}>
        <h2 style={{ fontSize: 32, marginBottom: 16 }}>Questions</h2>
        {faqs.map(([q, a]) => (
          <details key={q} style={{ borderTop: "1px solid var(--line)", padding: "14px 0" }}>
            <summary style={{ cursor: "pointer", fontWeight: 600 }}>{q}</summary>
            <p className="muted" style={{ marginTop: 8 }}>{a}</p>
          </details>
        ))}
      </section>

      <footer className="wrap muted" style={{ padding: "24px 20px 40px", fontSize: 14, borderTop: "1px solid var(--line)" }}>
        ZionWave v0.1.0. Built to run in your browser.
      </footer>
    </>
  );
}
