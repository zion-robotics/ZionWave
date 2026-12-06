import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Recorder } from "../audio/recorder";
import { decodeBlob, encodeWav } from "../audio/wav";
import { fmtTime, getAppSettings, newId, saveProject } from "../db";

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

  return (
    <div className="grid gap-6" style={{ maxWidth: 640, margin: "0 auto" }}>
      <h1 style={{ fontSize: 36 }}>Record</h1>
      {error && <div className="note err" role="alert">{error}</div>}

      <div className="panel grid gap-5">
        {!open ? (
          <div className="grid gap-3">
            <p className="muted">Test your microphone first to check the level and the room.</p>
            <div><button className="btn primary" onClick={openMic}>Test microphone</button></div>
          </div>
        ) : (
          <>
            <div className="grid gap-2">
              <div className="flex justify-between text-sm"><span>Input level</span><span className="muted">Room noise: {room}</span></div>
              <div className={"meter" + (clip ? " hot" : "")} role="meter" aria-valuenow={Math.round(level * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Input level">
                <div style={{ width: `${level * 100}%` }} />
              </div>
              {clip && <div className="note err">Too loud. Move back from the mic or lower the input volume.</div>}
              {!clip && room === "Loud" && <div className="note">Your room is noisy. Move somewhere quieter for the best result.</div>}
            </div>

            <label className="field">Microphone
              <select value={deviceId} disabled={recording} onChange={(e) => setDeviceId(e.target.value)} >
                <option value="">Default</option>
                {devices.map((d) => <option key={d.deviceId} value={d.deviceId}>{d.label || "Microphone"}</option>)}
              </select>
            </label>

            <label className="flex items-center gap-3" style={{ fontWeight: 500 }}>
              <input type="checkbox" checked={suppress} disabled={recording} onChange={(e) => setSuppress(e.target.checked)} />
              Reduce noise while recording (browser filter)
            </label>

            <label className="field">Cleanup strength for the saved take: {Math.round(strength * 100)}%
              <input type="range" min={0} max={1} step={0.05} value={strength} onChange={(e) => setStrength(+e.target.value)} />
            </label>

            <div className="flex flex-col items-center gap-3" style={{ paddingTop: 8 }}>
              <button className={"recbtn" + (recording ? " on" : "")} onClick={recording ? stop : start} disabled={saving} aria-label={recording ? "Stop recording" : "Start recording"} />
              <div style={{ fontFamily: "Bricolage Grotesque", fontSize: 28 }}>{fmtTime(secs)}</div>
              <p className="muted" style={{ fontSize: 14 }}>{saving ? "Saving…" : recording ? "Recording. Press to stop." : "Press to record."}</p>
            </div>
          </>
        )}
      </div>
      <p className="muted" style={{ fontSize: 14 }}>The raw recording is always kept, so you can change the cleanup later.</p>
    </div>
  );
}
