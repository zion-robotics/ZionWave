# ADR 0001: Browser-only for v1

**Status:** Accepted

**Context:** The app must be cheap to run and quick to ship. Vercel cannot run GPU workloads.

**Decision:** Do all processing in the browser. No backend in v1.

**Consequences:** Strong privacy and near-zero hosting cost. No accounts, sync or sharing. Heavy features (stem separation) are slower on weak devices and move to a cloud option in v2.
