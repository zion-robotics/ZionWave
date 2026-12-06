# PWA

- **Manifest:** `public/manifest.webmanifest`, standalone display, starts at `/dashboard`.
- **Service worker:** `public/sw.js` registers in production only. Cache-first for same-origin GET requests, refreshed in the background. The cache name includes the version; bump it each release.
- **Offline:** after one online visit the app shell and assets load offline, and recording, cleanup and export need no network.
- **Icons:** v0.1 ships one SVG icon. Before public launch add PNG icons (192 and 512 px, plus a maskable version) for broader install support, especially iOS.
- **Install:** the Settings page shows an Install button when the browser offers one. iOS users use Share → Add to Home Screen.
- **Updates:** a new deploy installs a new worker; users see the new version on the next load.
- **Fonts:** Google Fonts are cached at runtime only if requested through the worker. Self-host them for guaranteed offline typography.
