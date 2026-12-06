# Plan

| Version | Theme | Scope |
|---|---|---|
| v0.1.0 | Scaffold (this release) | Landing, dashboard, recorder, import, baseline cleanup, A/B, trim/fade, WAV export, local projects, PWA |
| v0.2.0 | Quality | RNNoise (WASM) for live and offline cleanup, noise profile capture, tests |
| v1.0.0 | Public release | MP3 export, dark theme, iOS polish, analytics-free feedback link |
| v1.1.0 | Separation (beta) | In-browser stem separation via ONNX Runtime Web, labeled experimental |
| v1.2.0 | Studio | De-reverb, voice enhancement, multitrack timeline |
| v2.0.0 | Cloud | Accounts, sync, GPU separation, sharing links |

## Next tasks (v0.2.0)
1. Implement `NoiseEngine` interface and wrap the current gate as `BaselineEngine`.
2. Add `RnnoiseEngine` using an AudioWorklet and a WASM build.
3. Add unit tests for `wav.ts`, `denoise.ts`, `db.ts`.
4. Add a real audio sample set and an A/B listening checklist.
5. Verify on iOS Safari and Android Chrome.

## Definition of done (any feature)
Typecheck passes, works on the browser matrix, docs updated, changelog entry added.
