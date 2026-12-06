import { getCtx } from "./wav";

export interface OpenOptions { deviceId?: string; browserSuppression: boolean }

/** Opens the mic for metering, and optionally records. Audio never leaves the device. */
export class Recorder {
  private stream!: MediaStream;
  private analyser!: AnalyserNode;
  private source!: MediaStreamAudioSourceNode;
  private mr: MediaRecorder | null = null;
  private chunks: BlobPart[] = [];
  private data!: Float32Array<ArrayBuffer>;

  static async open(o: OpenOptions): Promise<Recorder> {
    const r = new Recorder();
    r.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        deviceId: o.deviceId ? { exact: o.deviceId } : undefined,
        noiseSuppression: o.browserSuppression,
        echoCancellation: o.browserSuppression,
        autoGainControl: o.browserSuppression
      }
    });
    const ctx = getCtx();
    if (ctx.state === "suspended") await ctx.resume();
    r.source = ctx.createMediaStreamSource(r.stream);
    r.analyser = ctx.createAnalyser();
    r.analyser.fftSize = 1024;
    r.data = new Float32Array(r.analyser.fftSize);
    r.source.connect(r.analyser);
    return r;
  }

  /** Current peak (0 to 1) and RMS of the input. */
  read(): { peak: number; rms: number } {
    this.analyser.getFloatTimeDomainData(this.data);
    let peak = 0, sum = 0;
    for (const v of this.data) { const a = Math.abs(v); if (a > peak) peak = a; sum += v * v; }
    return { peak, rms: Math.sqrt(sum / this.data.length) };
  }

  get recording() { return this.mr?.state === "recording"; }

  start() {
    this.chunks = [];
    this.mr = new MediaRecorder(this.stream);
    this.mr.ondataavailable = (e) => e.data.size && this.chunks.push(e.data);
    this.mr.start(250);
  }

  stop(): Promise<Blob> {
    return new Promise((resolve) => {
      if (!this.mr) return resolve(new Blob());
      this.mr.onstop = () => resolve(new Blob(this.chunks, { type: this.mr?.mimeType || "audio/webm" }));
      this.mr.stop();
    });
  }

  close() {
    this.source.disconnect();
    this.stream.getTracks().forEach((t) => t.stop());
  }

  static async devices(): Promise<MediaDeviceInfo[]> {
    return (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput");
  }
}
