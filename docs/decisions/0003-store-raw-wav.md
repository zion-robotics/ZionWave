# ADR 0003: Store raw audio as WAV, recompute cleanup

**Status:** Accepted

**Context:** Users should be able to change cleanup settings at any time.

**Decision:** Store the untouched take as 16-bit WAV and only save settings. Recompute cleaned audio on demand.

**Consequences:** Non-destructive editing. WAV is large (about 10 MB per minute at 44.1 kHz stereo), so storage use is shown on the dashboard. Compression (FLAC or Opus) can be added later via a migration.
