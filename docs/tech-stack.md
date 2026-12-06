# Tech stack

| Layer | Choice | Why |
|---|---|---|
| Language | TypeScript | Catches audio-buffer and state mistakes early |
| UI | React 18 | Works with v0 and Lovable output |
| Build | Vite 5 | Fast dev server, static output for Vercel |
| Routing | React Router 6 | Simple SPA routes |
| Styling | Tailwind 3 plus CSS variables in `index.css` | Utilities for layout, tokens for theme |
| Audio | Web Audio API, MediaRecorder | Built in, no dependencies |
| Storage | IndexedDB (own wrapper) | Stores large blobs, no dependency |
| Offline | Service worker, web manifest | PWA install |
| Hosting | Vercel | Static hosting, HTTPS by default |
| Planned | RNNoise WASM, ONNX Runtime Web, lamejs | v0.2, v1.1, v1.0 |

Fonts: Bricolage Grotesque (headings) and Public Sans (body), loaded from Google Fonts. Self-host them if you need full offline first load.
