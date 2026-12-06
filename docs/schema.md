# Data schema (IndexedDB)

Database: `ZionWave`, current version **1**.

## Store `projects` (key: `id`)
| Field | Type | Notes |
|---|---|---|
| id | string | `crypto.randomUUID()` |
| name | string | Editable |
| createdAt, updatedAt | number | Epoch ms |
| duration | number | Seconds |
| sampleRate | number | Hz |
| source | `"recording"` or `"import"` | |
| raw | Blob | 16-bit PCM WAV, never modified |
| settings | CleanupSettings | See below |

### CleanupSettings
`enabled`, `strength` (0 to 1), `highpass`, `trimStart`, `trimEnd` (0 = end of file), `fadeIn`, `fadeOut` (seconds).

## Store `settings` (key: `"app"`)
`defaultStrength` (0 to 1), `browserSuppression` (boolean).

## Migrations
Add a block to `onupgradeneeded` in `src/db.ts`:
```ts
if (e.oldVersion < 2) { /* e.g. add an index or store */ }
```
Rules: bump `DB_VERSION`, never remove a field without a migration, document the change here and in the changelog.

## Planned
- v1.1: `stems` store (projectId, name, Blob)
- v2.0: `syncState` fields on projects
