import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mic } from "lucide-react";
import { Recorder } from "../audio/recorder";
import { decodeBlob, encodeWav } from "../audio/wav";
import { fmtTime, getAppSettings, newId, saveProject } from "../db";
import { Button } from "../components/ui/Button";
import { Meter } from "../components/ui/Meter";
import { Slider } from "../components/ui/Slider";
import { Toggle } from "../components/ui/Toggle";
import { Banner } from "../components/ui/Toast";

const roomHint: Record<string, string> = {
  Quiet: "Good. Background noise is low.",
  Moderate: "Some background noise. Cleanup will handle it.",
  Loud: "Your room is noisy. Move somewhere quieter for the best result."
};

function RecordButton({ recording, disabled, onClick }: { recording: boolean; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={recording ? "Stop recording" : "Start recording"}
      className="relative inline-flex h-24 w-24 items-center justify-center rounded-full border-4 border-rec bg-surface transition-transform duration-150 active:scale-95 disabled:opacity-50"
    >
      {recording && <span aria-hidden="true" className="absolute inset-[-4px] rounded-full border-4 border-rec animate-rec-ring" />}
      <span
        aria-hidden="true"
        className={`block bg-rec transition-all duration-200 ${recording ? "h-8 w-8 rounded-[6px]" : "h-16 w-16 rounded-full"}`}
      />
    </button>
  );
}

export default function Studio() {
  const nav = useNavigate();
  const rec = useRef<Recorder | null>(null);
  const raf = useRef(0);
  const [open, setOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [level, setLevel] = useState(0);
  const [clip, setClip] = useState(false);
  const [room, setRoom] = useState("");
  const [secs, setSecs] = useState(0);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState("");
  const [suppress, setSuppress] = useState(true);
  const [strength, setStrength] = useState(0.6);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const t0 = useRef(0);

  useEffect(() => {
    getAppSettings().then((s) => { setSuppress(s.browserSuppression); setStrength(s.defaultStrength); });
    return () => { cancelAnimationFrame(raf.current); rec.current?.close(); };
  }, []);

  // Re-open the mic when the device or filter choice changes.
  useEffect(() => { if (open && !recording) openMic(); /* eslint-disable-next-line */ }, [deviceId, suppress]);

  async function openMic() {
    setError("");
    cancelAnimationFrame(raf.current);
    try {
      rec.current?.close();
      rec.current = await Recorder.open({ deviceId: deviceId || undefined, browserSuppression: suppress });
      setDevices(await Recorder.devices());
      setOpen(true);
      let smooth = 0;
      const loop = () => {
        const r = rec.current;
        if (!r) return;
        const { peak, rms } = r.read();
        setLevel(Math.min(1, peak));
        setClip(peak > 0.98);
        smooth = smooth * 0.98 + rms * 0.02;
        setRoom(smooth > 0.05 ? "Loud" : smooth > 0.012 ? "Moderate" : "Quiet");
        if (r.recording) setSecs((Date.now() - t0.current) / 1000);
        raf.current = requestAnimationFrame(loop);
      };
      loop();
    } catch (e) {
      const name = (e as DOMException).name;
      setError(name === "NotAllowedError"
        ? "Microphone access is blocked. Allow it in your browser's site settings, then try again."
        : "We couldn't open a microphone. Check that one is connected and not used by another app.");
    }
  }

  function start() { rec.current?.start(); t0.current = Date.now(); setSecs(0); setRecording(true); }

  async function stop() {
    const r = rec.current;
    if (!r) return;
    setRecording(false); setSaving(true);
    try {
      const blob = await r.stop();
      const buf = await decodeBlob(blob);
      const now = Date.now();
      const id = newId();
      await saveProject({
        id, name: `Recording ${new Date(now).toLocaleString()}`, createdAt: now, updatedAt: now,
        duration: buf.duration, sampleRate: buf.sampleRate, source: "recording", raw: encodeWav(buf),
        settings: { enabled: true, strength, highpass: true, trimStart: 0, trimEnd: 0, fadeIn: 0, fadeOut: 0 }
      });
      cancelAnimationFrame(raf.current); r.close(); rec.current = null;
      nav(`/project/${id}`);
    } catch {
      setError("The recording couldn't be saved. Free up some storage and try again.");
      setSaving(false);
    }
  }

  const status = saving ? "Saving…" : recording ? "Recording. Press to stop." : "Press to record.";
  const [errTitle, ...errRest] = error.split(". ");

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl md:text-2xl">Record</h1>
        <p className="text-soft">The raw recording is always kept, so you can change the cleanup later.</p>
      </div>

      {error && (
        <Banner tone="error" title={`${errTitle}.`} onDismiss={() => setError("")}>
          {errRest.join(". ")}
          {!open && (
            <div className="pt-2"><Button onClick={openMic}>Try again</Button></div>
          )}
        </Banner>
      )}

      {!open ? (
        <section aria-labelledby="idle-title" className="flex flex-col items-start gap-4 rounded-panel border border-line bg-surface p-6 md:p-10">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-tide-wash text-tide">
            <Mic size={26} aria-hidden="true" />
          </span>
          <h2 id="idle-title" className="text-lg">Check your microphone</h2>
          <p className="max-w-prose text-soft">Test your microphone first to check the level and the room.</p>
          <Button variant="primary" size="lg" onClick={openMic}>Test microphone</Button>
        </section>
      ) : (
        <>
          <section aria-label="Input level" className="flex flex-col gap-3 rounded-panel border border-line bg-surface p-4 md:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm font-semibold">Input level</span>
              <span className="text-sm text-soft">Room noise: <strong className="font-semibold text-ink">{room}</strong></span>
            </div>
            <Meter label="Input level" value={level} hot={clip} valueText={clip ? "Clipping" : `${Math.round(level * 100)}%`} />
            {clip
              ? <p className="text-sm font-semibold text-rec">Too loud. Move back from the mic or lower the input volume.</p>
              : <p className="text-sm text-soft">{roomHint[room]}</p>}
          </section>

          <section aria-label="Recorder" className="flex flex-col items-center gap-4 rounded-panel border border-line bg-surface px-4 py-8 md:py-12">
            <RecordButton recording={recording} disabled={saving} onClick={recording ? stop : start} />
            <p className={`tabular font-display text-2xl font-bold md:text-3xl ${recording ? "text-rec" : "text-ink"}`} aria-label={`Elapsed ${fmtTime(secs)}`}>
              {fmtTime(secs)}
            </p>
            <p className="text-sm text-soft" role="status" aria-live="polite">{status}</p>
          </section>

          <section aria-labelledby="opts-title" className="flex flex-col gap-5 rounded-panel border border-line bg-surface p-4 md:p-6">
            <h2 id="opts-title" className="text-lg">Input options</h2>
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Microphone
              <select className="input font-normal" value={deviceId} disabled={recording} onChange={(e) => setDeviceId(e.target.value)}>
                <option value="">Default</option>
                {devices.map((d) => <option key={d.deviceId} value={d.deviceId}>{d.label || "Microphone"}</option>)}
              </select>
            </label>
            <Toggle label="Reduce noise while recording" hint="Uses your browser's built-in filter." checked={suppress} disabled={recording} onChange={setSuppress} />
            <Slider label="Cleanup strength for the saved take" value={strength} min={0} max={1} step={0.05}
              display={`${Math.round(strength * 100)}%`} onChange={setStrength} />
          </section>
        </>
      )}
    </div>
  );
}
