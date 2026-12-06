import { useEffect, useRef } from "react";

interface Props { buffer: AudioBuffer | null; trimStart: number; trimEnd: number; playhead?: number; height?: number }

/** Canvas peak waveform. Trimmed-out regions are dimmed. */
export default function Waveform({ buffer, trimStart, trimEnd, playhead = 0, height = 140 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    const w = c.clientWidth;
    c.width = w * dpr; c.height = height * dpr;
    const g = c.getContext("2d")!;
    g.scale(dpr, dpr);
    g.clearRect(0, 0, w, height);
    if (!buffer) return;
    const d = buffer.getChannelData(0);
    const step = Math.max(1, Math.floor(d.length / w));
    const dur = buffer.duration;
    const end = trimEnd > 0 ? trimEnd : dur;
    for (let x = 0; x < w; x++) {
      let min = 1, max = -1;
      for (let i = 0; i < step; i++) { const v = d[x * step + i] || 0; if (v < min) min = v; if (v > max) max = v; }
      const t = (x / w) * dur;
      g.fillStyle = t < trimStart || t > end ? "#c5d2cf" : "#0f766e";
      const y1 = ((1 + min) / 2) * height, y2 = ((1 + max) / 2) * height;
      g.fillRect(x, y1, 1, Math.max(1, y2 - y1));
    }
    if (playhead > 0) { g.fillStyle = "#12202e"; g.fillRect((playhead / dur) * w, 0, 2, height); }
  }, [buffer, trimStart, trimEnd, playhead, height]);
  return <canvas ref={ref} style={{ width: "100%", height }} role="img" aria-label="Audio waveform" />;
}
