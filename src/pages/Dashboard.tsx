import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, FileAudio, Mic, MoreHorizontal, Search, Trash2, Upload } from "lucide-react";
import { Project, deleteProject, fmtTime, getAppSettings, listProjects, newId, saveProject } from "../db";
import { decodeBlob, encodeWav } from "../audio/wav";
import { Button, ButtonLink } from "../components/ui/Button";
import { Banner } from "../components/ui/Toast";
import { ConfirmDialog } from "../components/ui/Modal";
import { UsageBar } from "../components/ui/Meter";

/** Decorative bars derived from duration and id only, so rows render without decoding audio. */
function Thumb({ id, duration }: { id: string; duration: number }) {
  const bars = useMemo(() => {
    let seed = Array.from(id).reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 7;
    const n = Math.min(24, Math.max(8, Math.round(duration / 4) + 8));
    return Array.from({ length: n }, () => 0.2 + ((seed = (seed * 16807) % 2147483647) / 2147483647) * 0.8);
  }, [id, duration]);
  return (
    <svg viewBox="0 0 96 40" className="h-10 w-24 shrink-0" aria-hidden="true">
      {bars.map((h, i) => {
        const w = 96 / bars.length;
        return <rect key={i} x={i * w + w * 0.2} y={20 - h * 18} width={w * 0.6} height={h * 36} rx={w * 0.3} fill="var(--wave)" />;
      })}
    </svg>
  );
}

function RowMenu({ project, onDelete }: { project: Project; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;
    first.current?.focus();
    const onDown = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const item = "flex min-h-[44px] w-full items-center gap-2 rounded-[6px] px-3 text-left font-medium no-underline hover:bg-mist";
  return (
    <div ref={wrap} className="relative">
      <button ref={trigger} type="button" aria-haspopup="menu" aria-expanded={open} aria-label={`Actions for ${project.name}`}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-control text-soft hover:bg-mist hover:text-ink">
        <MoreHorizontal size={20} aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" aria-label={`Actions for ${project.name}`}
          className="absolute right-0 top-12 z-20 flex w-44 flex-col rounded-control border border-line bg-surface p-1 shadow-soft">
          <Link ref={first} role="menuitem" to={`/project/${project.id}`} className={`${item} text-ink`}>
            <ArrowUpRight size={18} aria-hidden="true" />Open
          </Link>
          <button role="menuitem" type="button" className={`${item} text-rec hover:bg-rec-wash`} onClick={() => { setOpen(false); onDelete(); }}>
            <Trash2 size={18} aria-hidden="true" />Delete
          </button>
        </div>
      )}
    </div>
  );
}

function Row({ p, onDelete }: { p: Project; onDelete: () => void }) {
  return (
    <li className="flex items-center gap-4 border-b border-line py-3 pr-1 last:border-b-0">
      <Link to={`/project/${p.id}`} className="group flex min-h-[56px] min-w-0 flex-1 items-center gap-4 rounded-control text-ink no-underline">
        <span className="hidden sm:block"><Thumb id={p.id} duration={p.duration} /></span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-display text-lg font-bold group-hover:text-tide">{p.name}</span>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-soft">
            <span className="tabular">{fmtTime(p.duration)}</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-line px-2 text-ink">
              {p.source === "recording" ? <Mic size={12} aria-hidden="true" /> : <FileAudio size={12} aria-hidden="true" />}
              {p.source === "recording" ? "Recorded" : "Imported"}
            </span>
            <time dateTime={new Date(p.updatedAt).toISOString()}>{new Date(p.updatedAt).toLocaleDateString()}</time>
          </span>
        </span>
      </Link>
      <RowMenu project={p} onDelete={onDelete} />
    </li>
  );
}

function Skeleton() {
  return (
    <ul aria-hidden="true" className="flex flex-col">
      {[0, 1, 2].map((i) => (
        <li key={i} className="flex items-center gap-4 border-b border-line py-4 last:border-b-0">
          <span className="skeleton hidden h-10 w-24 sm:block" />
          <span className="flex flex-1 flex-col gap-2"><span className="skeleton h-5 w-2/5" /><span className="skeleton h-4 w-1/4" /></span>
        </li>
      ))}
    </ul>
  );
}

export default function Dashboard() {
  const nav = useNavigate();
  const [items, setItems] = useState<Project[] | null>(null);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"new" | "name">("new");
  const [usage, setUsage] = useState<{ used: number; quota: number } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const load = async () => {
    setItems(await listProjects());
    const est = await navigator.storage?.estimate?.();
    if (est) setUsage({ used: est.usage || 0, quota: est.quota || 0 });
  };
  useEffect(() => { load(); }, []);

  const shown = useMemo(() => {
    const f = (items || []).filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
    return f.sort((a, b) => (sort === "new" ? b.updatedAt - a.updatedAt : a.name.localeCompare(b.name)));
  }, [items, q, sort]);

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setBusy(true); setError("");
    try {
      const buf = await decodeBlob(f);
      const app = await getAppSettings();
      const now = Date.now();
      const id = newId();
      await saveProject({
        id, name: f.name.replace(/\.[^.]+$/, ""), createdAt: now, updatedAt: now,
        duration: buf.duration, sampleRate: buf.sampleRate, source: "import", raw: encodeWav(buf),
        settings: { enabled: true, strength: app.defaultStrength, highpass: true, trimStart: 0, trimEnd: 0, fadeIn: 0, fadeOut: 0 }
      });
      nav(`/project/${id}`);
    } catch {
      setError("We couldn't read that file. Try a WAV, MP3 or M4A file.");
    } finally { setBusy(false); }
  }

  async function confirmDelete() {
    if (!pending) return;
    setDeleting(true);
    await deleteProject(pending.id);
    setDeleting(false); setPending(null);
    load();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl md:text-2xl">Projects</h1>
          {items && items.length > 0 && <p className="text-soft">{items.length} {items.length === 1 ? "project" : "projects"} on this device</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => file.current?.click()} disabled={busy} icon={<Upload size={18} aria-hidden="true" />}>
            {busy ? "Importing…" : "Import file"}
          </Button>
          <ButtonLink to="/studio" variant="primary" icon={<Mic size={18} aria-hidden="true" />}>New recording</ButtonLink>
          <input ref={file} type="file" accept="audio/*" hidden onChange={onImport} aria-label="Import an audio file" />
        </div>
      </div>

      {error && <Banner tone="error" title={error} onDismiss={() => setError("")}>Pick a different file, or convert it to WAV and import again.</Banner>}

      {items && items.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search projects</span>
            <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-soft" />
            <input type="search" className="input pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a project" />
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            Sort by
            <select className="input w-auto" value={sort} onChange={(e) => setSort(e.target.value as "new" | "name")}>
              <option value="new">Newest first</option><option value="name">Name</option>
            </select>
          </label>
        </div>
      )}

      <section aria-label="Project list" aria-busy={items === null} className="rounded-panel border border-line bg-surface px-4 md:px-6">
        {items === null && <Skeleton />}
        {items && items.length === 0 && (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <Mic size={28} className="text-tide" aria-hidden="true" />
            <h2 className="text-xl">No projects yet</h2>
            <p className="max-w-[40ch] text-soft">Record something or import a file to get started.</p>
            <ButtonLink to="/studio" variant="primary" icon={<Mic size={18} aria-hidden="true" />}>Start recording</ButtonLink>
          </div>
        )}
        {items && items.length > 0 && shown.length === 0 && (
          <p className="py-10 text-center text-soft">No projects match &ldquo;{q}&rdquo;.</p>
        )}
        {shown.length > 0 && (
          <ul className="flex flex-col">{shown.map((p) => <Row key={p.id} p={p} onDelete={() => setPending(p)} />)}</ul>
        )}
      </section>

      {usage && usage.quota > 0 && (
        <div className="flex max-w-md flex-col gap-2">
          <UsageBar label="Storage used on this device" value={usage.used / usage.quota} />
          <p className="tabular text-sm text-soft">
            Storage used on this device: {(usage.used / 1048576).toFixed(1)} MB of {(usage.quota / 1048576 / 1024).toFixed(1)} GB available.
          </p>
        </div>
      )}

      <ConfirmDialog open={pending !== null} title={`Delete "${pending?.name ?? ""}"?`} confirmLabel="Delete project"
        onConfirm={confirmDelete} onClose={() => setPending(null)} busy={deleting}>
        This removes the recording and its settings from this device. This can&apos;t be undone.
      </ConfirmDialog>
    </div>
  );
}
