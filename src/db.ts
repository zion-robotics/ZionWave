// IndexedDB wrapper. Schema is versioned; see docs/schema.md.
export interface CleanupSettings {
  enabled: boolean; strength: number; highpass: boolean;
  trimStart: number; trimEnd: number; fadeIn: number; fadeOut: number;
}
export interface Project {
  id: string; name: string; createdAt: number; updatedAt: number;
  duration: number; sampleRate: number; source: "recording" | "import";
  settings: CleanupSettings; raw: Blob; // raw = untouched WAV
}
export interface AppSettings { defaultStrength: number; browserSuppression: boolean }

export const DEFAULT_APP_SETTINGS: AppSettings = { defaultStrength: 0.6, browserSuppression: true };
export const DB_NAME = "ZionWave";
export const DB_VERSION = 1;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = req.result;
      // Migrations: add `if (e.oldVersion < N)` blocks here for future versions.
      if (e.oldVersion < 1) {
        db.createObjectStore("projects", { keyPath: "id" });
        db.createObjectStore("settings");
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const r = fn(db.transaction(store, mode).objectStore(store));
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

export const listProjects = () => tx<Project[]>("projects", "readonly", (s) => s.getAll());
export const getProject = (id: string) => tx<Project | undefined>("projects", "readonly", (s) => s.get(id));
export const saveProject = (p: Project) => tx("projects", "readwrite", (s) => s.put(p));
export const deleteProject = (id: string) => tx("projects", "readwrite", (s) => s.delete(id));
export const clearProjects = () => tx("projects", "readwrite", (s) => s.clear());

export async function getAppSettings(): Promise<AppSettings> {
  const v = await tx<AppSettings | undefined>("settings", "readonly", (s) => s.get("app"));
  return { ...DEFAULT_APP_SETTINGS, ...(v || {}) };
}
export const saveAppSettings = (v: AppSettings) => tx("settings", "readwrite", (s) => s.put(v, "app"));

export const newId = () => crypto.randomUUID();
export const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
