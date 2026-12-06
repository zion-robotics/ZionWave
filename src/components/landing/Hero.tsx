import { useMemo } from "react";
import { ArrowDown, FileAudio, Mic } from "lucide-react";
import { ButtonLink } from "../ui/Button";
import { useParallax } from "./motion";

const BARS = 72;

function useSweepShapes() {
  return useMemo(() => {
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const noisy: number[] = [];
    const clean: number[] = [];
    for (let i = 0; i < BARS; i++) {
      const x = i / BARS;
      const words = Math.max(0, Math.sin(x * 21) * Math.sin(x * 5.1 + 0.6));
      const speech = Math.pow(words, 0.75) * (0.5 + rnd() * 0.45);
      clean.push(Math.max(0.03, speech));
      noisy.push(Math.min(1, Math.max(speech, 0.24 + rnd() * 0.26) + rnd() * 0.1));
    }
    return { noisy, clean };
  }, []);
}

function Bars({ amps, fill }: { amps: number[]; fill: string }) {
  return (
    <svg viewBox={`0 0 ${BARS * 6} 120`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
      {amps.map((a, i) => {
        const h = Math.max(2, a * 112);
        return <rect key={i} x={i * 6 + 1} y={60 - h / 2} width="3.4" height={h} rx="1.7" fill={fill} />;
      })}
    </svg>
  );
}

function LiveCleanCard() {
  const { noisy, clean } = useSweepShapes();
  return (
    <figure className="hero-glass flex flex-col gap-4 rounded-panel p-4 md:p-5">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="inline-flex items-center gap-2 font-semibold">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inset-0 rounded-full bg-rec animate-rec-ring" />
            <span className="relative h-2.5 w-2.5 rounded-full bg-rec" />
          </span>
          Live cleanup
        </span>
        <span className="tabular opacity-75">Noise floor -42 dB</span>
      </div>
      <div className="relative h-24 overflow-hidden md:h-28" role="img" aria-label="A waveform being cleaned as a scan line passes over it: noise on the left of the line, clear speech behind it">
        <Bars amps={noisy} fill="rgb(228 236 234 / 0.35)" />
        <div className="sweep-clip absolute inset-0">
          <Bars amps={clean} fill="var(--hero-wave)" />
        </div>
        <span className="sweep-line absolute inset-y-0 w-px bg-on-band" />
      </div>
      <figcaption className="flex items-center justify-between text-sm opacity-75">
        <span>Before</span>
        <span>After</span>
      </figcaption>
    </figure>
  );
}

export function Hero() {
  const bgRef = useParallax<HTMLDivElement>(0.25);
  const contentRef = useParallax<HTMLDivElement>(-0.08);

  return (
    <section aria-labelledby="hero-title" className="relative isolate -mt-16 overflow-hidden bg-band text-on-band">
      <div ref={bgRef} className="absolute inset-x-0 -inset-y-24 -z-10 will-change-transform">
        <img
          src="/images/hero-studio.png"
          alt=""
          className="hero-img h-full w-full object-cover object-[70%_center]"
          fetchPriority="high"
        />
      </div>
      <div className="hero-scrim absolute inset-0 -z-10" aria-hidden="true" />

      <div ref={contentRef} className="wrap flex min-h-[100svh] flex-col justify-center gap-10 pb-16 pt-32 md:pb-20 lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
        <div className="flex flex-col gap-6">
          <p className="hero-in inline-flex w-fit items-center gap-2 rounded-full border border-hero px-3 py-1 text-sm font-semibold" style={{ animationDelay: "60ms" }}>
            <span className="h-1.5 w-1.5 rounded-full bg-hero-accent" aria-hidden="true" />
            Runs in your browser. Nothing is uploaded.
          </p>
          <h1 id="hero-title" className="hero-title text-balance">
            <span className="hero-in block" style={{ animationDelay: "140ms" }}>Record it once.</span>
            <span className="hero-in block text-hero-accent" style={{ animationDelay: "260ms" }}>Hear it clean.</span>
          </h1>
          <p className="hero-in max-w-[44ch] text-lg leading-relaxed opacity-85" style={{ animationDelay: "380ms" }}>
            ZionWave strips hiss, hum and room noise from your voice while you record, and from files you already have.
          </p>
          <div className="hero-in flex flex-wrap gap-3" style={{ animationDelay: "500ms" }}>
            <ButtonLink to="/studio" variant="primary" size="lg" icon={<Mic size={18} aria-hidden="true" />} className="hero-cta">
              Start recording
            </ButtonLink>
            <ButtonLink to="/dashboard" variant="secondary" size="lg" icon={<FileAudio size={18} aria-hidden="true" />} className="hero-ghost">
              Import a file
            </ButtonLink>
          </div>
        </div>
        <div className="hero-in w-full max-w-xl lg:justify-self-end" style={{ animationDelay: "640ms" }}>
          <LiveCleanCard />
        </div>
      </div>

      <a href="#workflow" className="scroll-cue absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-sm text-on-band no-underline opacity-75 md:inline-flex">
        <ArrowDown size={16} aria-hidden="true" />
        See how it works
      </a>
    </section>
  );
}
