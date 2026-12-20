# Admin Console Worker (`amr-admin`)

Private, GitHub OAuth-authenticated admin dashboard for `https://amrsekilly.com`, running on Cloudflare Workers with direct bindings to the private `amr-voice-memos` and `amr-divelogs` R2 buckets and scoped Cloudflare Web Analytics GraphQL access.

## Security Model

- **GitHub OAuth lock:** Enforces **both** `ALLOWED_GITHUB_ID` (`4142276`) and `ALLOWED_GITHUB_LOGIN` (`amrsekilly`). Any other GitHub account receives `403 Access Denied`.
- **Encrypted sessions:** `AES-256-GCM` sealed `__Host-amr_admin_session` cookie (`HttpOnly`, `Secure`, `SameSite=Lax`, 12h TTL) using a 256-bit `SESSION_SECRET`.
- **Strict CSRF & origin defense:** Every mutating API call (`POST`/`PATCH`/`DELETE`) verifies both same-origin `Origin` and a timing-safe `X-CSRF-Token` header bound to the session.
- **No search indexing & tight CSP:** Every response sets `X-Robots-Tag: noindex, nofollow`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and `Cache-Control: no-store`, plus per-request nonce `Content-Security-Policy` on HTML pages.
- **Zero `innerHTML`:** Client dashboard UI is rendered exclusively via DOM helpers (`createElement` / `createElementNS` / `textContent`).
- **Path validation:** All R2 object keys are strictly validated against dated allowlist regexes (`memos/YYYY-MM-DD/<id>.(json|ext)`) before reads, updates, audio streaming (`206` Range), or deletion.

## One-Time GitHub OAuth Setup (30 seconds)

1. Open [GitHub New OAuth App](https://github.com/settings/applications/new):
   - **Application name:** `amrsekilly.com Admin`
   - **Homepage URL:** `https://amr-admin.amrsekilly.workers.dev`
   - **Authorization callback URL:** `https://amr-admin.amrsekilly.workers.dev/auth/github/callback`
2. Click **Register application**, then **Generate a new client secret**.
3. Open **Cloudflare Dashboard → Workers & Pages → `amr-admin` → Settings → Variables and Secrets** and add two secrets:
   - `GITHUB_CLIENT_ID`
   - `GITHUB_CLIENT_SECRET`
4. Visit `https://amrsekilly.com/admin/` (or `https://amr-admin.amrsekilly.workers.dev`) and sign in with `@amrsekilly`.

## Bindings & Secrets

| Name | Type | Purpose |
|---|---|---|
| `MEMOS_BUCKET` | R2 (`amr-voice-memos`) | List, triage, note, stream, and delete voice memos |
| `DIVELOG_BUCKET` | R2 (`amr-divelogs`) | Live dive telemetry summary and recent upload archives |
| `VOICE_MEMO_SERVICE` | Service Binding (`amr-voice-memo`) | Internal health checks without `workers.dev` routing issues |
| `DIVELOG_SERVICE` | Service Binding (`amr-divelog`) | Internal health checks & server-to-server dive log uploads |
| `DIVELOG_UPLOAD_TOKEN` | Secret | Rotated 256-bit Bearer token shared only with `amr-divelog` (`UPLOAD_TOKEN`) |
| `SESSION_SECRET` | Secret | AES-256-GCM key derivation for session cookies |
| `CF_ANALYTICS_TOKEN` | Secret | Account-scoped **Account Analytics Read** token for GraphQL RUM |
| `GITHUB_CLIENT_ID` | Secret | GitHub OAuth App Client ID |
| `GITHUB_CLIENT_SECRET` | Secret | GitHub OAuth App Client Secret |

## Running Tests

```bash
node --test workers/admin/tests/worker.test.mjs
```
