import { useEffect, useRef, useState, type ComponentType } from "react";
import { AudioLines, Download, FileAudio, Mic, SlidersHorizontal } from "lucide-react";
import { Reveal, useScrollProgress } from "./motion";

type Step = { title: string; body: string; detail: string; icon: typeof Mic; Visual: ComponentType };

function CaptureVisual() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6">
      <div className="relative flex h-28 w-28 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-rec opacity-40 animate-rec-ring" />
        <span className="absolute inset-0 rounded-full bg-rec opacity-30 animate-rec-ring [animation-delay:700ms]" />
        <span className="relative flex h-24 w-24 items-center justify-center rounded-full bg-rec text-on-tide">
          <Mic size={36} aria-hidden="true" />
        </span>
      </div>
      <p className="tabular font-display text-xl">00:12.4</p>
      <div className="flex w-full max-w-xs items-center gap-3 rounded-control border border-line bg-paper px-3 py-2 text-sm text-soft">
        <FileAudio size={16} aria-hidden="true" />
        or drop interview-take-2.m4a
      </div>
    </div>
  );
}

function AnalyzeVisual() {
  const bins = Array.from({ length: 28 }, (_, i) => 0.25 + 0.6 * Math.abs(Math.sin(i * 0.9)) * (1 - i / 40));
  return (
    <div className="flex h-full flex-col justify-center gap-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold">Noise profile</span>
        <span className="text-soft">Learning from the first second</span>
      </div>
      <div className="relative flex h-40 items-end gap-1 overflow-hidden rounded-control bg-paper p-3">
        {bins.map((h, i) => (
          <span
            key={i}
            className="eq-bar flex-1 rounded-t-sm bg-soft"
            style={{ height: `${h * 100}%`, animationDelay: `${i * 45}ms` }}
          />
        ))}
        <span className="scan-line absolute inset-y-0 w-10" aria-hidden="true" />
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        {["Fan hum 120 Hz", "Room hiss", "Keyboard clicks"].map((t) => (
          <span key={t} className="rounded-full bg-tide-wash px-3 py-1 font-semibold text-tide">{t}</span>
        ))}
      </div>
    </div>
  );
}

function TuneVisual() {
  return (
    <div className="flex h-full flex-col justify-center gap-6">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold">Strength</span>
        <span className="tabular rounded-full bg-tide-wash px-2 py-0.5 font-semibold text-tide">68%</span>
      </div>
      <div className="relative h-2 rounded-full bg-mist">
        <span className="tune-fill absolute inset-y-0 left-0 rounded-full bg-tide" />
        <span className="tune-thumb absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-tide bg-surface shadow-soft" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: "Original", color: "bg-soft", noisy: true },
          { label: "Cleaned", color: "bg-tide", noisy: false }
        ].map(({ label, color, noisy }) => (
          <div key={label} className="flex flex-col gap-2 rounded-control bg-paper p-3">
            <span className="text-sm text-soft">{label}</span>
            <div className="flex h-16 items-center gap-0.5">
              {Array.from({ length: 22 }, (_, i) => {
                const speech = Math.max(0, Math.sin(i * 0.7) * Math.sin(i * 0.23 + 1));
                const h = noisy ? Math.max(0.35, speech) : Math.max(0.06, speech);
                return <span key={i} className={`flex-1 rounded-full ${color}`} style={{ height: `${h * 100}%` }} />;
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ExportVisual() {
  return (
    <div className="flex h-full flex-col justify-center gap-4">
      <div className="flex items-center gap-4 rounded-control border border-line bg-paper p-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-tide text-on-tide">
          <AudioLines size={22} aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="truncate font-semibold">interview-clean.wav</span>
            <span className="tabular text-soft">48 kHz</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-mist">
            <span className="export-fill block h-full rounded-full bg-tide" />
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 text-sm text-soft">
        <span className="rounded-full border border-line px-3 py-1">Trimmed 0.8 s</span>
        <span className="rounded-full border border-line px-3 py-1">Fade in and out</span>
        <span className="rounded-full border border-line px-3 py-1">Raw take kept</span>
      </div>
    </div>
  );
}

const steps: Step[] = [
  { title: "Capture", body: "Press record in the studio, or drop in a WAV, MP3 or M4A you already have.", detail: "Your raw take is always saved alongside the cleaned one.", icon: Mic, Visual: CaptureVisual },
  { title: "Analyze", body: "ZionWave listens for the steady sounds under your voice: fans, hum, hiss and room tone.", detail: "It builds a noise profile on your device in under a second.", icon: AudioLines, Visual: AnalyzeVisual },
  { title: "Tune", body: "Move one strength slider and flip between original and cleaned while it plays.", detail: "Stop as soon as the voice sounds natural, not thin.", icon: SlidersHorizontal, Visual: TuneVisual },
  { title: "Export", body: "Trim the ends, add fades, and download a clean WAV ready for your editor.", detail: "Nothing is uploaded at any point.", icon: Download, Visual: ExportVisual }
];

function StepFrame({ step, index }: { step: Step; index: number }) {
  const { Visual, title } = step;
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between text-sm text-soft">
        <span className="font-semibold text-ink">{title}</span>
        <span className="tabular">Step {index + 1} of {steps.length}</span>
      </div>
      <div className="min-h-[260px] flex-1">
        <Visual />
      </div>
    </div>
  );
}

export function Workflow() {
  const [active, setActive] = useState(0);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [listRef, progress] = useScrollProgress<HTMLOListElement>();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    itemRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="workflow" aria-labelledby="workflow-title" className="scroll-mt-16 py-20 md:py-32">
      <div className="wrap flex flex-col gap-12 md:gap-16">
        <Reveal className="flex max-w-2xl flex-col gap-4">
          <p className="text-sm font-semibold uppercase tracking-widest text-tide">How it works</p>
          <h2 id="workflow-title" className="text-2xl md:text-3xl">From noisy take to clean file in four steps.</h2>
          <p className="text-lg leading-relaxed text-soft">The same workflow whether you are recording now or fixing something from last week.</p>
        </Reveal>

        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <ol ref={listRef} className="relative flex flex-col gap-10 lg:gap-0">
            <span className="absolute bottom-0 left-5 top-0 hidden w-px bg-line lg:block" aria-hidden="true" />
            <span
              className="absolute left-5 top-0 hidden w-px origin-top bg-tide lg:block"
              style={{ height: "100%", transform: `scaleY(${progress})` }}
              aria-hidden="true"
            />
            {steps.map((step, i) => {
              const Icon = step.icon;
              const isActive = active === i;
              return (
                <li
                  key={step.title}
                  ref={(el) => { itemRefs.current[i] = el; }}
                  data-index={i}
                  aria-current={isActive ? "step" : undefined}
                  className="relative flex flex-col gap-6 lg:min-h-[70vh] lg:justify-center lg:pl-16"
                >
                  <Reveal className="flex gap-4 lg:block">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 lg:absolute lg:left-0 lg:top-1/2 lg:-translate-y-1/2 ${
                        isActive ? "border-tide bg-tide text-on-tide" : "border-line bg-surface text-soft"
                      }`}
                    >
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <div className={`flex flex-col gap-3 transition-opacity duration-500 lg:opacity-40 ${isActive ? "lg:!opacity-100" : ""}`}>
                      <h3 className="text-xl">{step.title}</h3>
                      <p className="max-w-md text-lg leading-relaxed text-soft">{step.body}</p>
                      <p className="text-sm font-semibold text-tide">{step.detail}</p>
                    </div>
                  </Reveal>
                  <Reveal variant="scale" className="rounded-panel border border-line bg-surface p-5 shadow-soft lg:hidden">
                    <StepFrame step={step} index={i} />
                  </Reveal>
                </li>
              );
            })}
          </ol>

          <div className="hidden lg:block">
            <div className="sticky top-[calc(50vh-200px)] h-[400px] overflow-hidden rounded-panel border border-line bg-surface p-6 shadow-soft">
              {steps.map((step, i) => (
                <div
                  key={step.title}
                  aria-hidden={active !== i}
                  className={`absolute inset-6 transition-all duration-500 ease-out ${
                    active === i ? "translate-y-0 opacity-100" : i < active ? "-translate-y-6 opacity-0" : "translate-y-6 opacity-0"
                  }`}
                >
                  {active === i && <StepFrame step={step} index={i} />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
