import { useEffect, useState } from "react";
import { Download, Monitor, Moon, Sun, Trash2 } from "lucide-react";
import { AppSettings, DEFAULT_APP_SETTINGS, clearProjects, getAppSettings, saveAppSettings } from "../db";
import { Button } from "../components/ui/Button";
import { Panel } from "../components/ui/Panel";
import { Slider } from "../components/ui/Slider";
import { Toggle } from "../components/ui/Toggle";
import { Segmented } from "../components/ui/Segmented";
import { Banner } from "../components/ui/Toast";
import { ConfirmDialog } from "../components/ui/Modal";
import { setTheme, useThemeChoice, type ThemeChoice } from "../components/ui/theme";

interface InstallEvent extends Event { prompt: () => Promise<void> }

export default function Settings() {
  const [s, setS] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const [msg, setMsg] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const theme = useThemeChoice();

  useEffect(() => {
    getAppSettings().then(setS);
    const h = (e: Event) => { e.preventDefault(); setInstall(e as InstallEvent); };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);

  const set = (patch: Partial<AppSettings>) => { const n = { ...s, ...patch }; setS(n); saveAppSettings(n); };

  async function deleteAll() {
    setBusy(true);
    await clearProjects();
    setBusy(false); setConfirmOpen(false);
    setMsg("All projects deleted.");
  }

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <h1 className="text-xl md:text-2xl">Settings</h1>

      <Panel title="Defaults for new projects">
        <div className="flex flex-col gap-5">
          <Slider label="Noise reduction strength" value={s.defaultStrength} min={0} max={1} step={0.05}
            display={`${Math.round(s.defaultStrength * 100)}%`} onChange={(v) => set({ defaultStrength: v })} />
          <Toggle label="Use the browser's noise filter while recording" checked={s.browserSuppression}
            onChange={(v) => set({ browserSuppression: v })} />
        </div>
      </Panel>

      <Panel title="Appearance" description="System follows your device. A manual choice lasts until you reload the page.">
        <Segmented<ThemeChoice> label="Theme" value={theme} onChange={setTheme} size="lg" options={[
          { value: "system", label: <><Monitor size={16} aria-hidden="true" />System</> },
          { value: "light", label: <><Sun size={16} aria-hidden="true" />Light</> },
          { value: "dark", label: <><Moon size={16} aria-hidden="true" />Dark</> }
        ]} />
      </Panel>

      <Panel title="Install app" description="Installed, ZionWave opens in its own window and works offline.">
        {install
          ? <Button variant="primary" onClick={() => install.prompt()} icon={<Download size={18} aria-hidden="true" />}>Install ZionWave</Button>
          : <p className="max-w-prose text-soft">To install, use your browser&apos;s menu and choose &ldquo;Install app&rdquo; or &ldquo;Add to Home Screen&rdquo;.</p>}
      </Panel>

      <Panel title="Your data" description="Projects are stored only in this browser. Deleting them can't be undone.">
        <div className="flex flex-col items-start gap-4">
          <Button variant="danger" onClick={() => { setMsg(""); setConfirmOpen(true); }} icon={<Trash2 size={18} aria-hidden="true" />}>
            Delete all projects
          </Button>
          {msg && <Banner tone="success" title={msg} onDismiss={() => setMsg("")} />}
        </div>
      </Panel>

      <ConfirmDialog open={confirmOpen} title="Delete all projects on this device?" confirmLabel="Delete all projects"
        onConfirm={deleteAll} onClose={() => setConfirmOpen(false)} busy={busy}>
        Every recording and import stored in this browser will be removed. This can&apos;t be undone.
      </ConfirmDialog>
    </div>
  );
}
