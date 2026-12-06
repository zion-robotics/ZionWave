# Testing

## Layers
| Layer | Tool | Covers |
|---|---|---|
| Typecheck | `npm run typecheck` | All code |
| Unit (planned) | Vitest | `wav.ts` round-trip, `applyEdits` lengths and fades, gate gain on synthetic signals, db wrapper with fake-indexeddb |
| Component (planned) | Testing Library | Dashboard empty state, Editor controls |
| E2E (planned) | Playwright with fake mic flags | Record → save → export |
| Listening | Manual | Quality of cleanup on real samples |

## Listening checklist
Test files: steady hiss, fan hum, keyboard clicks, room echo, music with vocals, already clean speech.
- Does clean speech stay unchanged at default strength?
- Does strength 100% damage the voice?
- Are there clicks at gate transitions?

## Browser and device matrix
Chrome, Edge, Firefox, Safari on desktop; Chrome on Android; Safari on iOS (installed and in-browser).

## iOS Safari checklist
- Mic permission prompt appears after a tap.
- AudioContext resumes after a user gesture.
- MediaRecorder produces mp4/aac and decodes.
- Recording continues with the screen on; check behavior when backgrounded.
- IndexedDB survives app restart; note Safari may evict data after long inactivity.

## Release gate
Typecheck passes, the flows in ui-ux.md work on two browsers, no console errors, changelog updated.
