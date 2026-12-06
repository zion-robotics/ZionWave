import { useEffect, useRef, useState } from "react";
import { useResolvedTheme } from "./ui/theme";

interface Props { buffer: AudioBuffer | null; trimStart: number; trimEnd: number; playhead?: number; height?: number }

const BAR = 2;
const GAP = 1;

function cssVar(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

/** Mirrored bar waveform on canvas. Trimmed-out regions are dimmed and hatched off by edge markers. */
export default function Waveform({ buffer, trimStart, trimEnd, playhead = 0, height = 200 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(0);
  const theme = useResolvedTheme();

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const c = ref.current;
    if (!c || width === 0) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = width * dpr;
    c.height = height * dpr;
    const g = c.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, height);

    const wave = cssVar("--wave", "#0f766e");
    const dim = cssVar("--wave-dim", "#c5d2cf");
    const ink = cssVar("--ink", "#12202e");
    const mid = height / 2;

    g.fillStyle = dim;
    g.fillRect(0, mid - 0.5, width, 1);
    if (!buffer) return;

    const d = buffer.getChannelData(0);
    const dur = buffer.duration;
    const end = trimEnd > 0 ? trimEnd : dur;
    const bars = Math.floor(width / (BAR + GAP));
    const per = Math.max(1, Math.floor(d.length / bars));
    const peaks = new Float32Array(bars);
    let max = 0;
    for (let b = 0; b < bars; b++) {
      let p = 0;
      const startI = b * per;
      const stride = Math.max(1, Math.floor(per / 256));
      for (let i = 0; i < per; i += stride) { const v = Math.abs(d[startI + i] || 0); if (v > p) p = v; }
      peaks[b] = p;
      if (p > max) max = p;
    }
    const norm = max > 0 ? 1 / Math.max(max, 0.25) : 1;

    for (let b = 0; b < bars; b++) {
      const x = b * (BAR + GAP);
      const t = ((x + BAR / 2) / width) * dur;
      const h = Math.max(1.5, peaks[b] * norm * (height - 8));
      g.fillStyle = t < trimStart || t > end ? dim : wave;
      g.beginPath();
      g.roundRect(x, mid - h / 2, BAR, h, 1);
      g.fill();
    }

    g.fillStyle = ink;
    for (const edge of [trimStart, end]) {
      if (edge <= 0 || edge >= dur) continue;
      const x = Math.round((edge / dur) * width);
      g.fillRect(x - 1, 0, 2, height);
    }

    if (playhead > 0) {
      const x = Math.min(width - 2, (playhead / dur) * width);
      g.fillStyle = ink;
      g.fillRect(x - 1, 0, 2, height);
      g.beginPath();
      g.moveTo(x - 6, 0); g.lineTo(x + 6, 0); g.lineTo(x, 8); g.closePath();
      g.fill();
    }
  }, [buffer, trimStart, trimEnd, playhead, height, width, theme]);

  const label = buffer
    ? `Audio waveform, ${buffer.duration.toFixed(1)} seconds${trimStart > 0 || trimEnd > 0 ? ", trimmed regions dimmed" : ""}`
    : "Audio waveform, loading";
  return <canvas ref={ref} className="block w-full" style={{ height }} role="img" aria-label={label} />;
}
