# Versioning

## Semantic versions
`MAJOR.MINOR.PATCH`. 0.x is pre-release. 1.0.0 is the first public release.
Bump `package.json` and `VERSION` in `public/sw.js` together.

## Branches
- `main`: always deployable, deploys to production.
- `dev`: integration branch.
- `feat/<name>`, `fix/<name>`: short-lived, merged into `dev` by pull request.

## Commits (Conventional Commits)
`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`. Example: `feat(audio): add RNNoise engine`.

## Release process
1. Merge `dev` into `main`.
2. Update CHANGELOG.md.
3. Tag: `git tag v0.2.0 && git push --tags`.
4. Confirm the Vercel deployment and run the smoke test (record, clean, export).

## Data compatibility
The IndexedDB version is separate from the app version. Any schema change needs a migration (see schema.md).
