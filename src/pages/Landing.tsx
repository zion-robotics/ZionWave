import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Download, FileAudio, Lock, Mic, Plus, SlidersHorizontal } from "lucide-react";
import { ButtonLink } from "../components/ui/Button";
import { Segmented } from "../components/ui/Segmented";
import { SkipLink, Wordmark } from "../components/AppShell";

const BARS = 88;

function useDemoShapes() {
  return useMemo(() => {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const noisy: number[] = [], clean: number[] = [];
    for (let i = 0; i < BARS; i++) {
      const x = i / BARS;
      const words = Math.max(0, Math.sin(x * 19) * Math.sin(x * 6.3 + 0.4));
      const speech = x > 0.1 && x < 0.9 ? Math.pow(words, 0.7) * (0.55 + rnd() * 0.4) : 0;
      clean.push(Math.max(0.03, speech));
      noisy.push(Math.min(1, Math.max(speech, 0.22 + rnd() * 0.24) + (speech > 0 ? rnd() * 0.12 : 0)));
    }
    return { noisy, clean };
  }, []);
}

function Demo() {
  const [mode, setMode] = useState<"before" | "after">("before");
  const { noisy, clean } = useDemoShapes();
  const [amps, setAmps] = useState(noisy);
  const from = useRef(noisy);
  const raf = useRef(0);

  useEffect(() => {
    const target = mode === "after" ? clean : noisy;
    const start = from.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { from.current = target; setAmps(target); return; }
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 520);
      const e = 1 - Math.pow(1 - k, 3);
      const next = start.map((a, i) => a + (target[i] - a) * e);
      from.current = next;
      setAmps(next);
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [mode, noisy, clean]);

  const after = mode === "after";
  return (
    <figure className="flex flex-col gap-4 rounded-panel border border-line bg-surface p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <figcaption className="text-sm font-semibold text-soft">
          {after ? "After: room hiss removed" : "Before: voice under room hiss"}
        </figcaption>
        <Segmented
          label="Compare demo audio"
          value={mode}
          onChange={setMode}
          options={[{ value: "before", label: "Before" }, { value: "after", label: "After" }]}
        />
      </div>
      <svg viewBox={`0 0 ${BARS * 6} 200`} className="h-48 w-full md:h-64" preserveAspectRatio="none" role="img"
        aria-label={after ? "Waveform after cleanup: clear speech, silent gaps" : "Waveform before cleanup: speech buried in constant noise"}>
        <line x1="0" x2={BARS * 6} y1="100" y2="100" stroke="var(--line)" strokeWidth="1" />
        {amps.map((a, i) => {
          const h = Math.max(2, a * 188);
          return (
            <rect key={i} x={i * 6 + 1} y={100 - h / 2} width="3.5" height={h} rx="1.75"
              fill={after ? "var(--wave)" : a > 0.5 ? "var(--ink)" : "var(--soft)"}
              className="origin-center animate-[bar-rise_700ms_cubic-bezier(0.2,0.7,0.2,1)_both] [transform-box:fill-box]"
              style={{ animationDelay: `${i * 6}ms`, transition: "fill 300ms ease" }} />
          );
        })}
      </svg>
      <p className="text-sm text-soft">Illustration. Your own audio is processed the same way, on your device.</p>
    </figure>
  );
}

const features: [string, string][] = [
  ["Clean while you record", "Switch on noise reduction before you press record. Your raw take is always saved too."],
  ["Fix files you already have", "Import WAV, MP3 or M4A and reduce hiss, hum and room noise with one strength slider."],
  ["Hear the difference", "Flip between the original and the cleaned version while the audio plays."],
  ["Trim, fade, export", "Cut the ends, add fades, and download a WAV file."]
];
const steps = [
  { t: "Record or import", d: "Press record, or drop in a file.", icon: Mic },
  { t: "Set the strength", d: "Start at the default and adjust until it sounds natural.", icon: SlidersHorizontal },
  { t: "Export", d: "Download your cleaned audio.", icon: Download }
];
const faqs: [string, string][] = [
  ["Does my audio get uploaded?", "No. Recording, cleanup and export all run in your browser. Projects are stored on your device."],
  ["Can I use it offline?", "Yes. Install ZionWave from your browser menu and it keeps working without a connection."],
  ["Can it separate vocals from instruments?", "Not yet. Stem separation is planned for a later version."],
  ["Why does strong noise reduction sound robotic?", "Removing too much can also remove parts of the voice. Lower the strength if it sounds thin."]
];

function Hero() {
  return (
    <section aria-labelledby="hero-title" className="wrap grid items-center gap-10 py-12 md:py-20 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
      <div className="flex flex-col gap-6 animate-fade-up">
        <h1 id="hero-title" className="text-2xl md:text-3xl">Record it once. Hear it clean.</h1>
        <p className="max-w-[46ch] text-lg text-soft">
          ZionWave removes background noise while you record and from files you import. Everything stays on your device.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink to="/studio" variant="primary" size="lg" icon={<Mic size={18} aria-hidden="true" />}>Start recording</ButtonLink>
          <ButtonLink to="/dashboard" variant="secondary" size="lg" icon={<FileAudio size={18} aria-hidden="true" />}>Import a file</ButtonLink>
        </div>
      </div>
      <Demo />
    </section>
  );
}

function Capabilities() {
  return (
    <section aria-labelledby="cap-title" className="wrap py-12 md:py-16">
      <h2 id="cap-title" className="mb-6 text-xl md:text-2xl">What you can do</h2>
      <ul className="border-t border-line">
        {features.map(([t, d]) => (
          <li key={t} className="grid gap-1 border-b border-line py-5 md:grid-cols-[1fr_2fr] md:gap-8 md:py-6">
            <h3 className="text-lg">{t}</h3>
            <p className="max-w-prose text-soft">{d}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PrivacyBand() {
  return (
    <section aria-labelledby="privacy-title" className="bg-band text-on-band">
      <div className="wrap grid gap-6 py-14 md:grid-cols-[auto_1fr] md:items-start md:gap-10 md:py-20">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-on-band opacity-80">
          <Lock size={24} aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-3">
          <h2 id="privacy-title" className="text-xl md:text-2xl">Your audio never leaves your device.</h2>
          <p className="max-w-prose opacity-85">
            There is no upload and no account. Recordings are processed in your browser and saved in its local storage. Clear them any time in Settings.
          </p>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="wrap py-12 md:py-16">
      <h2 id="how-title" className="mb-8 text-xl md:text-2xl">How it works</h2>
      <ol className="grid gap-8 md:grid-cols-3 md:gap-6">
        {steps.map(({ t, d, icon: Icon }, i) => (
          <li key={t} className="flex flex-col gap-3 border-t-2 border-ink pt-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-soft">Step {i + 1}</span>
              <Icon size={20} className="text-tide" aria-hidden="true" />
            </div>
            <h3 className="text-lg">{t}</h3>
            <p className="text-soft">{d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Faq() {
  return (
    <section aria-labelledby="faq-title" className="wrap pb-16 pt-4 md:pb-24">
      <h2 id="faq-title" className="mb-4 text-xl md:text-2xl">Questions</h2>
      <div className="border-b border-line">
        {faqs.map(([q, a]) => (
          <details key={q} className="group border-t border-line">
            <summary className="flex min-h-[56px] cursor-pointer items-center justify-between gap-4 py-3 text-base font-semibold">
              {q}
              <Plus size={20} aria-hidden="true" className="shrink-0 text-tide transition-transform duration-200 group-open:rotate-45" />
            </summary>
            <p className="max-w-prose pb-5 text-soft">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <header className="sticky top-0 z-30 border-b border-line bg-paper">
        <div className="wrap flex h-14 items-center justify-between gap-4 md:h-16">
          <Link to="/" className="inline-flex min-h-[44px] items-center text-ink no-underline" aria-label="ZionWave home"><Wordmark /></Link>
          <ButtonLink to="/dashboard" variant="secondary" icon={<ArrowRight size={18} aria-hidden="true" />} className="flex-row-reverse">Open app</ButtonLink>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Hero />
        <Capabilities />
        <PrivacyBand />
        <HowItWorks />
        <Faq />
      </main>
      <footer className="border-t border-line">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-6 text-sm text-soft">
          <Wordmark className="text-base text-ink" />
          <p>Version 0.1.0. Built to run in your browser.</p>
        </div>
      </footer>
    </div>
  );
}
