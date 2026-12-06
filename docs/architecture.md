# Architecture

## Overview
ZionWave v0.1 is a static single-page app. There is no backend. All audio work happens in the browser.

```
┌──────────────────────── Browser (PWA) ────────────────────────┐
│  UI (React)                                                   │
│   Landing · Dashboard · Studio · Editor · Settings            │
│        │                                                      │
│  Features ── recorder · importer · editor · exporter          │
│        │                                                      │
│  Audio layer (src/audio)                                      │
│   recorder.ts  → getUserMedia, MediaRecorder, AnalyserNode    │
│   denoise.ts   → high-pass + adaptive gate; trim/fade         │
│   wav.ts       → decode (Web Audio) and WAV encode            │
│        │                                                      │
│  Storage (src/db.ts) → IndexedDB: projects, settings          │
│  Service worker (public/sw.js) → offline shell                │
└───────────────────────────────────────────────────────────────┘
        Hosting: Vercel (static files only)
```

## Module boundaries
- **pages/**: screens and their state. No DSP code.
- **components/**: presentational pieces (Waveform, AppShell).
- **audio/**: pure audio functions. No React imports.
- **db.ts**: the only file that touches IndexedDB.

## Data flow
1. **Record:** mic → MediaRecorder (webm/mp4) → decode → AudioBuffer → WAV blob → saved as `raw`.
2. **Import:** file → decode → WAV blob → saved as `raw`.
3. **Edit:** `raw` → decode → `cleanBuffer` (debounced on slider change) → playback and export.
4. **Export:** active buffer → `applyEdits` → WAV → download.

Cleanup is non-destructive. Only the settings are stored; the cleaned audio is recomputed from `raw`.

## Extension points
- `NoiseEngine` (planned v0.2): `process(buffer, options) → buffer`, with baseline and RNNoise implementations.
- `Separator` (planned v1.1): `separate(buffer) → {vocals, drums, bass, other}`.
- `CloudClient` (planned v2.0): see api-contracts.md.

## Limits
Whole files are decoded into memory. Very long files (over about 60 minutes) may fail on low-memory phones. Chunked processing is planned.
