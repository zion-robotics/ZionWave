# Changelog

Format follows Keep a Changelog. Versions follow SemVer.

## [0.1.0] - 2026-12-06
### Added
- Landing page with before/after demo, privacy section, FAQ
- Dashboard with search, sort, import, storage usage
- Studio: mic test, level meter, clipping warning, room-noise label, device picker, browser noise filter, record
- Editor: waveform, original/cleaned playback, strength slider, high-pass, trim, fades, WAV export
- Local projects in IndexedDB (schema v1); raw take always kept
- PWA manifest and service worker
- Documentation set

### Known limits
- Cleanup is a baseline filter, not neural denoising
- WAV export only
- No dark theme, no stem separation
