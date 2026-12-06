# Product Requirements: ZionWave

## Problem
Recordings made on laptops and phones are often noisy and unclear (hiss, hum, room noise, echo). Fixing them needs desktop audio tools that are hard to learn.

## Target users
- Podcasters and interviewers recording on a laptop
- Students and teachers recording lectures and voice notes
- Musicians capturing quick demos
- Anyone with an existing noisy recording

## Goals (v1)
1. Record audio in the browser with noise reduction available while recording.
2. Import a file and reduce its noise.
3. Let the user compare original and cleaned audio.
4. Trim, fade and export the result.
5. Work offline as an installed PWA, with no server and no upload.

## Non-goals (v1)
Accounts, cloud sync, sharing links, stem separation, multitrack editing, MP3 export, transcription.

## Functional requirements
| ID | Requirement | Priority |
|---|---|---|
| F1 | Record from a selectable microphone | Must |
| F2 | Live input level meter, clipping warning, room-noise indicator | Must |
| F3 | Noise reduction toggle and strength slider | Must |
| F4 | Always save the raw take | Must |
| F5 | Import WAV, MP3, M4A and similar | Must |
| F6 | Original vs cleaned playback | Must |
| F7 | Trim and fade | Must |
| F8 | WAV export | Must |
| F9 | Projects saved locally and listed on a dashboard | Must |
| F10 | PWA install and offline use | Should |
| F11 | MP3 export | Should (v1.0.1) |

## Non-functional requirements
- Audio never leaves the device.
- Cleanup of a 5-minute file finishes in under 30 seconds on a mid-range laptop.
- Keyboard accessible, visible focus, respects reduced motion.
- Works on current Chrome, Edge, Firefox, Safari (desktop), and Chrome/Safari on mobile.

## Success metrics
- Share of sessions that end in an export
- Median time from first visit to first export
- Share of users who keep cleanup enabled
- Return visits within 7 days

## Risks
| Risk | Mitigation |
|---|---|
| Baseline cleanup is weaker than neural denoising | Ship RNNoise in v1.1 behind the same interface |
| iOS Safari audio quirks | Test early, see testing.md |
| Browser storage can be cleared by the user or browser | Warn in UI, add export, cloud sync in v2 |
