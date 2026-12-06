import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Waveform from "../components/Waveform";
import { Project, deleteProject, fmtTime, getProject, saveProject } from "../db";
import { applyEdits, cleanBuffer } from "../audio/denoise";
import { decodeBlob, encodeWav, getCtx } from "../audio/wav";

export default function Editor() {
  const { id } = useParams();
  const nav = useNavigate();
  const [p, setP] = useState<Project | null>(null);
  const [raw, setRaw] = useState<AudioBuffer | null>(null);
  const [clean, setClean] = useState<AudioBuffer | null>(null);
  const [hearClean, setHearClean] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [head, setHead] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const src = useRef<AudioBufferSourceNode | null>(null);
  const started = useRef({ at: 0, offset: 0 });
  const raf = useRef(0);

  useEffect(() => {
    (async () => {
      const proj = id ? await getProject(id) : undefined;
      if (!proj) { setError("We couldn't find that project. It may have been deleted."); return; }
      setP(proj);
      setRaw(await decodeBlob(proj.raw));
    })();
    return () => { stopPlay(); };
    // eslint-disable-next-line
  }, [id]);

  // Re-run cleanup (debounced) when strength or high-pass changes.
  const s = p?.settings;
  useEffect(() => {
    if (!raw || !s) return;
    setProcessing(true);
    const t = setTimeout(async () => {
      setClean(await cleanBuffer(raw, { strength: s.strength, highpass: s.highpass }));
      setProcessing(false);
    }, 300);
    return () => clearTimeout(t);
  }, [raw, s?.strength, s?.highpass]); // eslint-disable-line

  const active = s?.enabled && hearClean && clean ? clean : raw;
  const end = s && s.trimEnd > 0 ? s.trimEnd : raw?.duration ?? 0;

  function update(patch: Partial<Project["settings"]>) {
    if (!p) return;
    const next = { ...p, settings: { ...p.settings, ...patch }, updatedAt: Date.now() };
    setP(next);
    saveProject(next);
  }

  function stopPlay() {
    cancelAnimationFrame(raf.current);
    try { src.current?.stop(); } catch { /* already stopped */ }
    src.current = null;
    setPlaying(false);
  }

  function play(fromOffset?: number) {
    if (!active || !s) return;
    const ctx = getCtx();
    if (ctx.state === "suspended") ctx.resume();
    const offset = Math.min(Math.max(fromOffset ?? s.trimStart, s.trimStart), end - 0.01);
    stopPlay();
    const node = ctx.createBufferSource();
    node.buffer = active;
    node.connect(ctx.destination);
    node.start(0, offset, end - offset);
    node.onended = () => { if (src.current === node) { setPlaying(false); setHead(0); } };
    src.current = node;
    started.current = { at: ctx.currentTime, offset };
    setPlaying(true);
    const tick = () => { setHead(started.current.offset + (ctx.currentTime - started.current.at)); raf.current = requestAnimationFrame(tick); };
    tick();
  }

  function toggleAB() {
    const pos = head;
    const was = playing;
    setHearClean((v) => !v);
    // Restart on the other version at the same position after state applies.
    if (was) setTimeout(() => play(pos), 0);
  }

  function exportWav() {
    if (!active || !s || !p) return;
    const out = applyEdits(active, s);
    const url = URL.createObjectURL(encodeWav(out));
    const a = document.createElement("a");
    a.href = url; a.download = `${p.name}${s.enabled && hearClean ? "-clean" : ""}.wav`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  if (error) return <div className="note err" role="alert">{error}</div>;
  if (!p || !s || !raw) return <p className="muted">Loading…</p>;

  return (
    <div className="grid gap-6">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <label className="field" style={{ flex: 1, minWidth: 220 }}>Project name
          <input type="text" value={p.name} onChange={(e) => { const next = { ...p, name: e.target.value, updatedAt: Date.now() }; setP(next); saveProject(next); }} />
        </label>
        <p className="muted">{fmtTime(raw.duration)} · {Math.round(raw.sampleRate / 1000)} kHz</p>
      </div>

      <div className="panel grid gap-4">
        <Waveform buffer={active} trimStart={s.trimStart} trimEnd={s.trimEnd} playhead={playing ? head : 0} />
        <div className="flex gap-2 flex-wrap items-center">
          <button className="btn primary" onClick={() => (playing ? stopPlay() : play())}>{playing ? "Stop" : "Play"}</button>
          <div className="flex gap-1" role="group" aria-label="Compare versions">
            <button className={"btn" + (!hearClean || !s.enabled ? " primary" : "")} onClick={() => hearClean && toggleAB()} aria-pressed={!hearClean}>Original</button>
            <button className={"btn" + (hearClean && s.enabled ? " primary" : "")} onClick={() => !hearClean && toggleAB()} aria-pressed={hearClean} disabled={!s.enabled}>Cleaned</button>
          </div>
          {processing && <span className="muted" style={{ fontSize: 14 }}>Updating cleanup…</span>}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="panel grid gap-4">
          <h3 style={{ fontSize: 20 }}>Noise reduction</h3>
          <label className="flex items-center gap-3" style={{ fontWeight: 500 }}>
            <input type="checkbox" checked={s.enabled} onChange={(e) => update({ enabled: e.target.checked })} /> Reduce noise
          </label>
          <label className="field">Strength: {Math.round(s.strength * 100)}%
            <input type="range" min={0} max={1} step={0.05} value={s.strength} disabled={!s.enabled} onChange={(e) => update({ strength: +e.target.value })} />
          </label>
          <label className="flex items-center gap-3" style={{ fontWeight: 500 }}>
            <input type="checkbox" checked={s.highpass} disabled={!s.enabled} onChange={(e) => update({ highpass: e.target.checked })} /> Remove low rumble
          </label>
          <p className="muted" style={{ fontSize: 14 }}>If the voice sounds thin or robotic, lower the strength.</p>
        </div>

        <div className="panel grid gap-4">
          <h3 style={{ fontSize: 20 }}>Trim and fade</h3>
          <label className="field">Start: {s.trimStart.toFixed(1)} s
            <input type="range" min={0} max={raw.duration} step={0.1} value={s.trimStart} onChange={(e) => update({ trimStart: Math.min(+e.target.value, end - 0.2) })} />
          </label>
          <label className="field">End: {end.toFixed(1)} s
            <input type="range" min={0} max={raw.duration} step={0.1} value={end} onChange={(e) => update({ trimEnd: Math.max(+e.target.value, s.trimStart + 0.2) })} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="field">Fade in: {s.fadeIn.toFixed(1)} s
              <input type="range" min={0} max={5} step={0.1} value={s.fadeIn} onChange={(e) => update({ fadeIn: +e.target.value })} />
            </label>
            <label className="field">Fade out: {s.fadeOut.toFixed(1)} s
              <input type="range" min={0} max={5} step={0.1} value={s.fadeOut} onChange={(e) => update({ fadeOut: +e.target.value })} />
            </label>
          </div>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button className="btn primary" onClick={exportWav} disabled={processing}>Download WAV</button>
        <button className="btn danger" onClick={async () => { if (confirm("Delete this project? This can't be undone.")) { stopPlay(); await deleteProject(p.id); nav("/dashboard"); } }}>Delete project</button>
      </div>
    </div>
  );
}
