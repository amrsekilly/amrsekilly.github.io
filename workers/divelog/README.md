# Oceanic+ Dive Log Worker (`amr-divelog`)

Serverless backend powering the live **Oceanic+ Dive Log & Telemetry Dashboard** at `https://amrsekilly.com/off-screen/`, backed by a private Cloudflare R2 bucket (`amr-divelogs`).

## Endpoints

- `GET /health` — liveness check
- `GET /dives` — returns the latest normalized `divelog.json` (CORS-restricted, edge-cached 60s)
- `GET /admin` — hardened `302` (`noindex, nofollow`, `X-Frame-Options: DENY`) redirecting to the GitHub OAuth Admin Console at `https://amr-admin.amrsekilly.workers.dev/#divelog`
- `POST /upload` — requires `Authorization: Bearer <UPLOAD_TOKEN>`; accepts `.zip`, `.uddf`, `.xml`, `.json`, or `.csv` uploads (max 15 MB), archives raw uploads privately under `uploads/YYYY-MM-DD/`, merges & deduplicates dives, recomputes summary stats, and updates `divelog.json`

## Uploading New Dives (iPhone or Desktop)

1. In Oceanic+ on iPhone: **Logbook → Export Dives** (save the `.zip` to Files).
2. Open **https://amrsekilly.com/admin/** (or **https://amr-admin.amrsekilly.workers.dev/#divelog**), sign in with `@amrsekilly` GitHub OAuth, open the **Dive Log** tab, and upload the `.zip`.
3. Uploads are proxied internally over a Cloudflare Service Binding (`DIVELOG_SERVICE`) using a rotated 256-bit `UPLOAD_TOKEN` secret shared only server-to-server between `amr-admin` and `amr-divelog` — no passphrase is ever entered or stored in browser `localStorage`.

## Local Importer Alternative

```bash
npm run import:dives path/to/oceanic-export.zip
```
