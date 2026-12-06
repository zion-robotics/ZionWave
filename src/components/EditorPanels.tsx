import type { CleanupSettings } from "../db";
import { Panel } from "./ui/Panel";
import { Slider } from "./ui/Slider";
import { Toggle } from "./ui/Toggle";

type Update = (patch: Partial<CleanupSettings>) => void;

export function NoisePanel({ s, update }: { s: CleanupSettings; update: Update }) {
  return (
    <Panel title="Noise reduction" description="If the voice sounds thin or robotic, lower the strength.">
      <div className="flex flex-col gap-5">
        <Toggle label="Reduce noise" checked={s.enabled} onChange={(v) => update({ enabled: v })} />
        <Slider label="Strength" value={s.strength} min={0} max={1} step={0.05} disabled={!s.enabled}
          display={`${Math.round(s.strength * 100)}%`} onChange={(v) => update({ strength: v })} />
        <Toggle label="Remove low rumble" hint="Cuts traffic, air conditioning and desk thumps." checked={s.highpass}
          disabled={!s.enabled} onChange={(v) => update({ highpass: v })} />
      </div>
    </Panel>
  );
}

export function TrimPanel({ s, duration, end, update }: { s: CleanupSettings; duration: number; end: number; update: Update }) {
  const sec = (v: number) => `${v.toFixed(1)} s`;
  const spoken = (v: number) => `${v.toFixed(1)} seconds`;
  return (
    <Panel title="Trim and fade">
      <div className="flex flex-col gap-5">
        <Slider label="Start" value={s.trimStart} min={0} max={duration} step={0.1} display={sec(s.trimStart)} valueText={spoken(s.trimStart)}
          onChange={(v) => update({ trimStart: Math.min(v, end - 0.2) })} />
        <Slider label="End" value={end} min={0} max={duration} step={0.1} display={sec(end)} valueText={spoken(end)}
          onChange={(v) => update({ trimEnd: Math.max(v, s.trimStart + 0.2) })} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Slider label="Fade in" value={s.fadeIn} min={0} max={5} step={0.1} display={sec(s.fadeIn)} valueText={spoken(s.fadeIn)}
            onChange={(v) => update({ fadeIn: v })} />
          <Slider label="Fade out" value={s.fadeOut} min={0} max={5} step={0.1} display={sec(s.fadeOut)} valueText={spoken(s.fadeOut)}
            onChange={(v) => update({ fadeOut: v })} />
        </div>
      </div>
    </Panel>
  );
}
