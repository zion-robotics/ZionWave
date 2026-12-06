# Audio pipeline

## Recording
```
Mic → getUserMedia (optional browser noise suppression, echo cancel, AGC)
    ├→ AnalyserNode → level meter, clipping (peak > 0.98), room noise (smoothed RMS)
    └→ MediaRecorder → blob → decode → WAV (raw)
```
- Room noise labels: Quiet (RMS < 0.012), Moderate, Loud (> 0.05).
- The browser filter is the "live" noise reduction in v0.1. It varies by browser. RNNoise replaces it in v0.2.
- The saved take also gets the strength-based cleanup in the editor.

## Cleanup (offline, per project)
1. **High-pass at 80 Hz** (OfflineAudioContext biquad). Removes rumble and mains hum below the voice range.
2. **Adaptive gate:**
   - Split into 20 ms frames, compute RMS.
   - Noise floor = 10th percentile of frame RMS.
   - Threshold = floor × (1.5 + 3 × strength).
   - Frames under the threshold are attenuated to `1 − 0.92 × strength`.
   - Gain opens fast and closes slowly, then is interpolated per sample to avoid clicks.

**Known limits:** a gate cannot remove noise that happens while someone is speaking. Neural denoising (RNNoise) handles that and is planned for v0.2.

## Edit and export
Trim and fades are applied at export time (`applyEdits`). Output is 16-bit PCM WAV at the source sample rate.

## Playback
`AudioBufferSourceNode` plays the raw or cleaned buffer. Switching A/B restarts from the current position.
