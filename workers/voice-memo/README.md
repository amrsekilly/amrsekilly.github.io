# Voice Memo Worker (`amr-voice-memo`)

Serverless backend for the browser voice memo recorder at `https://amrsekilly.com/ama/`, running on Cloudflare Workers + a private R2 bucket (`amr-voice-memos`).

## Storage Layout

Every submission creates two private objects in `amr-voice-memos`:

- `memos/YYYY-MM-DD/<unixTs>-<shortId>.<ext>` — the recorded audio (`webm`, `m4a`, `ogg`, `mp3`, `wav`, or `aac`, max 5 MB / 180 s)
- `memos/YYYY-MM-DD/<unixTs>-<shortId>.json` — metadata sidecar (`id`, `receivedAt`, `topic`, `durationSec`, optional `name` & `email`, `country`)

The bucket is private (no public `r2.dev` access).

## Endpoints

- `GET /health` — liveness & upload limits
- `POST /upload` — `multipart/form-data` audio upload (CORS allowlist + honeypot + size/MIME validation)
- `GET /admin/memos` — lists recent memo metadata (requires `Authorization: Bearer <ADMIN_TOKEN>`)
- `GET /admin/audio/<key>` — streams a specific memo audio file (requires `Authorization: Bearer <ADMIN_TOKEN>`)

## Listening to Incoming Memos

1. **Cloudflare Dashboard (easiest):** open **R2 → `amr-voice-memos` → `memos/`** and download the `.webm`/`.m4a` and matching `.json` files.
2. **Admin API:** pass your `ADMIN_TOKEN` secret as a Bearer token to `GET /admin/memos` or `GET /admin/audio/<audioKey>`.

## Rotating `ADMIN_TOKEN`

```bash
wrangler secret put ADMIN_TOKEN
```

Or update the `secret_text` binding via the Cloudflare Dashboard (**Workers & Pages → `amr-voice-memo` → Settings → Variables and Secrets**).
