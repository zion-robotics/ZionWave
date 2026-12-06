# UI and UX

## Page map
| Route | Page | Job |
|---|---|---|
| `/` | Landing | Explain the promise, demo it, send people to record |
| `/dashboard` | Projects | Find, open, delete projects; start a recording or import |
| `/studio` | Record | Test mic, set cleanup, record |
| `/project/:id` | Editor | Compare, adjust cleanup, trim, export |
| `/settings` | Settings | Defaults, install, delete data |

## Landing
Hero with promise and two buttons, a Before/After waveform demo, feature list, privacy statement, three-step how-it-works, FAQ, footer.

## Dashboard
Header with Import and New recording. Search and sort when projects exist. Project rows with name, length, source, date, delete. Storage usage line. Empty state with a single action.

## Studio
Idle: "Test microphone". Open: level meter with clipping warning and room-noise label, mic selector, browser noise-filter toggle, strength slider, large record button, timer. After stop: saves and opens the editor.

## Editor
Waveform, Play/Stop, Original/Cleaned toggle. Two panels: noise reduction (toggle, strength, remove rumble) and trim/fade. Download WAV and Delete project.

## Flows
1. First visit → Landing → Start recording → allow mic → record → Editor → Download.
2. Import → Dashboard → Import file → Editor → adjust → Download.
3. Return → Dashboard → open project → change strength → Download.

## Error states
- Mic blocked: explain how to allow it in site settings.
- No mic found: check the connection and other apps.
- Unreadable file: suggest WAV, MP3 or M4A.
- Save failed: free up storage.
