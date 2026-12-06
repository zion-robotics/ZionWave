import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Lock, Mic, Plus, Scissors, Waves, WifiOff } from "lucide-react";
import { ButtonLink } from "../ui/Button";
import { Segmented } from "../ui/Segmented";
import { Reveal, useParallax } from "./motion";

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
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { from.current = target; setAmps(target); return; }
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
    <figure className="flex h-full flex-col gap-4">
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
      <svg viewBox={`0 0 ${BARS * 6} 200`} className="h-40 w-full flex-1 md:h-56" preserveAspectRatio="none" role="img"
        aria-label={after ? "Waveform after cleanup: clear speech, silent gaps" : "Waveform before cleanup: speech buried in constant noise"}>
        <line x1="0" x2={BARS * 6} y1="100" y2="100" stroke="var(--line)" strokeWidth="1" />
        {amps.map((a, i) => {
          const h = Math.max(2, a * 188);
          return (
            <rect key={i} x={i * 6 + 1} y={100 - h / 2} width="3.5" height={h} rx="1.75"
              fill={after ? "var(--wave)" : a > 0.5 ? "var(--ink)" : "var(--soft)"}
              style={{ transition: "fill 300ms ease" }} />
          );
        })}
      </svg>
      <p className="text-sm text-soft">Illustration. Your own audio is processed the same way, on your device.</p>
    </figure>
  );
}

export function Features() {
  return (
    <section aria-labelledby="features-title" className="bg-surface py-20 md:py-32">
      <div className="wrap flex flex-col gap-12">
        <Reveal className="flex max-w-2xl flex-col gap-4">
          <p className="text-sm font-semibold uppercase tracking-widest text-tide">What you get</p>
          <h2 id="features-title" className="text-2xl md:text-3xl">A quiet room, wherever you record.</h2>
        </Reveal>

        <div className="grid gap-4 md:grid-cols-6 md:gap-5">
          <Reveal className="feature-card md:col-span-4 md:row-span-2" variant="scale">
            <div className="flex items-center gap-3">
              <Waves size={20} className="text-tide" aria-hidden="true" />
              <h3 className="text-lg">Hear the difference instantly</h3>
            </div>
            <Demo />
          </Reveal>
          <Reveal className="feature-card md:col-span-2" delay={100}>
            <Mic size={20} className="text-tide" aria-hidden="true" />
            <h3 className="text-lg">Clean while you record</h3>
            <p className="leading-relaxed text-soft">Turn on noise reduction before you press record. The raw take is saved too.</p>
          </Reveal>
          <Reveal className="feature-card md:col-span-2" delay={200}>
            <Scissors size={20} className="text-tide" aria-hidden="true" />
            <h3 className="text-lg">Trim, fade, export</h3>
            <p className="leading-relaxed text-soft">Cut the ends, add fades and download a WAV for your editor.</p>
          </Reveal>
          <Reveal className="feature-card md:col-span-3" delay={100}>
            <WifiOff size={20} className="text-tide" aria-hidden="true" />
            <h3 className="text-lg">Works offline</h3>
            <p className="leading-relaxed text-soft">Install it from your browser menu and keep recording on a train, a plane or a field.</p>
          </Reveal>
          <Reveal className="feature-card md:col-span-3" delay={200}>
            <Lock size={20} className="text-tide" aria-hidden="true" />
            <h3 className="text-lg">No account needed</h3>
            <p className="leading-relaxed text-soft">Open the page and start. Projects live in your browser until you clear them.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function PrivacyBand() {
  const imgRef = useParallax<HTMLDivElement>(0.18);
  return (
    <section aria-labelledby="privacy-title" className="relative isolate overflow-hidden bg-band text-on-band">
      <div ref={imgRef} className="absolute inset-x-0 -inset-y-32 -z-10 will-change-transform">
        <img src="/images/desk-night.png" alt="" loading="lazy" className="h-full w-full object-cover opacity-60" />
      </div>
      <div className="privacy-scrim absolute inset-0 -z-10" aria-hidden="true" />
      <div className="wrap flex min-h-[70vh] flex-col justify-center gap-6 py-24">
        <Reveal className="flex max-w-xl flex-col gap-5">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-hero">
            <Lock size={20} aria-hidden="true" />
          </span>
          <h2 id="privacy-title" className="text-2xl md:text-3xl">Your audio never leaves your device.</h2>
          <p className="text-lg leading-relaxed opacity-85">
            No upload, no server, no account. Recording, cleanup and export all run in your browser, and projects are stored locally. Clear them any time in Settings.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

const faqs: [string, string][] = [
  ["Does my audio get uploaded?", "No. Recording, cleanup and export all run in your browser. Projects are stored on your device."],
  ["Can I use it offline?", "Yes. Install ZionWave from your browser menu and it keeps working without a connection."],
  ["Can it separate vocals from instruments?", "Not yet. Stem separation is planned for a later version."],
  ["Why does strong noise reduction sound robotic?", "Removing too much can also remove parts of the voice. Lower the strength if it sounds thin."]
];

export function Faq() {
  return (
    <section aria-labelledby="faq-title" className="wrap grid gap-10 py-20 md:py-28 lg:grid-cols-[1fr_1.6fr]">
      <Reveal className="flex flex-col gap-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-tide">Questions</p>
        <h2 id="faq-title" className="text-2xl">Good to know</h2>
      </Reveal>
      <div className="border-b border-line">
        {faqs.map(([q, a], i) => (
          <Reveal key={q} delay={i * 80}>
            <details className="group border-t border-line">
              <summary className="flex min-h-[64px] cursor-pointer items-center justify-between gap-4 py-4 text-lg font-semibold transition-colors hover:text-tide">
                {q}
                <Plus size={20} aria-hidden="true" className="shrink-0 text-tide transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="faq-answer max-w-prose pb-6 leading-relaxed text-soft">{a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="wrap pb-20 md:pb-28">
      <Reveal variant="scale" className="cta-panel relative isolate flex flex-col items-start gap-6 overflow-hidden rounded-panel bg-tide p-8 text-on-tide md:flex-row md:items-center md:justify-between md:p-14">
        <div className="flex max-w-xl flex-col gap-3">
          <h2 id="cta-title" className="text-2xl">Your next take can be the clean one.</h2>
          <p className="text-lg leading-relaxed opacity-90">Free, private, and ready in your browser right now.</p>
        </div>
        <ButtonLink to="/studio" size="lg" className="cta-button shrink-0" icon={<Mic size={18} aria-hidden="true" />}>
          Start recording
          <ArrowRight size={18} aria-hidden="true" />
        </ButtonLink>
      </Reveal>
    </section>
  );
}
