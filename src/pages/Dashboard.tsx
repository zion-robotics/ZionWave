import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Project, deleteProject, fmtTime, getAppSettings, listProjects, newId, saveProject } from "../db";
import { decodeBlob, encodeWav } from "../audio/wav";

export default function Dashboard() {
  const nav = useNavigate();
  const [items, setItems] = useState<Project[] | null>(null);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"new" | "name">("new");
  const [usage, setUsage] = useState<{ used: number; quota: number } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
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

  return (
    <div className="grid gap-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <h1 style={{ fontSize: 36 }}>Projects</h1>
        <div className="flex gap-2">
          <button className="btn" onClick={() => file.current?.click()} disabled={busy}>{busy ? "Importing…" : "Import file"}</button>
          <Link className="btn primary" to="/studio">New recording</Link>
          <input ref={file} type="file" accept="audio/*" hidden onChange={onImport} />
        </div>
      </div>
      {error && <div className="note err" role="alert">{error}</div>}

      {items && items.length > 0 && (
        <div className="flex gap-3 flex-wrap">
          <label className="field" style={{ flex: 1, minWidth: 200 }}>Search
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a project" />
          </label>
          <label className="field">Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value as "new" | "name")}>
              <option value="new">Newest first</option><option value="name">Name</option>
            </select>
          </label>
        </div>
      )}

      {items && items.length === 0 && (
        <div className="panel grid gap-3" style={{ textAlign: "center", padding: 40 }}>
          <h2 style={{ fontSize: 26 }}>No projects yet</h2>
          <p className="muted">Record something or import a file to get started.</p>
          <div className="flex gap-2 justify-center"><Link className="btn primary" to="/studio">Start recording</Link></div>
        </div>
      )}

      <div className="grid gap-3">
        {shown.map((p) => (
          <div key={p.id} className="panel flex items-center justify-between gap-3 flex-wrap">
            <Link to={`/project/${p.id}`} style={{ color: "inherit", textDecoration: "none", flex: 1, minWidth: 180 }}>
              <h3 style={{ fontSize: 20 }}>{p.name}</h3>
              <p className="muted" style={{ fontSize: 14 }}>
                {fmtTime(p.duration)} · {p.source === "recording" ? "Recorded" : "Imported"} · {new Date(p.updatedAt).toLocaleDateString()}
              </p>
            </Link>
            <button className="btn danger" onClick={async () => { if (confirm(`Delete "${p.name}"? This can't be undone.`)) { await deleteProject(p.id); load(); } }}>Delete</button>
          </div>
        ))}
      </div>

      {usage && usage.quota > 0 && (
        <p className="muted" style={{ fontSize: 14 }}>
          Storage used on this device: {(usage.used / 1048576).toFixed(1)} MB of {(usage.quota / 1048576 / 1024).toFixed(1)} GB available.
        </p>
      )}
    </div>
  );
}
