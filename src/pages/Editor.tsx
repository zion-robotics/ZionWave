import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Download, Loader2, Play, Square, Trash2 } from "lucide-react";
import Waveform from "../components/Waveform";
import { Project, deleteProject, fmtTime, getProject, saveProject } from "../db";
import { applyEdits, cleanBuffer } from "../audio/denoise";
import { decodeBlob, encodeWav, getCtx } from "../audio/wav";
import { Button, ButtonLink } from "../components/ui/Button";
import { Segmented } from "../components/ui/Segmented";
import { Banner } from "../components/ui/Toast";
import { ConfirmDialog } from "../components/ui/Modal";
import { NoisePanel, TrimPanel } from "../components/EditorPanels";

function isTyping(el: EventTarget | null) {
  const t = el as HTMLElement | null;
  return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.tagName === "BUTTON" || t.isContentEditable);
}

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
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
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

  // Always points at the latest render's play/stop so deferred calls use the current buffer.
  const latest = useRef({ play, stopPlay, playing });
  latest.current = { play, stopPlay, playing };

  function toggleAB() {
    const pos = head;
    const was = playing;
    setHearClean((v) => !v);
    // Restart on the other version at the same position after state applies.
    if (was) setTimeout(() => latest.current.play(pos), 0);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat || isTyping(e.target) || document.querySelector('[role="alertdialog"]')) return;
      e.preventDefault();
      if (latest.current.playing) latest.current.stopPlay(); else latest.current.play();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function exportWav() {
    if (!active || !s || !p) return;
    const out = applyEdits(active, s);
    const url = URL.createObjectURL(encodeWav(out));
    const a = document.createElement("a");
    a.href = url; a.download = `${p.name}${s.enabled && hearClean ? "-clean" : ""}.wav`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  async function confirmDelete() {
    if (!p) return;
    setDeleting(true);
    stopPlay();
    await deleteProject(p.id);
    nav("/dashboard");
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-4">
        <Banner tone="error" title={error}>Go back to your projects and open another one.</Banner>
        <ButtonLink to="/dashboard">Back to projects</ButtonLink>
      </div>
    );
  }
  if (!p || !s || !raw) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <p className="sr-only" role="status">Loading…</p>
        <div className="skeleton h-12 w-2/3" />
        <div className="skeleton h-[260px] w-full rounded-panel" />
      </div>
    );
  }

  const cleanedOn = hearClean && s.enabled;
  const actions = (
    <>
      <Button variant="primary" onClick={exportWav} disabled={processing} icon={<Download size={18} aria-hidden="true" />} className="flex-1 md:flex-none">
        Download WAV
      </Button>
      <Button variant="danger" onClick={() => setConfirmOpen(true)} icon={<Trash2 size={18} aria-hidden="true" />} className="flex-1 md:flex-none">
        Delete project
      </Button>
    </>
  );

  return (
    <div className="flex flex-col gap-6 pb-20 md:pb-0">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-semibold sm:min-w-[260px]">
          Project name
          <input type="text" className="input font-display text-lg font-bold" value={p.name}
            onChange={(e) => { const next = { ...p, name: e.target.value, updatedAt: Date.now() }; setP(next); saveProject(next); }} />
        </label>
        <p className="tabular pb-3 text-soft">{fmtTime(raw.duration)} · {Math.round(raw.sampleRate / 1000)} kHz</p>
      </div>

      <section aria-label="Waveform and playback" className="flex flex-col gap-4 rounded-panel border border-line bg-surface p-4 md:p-6">
        <Waveform buffer={active} trimStart={s.trimStart} trimEnd={s.trimEnd} playhead={playing ? head : 0} height={220} />
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => (playing ? stopPlay() : play())} aria-keyshortcuts="Space"
            icon={playing ? <Square size={16} aria-hidden="true" fill="currentColor" /> : <Play size={16} aria-hidden="true" fill="currentColor" />}>
            {playing ? "Stop" : "Play"}
          </Button>
          <Segmented label="Compare versions" value={cleanedOn ? "clean" : "orig"}
            onChange={(v) => { if ((v === "clean") !== hearClean || (v === "orig" && !s.enabled)) toggleAB(); }}
            options={[{ value: "orig", label: "Original" }, { value: "clean", label: "Cleaned", disabled: !s.enabled }]} />
          <span className="tabular text-sm text-soft">{playing ? fmtTime(head) : ""}</span>
          <span role="status" aria-live="polite" className="inline-flex items-center gap-2 text-sm text-soft">
            {processing && <><Loader2 size={16} className="animate-spin" aria-hidden="true" />Updating cleanup…</>}
          </span>
        </div>
        <p className="hidden text-sm text-soft md:block">Press Space to play or stop.</p>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <NoisePanel s={s} update={update} />
        <TrimPanel s={s} duration={raw.duration} end={end} update={update} />
      </div>

      <div className="hidden gap-2 md:flex">{actions}</div>
      <div className="fixed inset-x-0 z-30 flex gap-2 border-t border-line bg-surface px-4 py-3 md:hidden"
        style={{ bottom: "calc(64px + env(safe-area-inset-bottom))" }}>
        {actions}
      </div>

      <ConfirmDialog open={confirmOpen} title="Delete this project?" confirmLabel="Delete project"
        onConfirm={confirmDelete} onClose={() => setConfirmOpen(false)} busy={deleting}>
        This removes the recording and its settings from this device. This can&apos;t be undone.
      </ConfirmDialog>
    </div>
  );
}
