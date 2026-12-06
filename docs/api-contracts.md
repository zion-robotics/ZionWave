# Contracts

## Internal module interfaces (v0.1)
```ts
// audio/wav.ts
decodeBlob(blob: Blob): Promise<AudioBuffer>
encodeWav(buf: AudioBuffer): Blob

// audio/denoise.ts
cleanBuffer(input: AudioBuffer, opts: { strength: number; highpass: boolean }): Promise<AudioBuffer>
applyEdits(buf: AudioBuffer, e: { trimStart; trimEnd; fadeIn; fadeOut }): AudioBuffer

// audio/recorder.ts
Recorder.open({ deviceId?, browserSuppression }): Promise<Recorder>
recorder.read(): { peak: number; rms: number }
recorder.start(); recorder.stop(): Promise<Blob>; recorder.close()

// db.ts
listProjects, getProject, saveProject, deleteProject, clearProjects, getAppSettings, saveAppSettings
```

## Planned interfaces
```ts
interface NoiseEngine { name: string; process(buf: AudioBuffer, o: { strength: number }): Promise<AudioBuffer> }
interface Separator   { separate(buf: AudioBuffer): Promise<Record<"vocals"|"drums"|"bass"|"other", AudioBuffer>> }
```

## Cloud API (v2.0, draft)
| Method | Path | Purpose |
|---|---|---|
| POST | `/api/uploads` | Get a signed upload URL |
| POST | `/api/jobs` | Start a job `{ fileId, type: "separate" \| "denoise" }` |
| GET | `/api/jobs/:id` | Job status and result URLs |
| POST | `/api/webhooks/gpu` | GPU provider callback |
| GET/PUT | `/api/projects/:id` | Sync project metadata |

Auth: bearer token from the auth provider. Jobs are idempotent by `(fileId, type, options hash)`.
