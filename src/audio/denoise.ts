import { getCtx } from "./wav";

export interface CleanOptions { strength: number; highpass: boolean }
export interface EditOptions { trimStart: number; trimEnd: number; fadeIn: number; fadeOut: number }

/**
 * v0.1 noise reduction: high-pass filter (removes rumble/hum) + adaptive noise gate.
 * The gate estimates the room's noise floor from the quietest 10% of the file and
 * softly lowers everything near that floor. This is a baseline engine; the NoiseEngine
 * interface is where RNNoise (neural) plugs in for v1.1. See docs/audio-pipeline.md.
 */
export async function cleanBuffer(input: AudioBuffer, opts: CleanOptions): Promise<AudioBuffer> {
  let buf = input;
  if (opts.highpass) {
    const off = new OfflineAudioContext(input.numberOfChannels, input.length, input.sampleRate);
    const src = off.createBufferSource();
    src.buffer = input;
    const hp = off.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 80;
    src.connect(hp).connect(off.destination);
    src.start();
    buf = await off.startRendering();
  } else {
    buf = copyBuffer(input);
  }
  if (opts.strength > 0) gate(buf, opts.strength);
  return buf;
}

function copyBuffer(b: AudioBuffer): AudioBuffer {
  const out = getCtx().createBuffer(b.numberOfChannels, b.length, b.sampleRate);
  for (let c = 0; c < b.numberOfChannels; c++) out.copyToChannel(b.getChannelData(c), c);
  return out;
}

function gate(buf: AudioBuffer, strength: number) {
  const frame = Math.max(1, Math.floor(buf.sampleRate * 0.02));
  const frames = Math.ceil(buf.length / frame);
  const chans = Array.from({ length: buf.numberOfChannels }, (_, c) => buf.getChannelData(c));
  const rms = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    let sum = 0, n = 0;
    const end = Math.min(buf.length, (f + 1) * frame);
    for (let i = f * frame; i < end; i++) { for (const d of chans) { sum += d[i] * d[i]; n++; } }
    rms[f] = Math.sqrt(sum / Math.max(1, n));
  }
  const sorted = Array.from(rms).sort((a, b) => a - b);
  const floor = Math.max(1e-5, sorted[Math.floor(sorted.length * 0.1)] || 1e-5);
  const threshold = floor * (1.5 + 3 * strength);
  const reduction = 1 - 0.92 * strength; // gain applied below threshold
  const gains = new Float32Array(frames);
  let g = 1;
  for (let f = 0; f < frames; f++) {
    const target = rms[f] < threshold ? reduction : 1;
    g += (target - g) * (target > g ? 0.6 : 0.15); // open fast, close slowly
    gains[f] = g;
  }
  for (const d of chans) {
    for (let i = 0; i < buf.length; i++) {
      const pos = i / frame - 0.5;
      const a = Math.max(0, Math.floor(pos));
      const b = Math.min(frames - 1, a + 1);
      const t = Math.min(1, Math.max(0, pos - a));
      d[i] *= gains[a] * (1 - t) + gains[b] * t;
    }
  }
}

/** Trim and fade, returning a new buffer. */
export function applyEdits(buf: AudioBuffer, e: EditOptions): AudioBuffer {
  const sr = buf.sampleRate;
  const start = Math.max(0, Math.floor(e.trimStart * sr));
  const end = Math.min(buf.length, Math.floor((e.trimEnd > 0 ? e.trimEnd : buf.duration) * sr));
  const len = Math.max(1, end - start);
  const out = getCtx().createBuffer(buf.numberOfChannels, len, sr);
  const fi = Math.floor(e.fadeIn * sr), fo = Math.floor(e.fadeOut * sr);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const src = buf.getChannelData(c), dst = out.getChannelData(c);
    for (let i = 0; i < len; i++) {
      let v = src[start + i];
      if (fi > 0 && i < fi) v *= i / fi;
      if (fo > 0 && i > len - fo) v *= (len - i) / fo;
      dst[i] = v;
    }
  }
  return out;
}
