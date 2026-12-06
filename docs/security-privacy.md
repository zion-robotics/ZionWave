# Security and privacy

## Privacy model
- No audio, text or analytics leave the device in v0.1. There is no backend.
- Projects live in the browser's IndexedDB. Users can delete all data in Settings.
- Microphone access is requested only after the user presses "Test microphone".

## Threats and handling
| Threat | Handling |
|---|---|
| Mic left on | Tracks are stopped on close and on leaving the page |
| Malicious audio files | Decoded by the browser's decoder, never executed |
| Data loss | Stored locally only; warn users; add export and sync later |
| Third-party scripts | None. Only Google Fonts is loaded (self-host to remove) |

## Hosting
HTTPS only (Vercel default), required for the microphone. Add security headers in `vercel.json` before public launch (CSP, `Permissions-Policy: microphone=(self)`).

## Licenses to check before adding
RNNoise (BSD), DeepFilterNet (MIT/Apache), Demucs (MIT, check model weights), lamejs (LGPL). Record each decision in `decisions/`.

## When cloud features arrive
Add a privacy policy, explicit upload consent, encrypted storage, and a deletion path.
