# ADR 0002: Baseline denoiser first, RNNoise next

**Status:** Accepted

**Context:** Neural denoising needs a WASM build and an AudioWorklet, which are hard to verify without testing on real devices.

**Decision:** Ship a dependency-free high-pass plus adaptive gate in v0.1 behind a small interface. Replace or supplement with RNNoise in v0.2.

**Consequences:** The scaffold runs with zero audio dependencies. Quality is weaker when noise overlaps speech. Users get a strength slider to avoid over-processing.
