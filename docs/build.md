# Build and deploy

## Requirements
Node 18 or newer, npm.

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
```
`localhost` counts as secure, so the microphone works in dev.

## Check and build
```bash
npm run typecheck
npm run build      # outputs dist/
npm run preview    # serve dist/ locally (test the PWA here)
```

## Deploy to Vercel
1. Push the repo to GitHub.
2. In Vercel, choose Add New → Project → import the repo.
3. Framework preset: Vite. Build command `npm run build`, output directory `dist`.
4. Deploy. `vercel.json` rewrites all routes to `index.html` so refreshes on `/dashboard` work.
5. Every push to `main` deploys to production; other branches get preview URLs.

## Environment variables
None in v0.1.

## Troubleshooting
- **Mic blocked:** site must be HTTPS or localhost; check browser site settings.
- **Old version after deploy:** the service worker cached it; reload twice or bump `VERSION` in `public/sw.js`.
- **Build type errors:** run `npm run typecheck` for details.
