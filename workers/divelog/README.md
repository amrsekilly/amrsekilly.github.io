# Oceanic+ Dive Log Worker (`amr-divelog`)

Serverless backend powering the live **Oceanic+ Dive Log & Telemetry Dashboard** at `https://amrsekilly.com/off-screen/`, backed by a private Cloudflare R2 bucket (`amr-divelogs`).

## Endpoints

- `GET /health` — liveness check
- `GET /dives` — returns the latest normalized `divelog.json` (CORS-restricted, edge-cached 60s)
- `GET /admin` — mobile-first **iPhone Safari Uploader** UI for uploading Oceanic+ exports straight from your phone
- `POST /upload` — requires `Authorization: Bearer <UPLOAD_TOKEN>`; accepts `.zip`, `.uddf`, `.xml`, `.json`, or `.csv` uploads (max 15 MB), archives raw uploads privately under `uploads/YYYY-MM-DD/`, merges & deduplicates dives, recomputes summary stats, and updates `divelog.json`

## Setting Your Upload Passphrase

Set your personal passphrase once in the Cloudflare Dashboard:

**Workers & Pages → `amr-divelog` → Settings → Variables and Secrets → `UPLOAD_TOKEN`**

Then bookmark `https://amr-divelog.amrsekilly.workers.dev/admin` on your iPhone. After diving:

1. In Oceanic+ on iPhone: **Logbook → Export Dives** (save the `.zip` to Files).
2. Open the `/admin` bookmark in Safari, enter your passphrase once (stored in Safari `localStorage`), and upload the `.zip` — `amrsekilly.com/off-screen/` updates immediately, including full Depth vs. Time profile curves!

## Local Importer Alternative

```bash
npm run import:dives path/to/oceanic-export.zip
```
