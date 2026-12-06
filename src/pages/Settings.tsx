import { useEffect, useState } from "react";
import { AppSettings, DEFAULT_APP_SETTINGS, clearProjects, getAppSettings, saveAppSettings } from "../db";

interface InstallEvent extends Event { prompt: () => Promise<void> }

export default function Settings() {
  const [s, setS] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    getAppSettings().then(setS);
    const h = (e: Event) => { e.preventDefault(); setInstall(e as InstallEvent); };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);

  const set = (patch: Partial<AppSettings>) => { const n = { ...s, ...patch }; setS(n); saveAppSettings(n); };

  return (
    <div className="grid gap-6" style={{ maxWidth: 640 }}>
      <h1 style={{ fontSize: 36 }}>Settings</h1>
      <div className="panel grid gap-4">
        <h3 style={{ fontSize: 20 }}>Defaults for new projects</h3>
        <label className="field">Noise reduction strength: {Math.round(s.defaultStrength * 100)}%
          <input type="range" min={0} max={1} step={0.05} value={s.defaultStrength} onChange={(e) => set({ defaultStrength: +e.target.value })} />
        </label>
        <label className="flex items-center gap-3" style={{ fontWeight: 500 }}>
          <input type="checkbox" checked={s.browserSuppression} onChange={(e) => set({ browserSuppression: e.target.checked })} />
          Use the browser's noise filter while recording
        </label>
      </div>

      <div className="panel grid gap-3">
        <h3 style={{ fontSize: 20 }}>Install</h3>
        {install
          ? <div><button className="btn primary" onClick={() => install.prompt()}>Install ZionWave</button></div>
          : <p className="muted">To install, use your browser's menu and choose "Install app" or "Add to Home Screen".</p>}
      </div>

      <div className="panel grid gap-3">
        <h3 style={{ fontSize: 20 }}>Your data</h3>
        <p className="muted">Projects are stored only in this browser. Deleting them can't be undone.</p>
        <div><button className="btn danger" onClick={async () => { if (confirm("Delete all projects on this device?")) { await clearProjects(); setMsg("All projects deleted."); } }}>Delete all projects</button></div>
        {msg && <p role="status">{msg}</p>}
      </div>
    </div>
  );
}
