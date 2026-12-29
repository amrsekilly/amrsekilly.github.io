import assert from "node:assert/strict";
import { test } from "node:test";
import { openSession, randomHex, sealSession, timingSafeEqualStr } from "../src/crypto.js";
import { fetchHealth, formatCountry, normalizeCountryCode, normalizeRumData } from "../src/services.js";
import { renderDashboardPage } from "../src/ui.js";
import { createHandler } from "../src/worker.js";
import divelogWorker from "../../divelog/src/worker.js";

const SECRET = "unit-test-session-secret-32bytes-ok";

function createMockR2(initial = {}) {
  const store = new Map();
  for (const [key, val] of Object.entries(initial)) {
    const bytes =
      val instanceof Uint8Array
        ? val
        : new TextEncoder().encode(typeof val === "string" ? val : JSON.stringify(val));
    store.set(key, { bytes, contentType: key.endsWith(".json") ? "application/json" : "audio/webm" });
  }
  return {
    store,
    async list({ prefix = "" } = {}) {
      const objects = [];
      for (const [key, entry] of store.entries()) {
        if (key.startsWith(prefix)) {
          objects.push({ key, size: entry.bytes.byteLength, uploaded: new Date("2026-12-20T01:00:00Z") });
        }
      }
      return { objects };
    },
    async head(key) {
      const entry = store.get(key);
      if (!entry) return null;
      return { key, size: entry.bytes.byteLength };
    },
    async get(key, opts) {
      const entry = store.get(key);
      if (!entry) return null;
      let slice = entry.bytes;
      if (opts?.range) {
        const start = opts.range.offset || 0;
        const end = start + (opts.range.length ?? entry.bytes.byteLength);
        slice = entry.bytes.slice(start, end);
      }
      return {
        key,
        size: slice.byteLength,
        body: slice,
        writeHttpMetadata(headers) {
          headers.set("Content-Type", entry.contentType);
        },
        async json() {
          return JSON.parse(new TextDecoder().decode(slice));
        },
      };
    },
    async put(key, value) {
      const bytes =
        value instanceof Uint8Array
          ? value
          : new TextEncoder().encode(typeof value === "string" ? value : JSON.stringify(value));
      store.set(key, { bytes, contentType: key.endsWith(".json") ? "application/json" : "audio/webm" });
    },
    async delete(key) {
      store.delete(key);
    },
  };
}

function makeEnv(overrides = {}) {
  const metaKey = "memos/2026-12-20/1797700000-abc12345.json";
  const audioKey = "memos/2026-12-20/1797700000-abc12345.webm";
  return {
    SESSION_SECRET: SECRET,
    GITHUB_CLIENT_ID: "client-id-123",
    GITHUB_CLIENT_SECRET: "client-secret-abc",
    ALLOWED_GITHUB_ID: "4142276",
    ALLOWED_GITHUB_LOGIN: "amrsekilly",
    CF_ACCOUNT_ID: "acc-123",
    CF_RUM_SITE_TAG: "tag-123",
    CF_ANALYTICS_TOKEN: "cf-tok-unit-test",
    AMA_REPO: "amrsekilly/AMA",
    SITE_URL: "https://amrsekilly.com",
    GA_MEASUREMENT_ID: "G-8DJJT8024V",
    VOICE_MEMO_WORKER_URL: "https://amr-voice-memo.amrsekilly.workers.dev",
    DIVELOG_WORKER_URL: "https://amr-divelog.amrsekilly.workers.dev",
    MEMOS_BUCKET: createMockR2({
      [metaKey]: {
        id: "abc12345-full",
        receivedAt: "2026-12-20T01:00:00Z",
        audioKey,
        contentType: "audio/webm",
        sizeBytes: 10,
        durationSec: 12,
        topic: "Question",
        name: "Sara",
        email: "sara@example.com",
        country: "EG",
      },
      [audioKey]: new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
    }),
    DIVELOG_BUCKET: createMockR2({
      "divelog.json": { summary: { scubaDives: 107, totalSessions: 120, totalHoursUnderwater: 73, maxScubaDepthM: 40.2 } },
    }),
    ...overrides,
  };
}

test("crypto: sealSession/openSession round-trip, tamper, expiry, wrong secret, timingSafeEqualStr", async () => {
  const now = Math.floor(Date.now() / 1000);
  const token = await sealSession({ sub: "4142276", login: "amrsekilly", csrf: "c1", exp: now + 60 }, SECRET);
  const opened = await openSession(token, SECRET);
  assert.equal(opened.login, "amrsekilly");
  assert.equal(opened.csrf, "c1");

  // Tampered payload
  const parts = token.split(".");
  const tampered = `${parts[0]}.${parts[1]}.${parts[2].slice(0, -2)}AA`;
  assert.equal(await openSession(tampered, SECRET), null);

  // Wrong secret
  assert.equal(await openSession(token, "another-different-secret-32-bytes"), null);

  // Expired
  const expired = await sealSession({ sub: "1", exp: now - 10 }, SECRET);
  assert.equal(await openSession(expired, SECRET), null);

  assert.equal(await timingSafeEqualStr("abc123", "abc123"), true);
  assert.equal(await timingSafeEqualStr("abc123", "abc124"), false);
  assert.equal(await timingSafeEqualStr("", ""), false);
  assert.equal(randomHex(16).length, 32);
});

test("unauthenticated GET / returns login page with security headers and /api/overview returns 401", async () => {
  const handler = createHandler();
  const env = makeEnv();

  const homeRes = await handler(new Request("https://amr-admin.amrsekilly.workers.dev/"), env);
  assert.equal(homeRes.status, 200);
  assert.equal(homeRes.headers.get("X-Robots-Tag"), "noindex, nofollow");
  assert.equal(homeRes.headers.get("X-Frame-Options"), "DENY");
  assert.match(homeRes.headers.get("Content-Security-Policy") || "", /nonce-/);
  const html = await homeRes.text();
  assert.match(html, /Sign in with GitHub/);
  assert.equal(html.includes("admin-bootstrap"), false);

  const apiRes = await handler(new Request("https://amr-admin.amrsekilly.workers.dev/api/overview"), env);
  assert.equal(apiRes.status, 401);
});

test("OAuth callback rejects bad state, denies non-owner with 403, accepts owner with HttpOnly cookie", async () => {
  const env = makeEnv();
  let fakeUser = { id: 99999, login: "someone", name: "Someone", avatar_url: "" };

  const handler = createHandler({
    fetchImpl: async (url) => {
      if (String(url).includes("login/oauth/access_token")) {
        return new Response(JSON.stringify({ access_token: "gh-oauth-mock" }), { status: 200 });
      }
      if (String(url).includes("api.github.com/user")) {
        return new Response(JSON.stringify(fakeUser), { status: 200 });
      }
      return new Response("not mocked", { status: 404 });
    },
  });

  // Bad state
  const badStateRes = await handler(
    new Request("https://amr-admin.amrsekilly.workers.dev/auth/github/callback?code=c1&state=wrong", {
      headers: { Cookie: "__Host-amr_oauth_state=expected" },
    }),
    env
  );
  assert.equal(badStateRes.status, 302);
  assert.match(badStateRes.headers.get("Location") || "", /error=state/);

  // Non-owner -> 403
  const deniedRes = await handler(
    new Request("https://amr-admin.amrsekilly.workers.dev/auth/github/callback?code=c1&state=ok123", {
      headers: { Cookie: "__Host-amr_oauth_state=ok123" },
    }),
    env
  );
  assert.equal(deniedRes.status, 403);
  assert.match(await deniedRes.text(), /Access Denied/);

  // Owner -> 302 + sealed HttpOnly cookie
  fakeUser = { id: 4142276, login: "amrsekilly", name: "Amr", avatar_url: "https://avatars.githubusercontent.com/u/4142276" };
  const okRes = await handler(
    new Request("https://amr-admin.amrsekilly.workers.dev/auth/github/callback?code=c1&state=ok123", {
      headers: { Cookie: "__Host-amr_oauth_state=ok123" },
    }),
    env
  );
  assert.equal(okRes.status, 302);
  assert.equal(okRes.headers.get("Location"), "/");
  const setCookie = okRes.headers.get("Set-Cookie") || "";
  assert.match(setCookie, /__Host-amr_admin_session=/);
  assert.match(setCookie, /HttpOnly/);
  assert.match(setCookie, /Secure/);
});

test("CSRF protection and path traversal checks block invalid requests", async () => {
  const env = makeEnv();
  const handler = createHandler();
  const csrf = "csrf-tok-xyz";
  const token = await sealSession(
    { sub: "4142276", login: "amrsekilly", csrf, ghToken: "tok", exp: Math.floor(Date.now() / 1000) + 300 },
    SECRET
  );
  const cookie = `__Host-amr_admin_session=${encodeURIComponent(token)}`;
  const metaKey = "memos/2026-12-20/1797700000-abc12345.json";

  // Missing CSRF
  const noCsrf = await handler(
    new Request(`https://amr-admin.amrsekilly.workers.dev/api/memos/${metaKey}`, {
      method: "PATCH",
      headers: { Cookie: cookie, Origin: "https://amr-admin.amrsekilly.workers.dev", "Content-Type": "application/json" },
      body: JSON.stringify({ status: "listened" }),
    }),
    env
  );
  assert.equal(noCsrf.status, 403);

  // Wrong Origin
  const badOrigin = await handler(
    new Request("https://amr-admin.amrsekilly.workers.dev/api/ama/issues/1/comments", {
      method: "POST",
      headers: { Cookie: cookie, Origin: "https://evil.example", "X-CSRF-Token": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ body: "hi" }),
    }),
    env
  );
  assert.equal(badOrigin.status, 403);

  // Traversal in audio key
  const badAudio = await handler(
    new Request("https://amr-admin.amrsekilly.workers.dev/api/memos/audio/..%2Fsecret.webm", {
      headers: { Cookie: cookie },
    }),
    env
  );
  assert.equal(badAudio.status, 400);

  // Traversal in delete key
  const badDelete = await handler(
    new Request("https://amr-admin.amrsekilly.workers.dev/api/memos/..%2F..%2Fetc.json", {
      method: "DELETE",
      headers: { Cookie: cookie, Origin: "https://amr-admin.amrsekilly.workers.dev", "X-CSRF-Token": csrf },
    }),
    env
  );
  assert.equal(badDelete.status, 400);
});

test("mock R2 memo workflow: list, update status/notes, stream Range 206, delete both objects", async () => {
  const env = makeEnv();
  const handler = createHandler();
  const csrf = "csrf-r2-test";
  const token = await sealSession(
    { sub: "4142276", login: "amrsekilly", csrf, ghToken: "tok", exp: Math.floor(Date.now() / 1000) + 300 },
    SECRET
  );
  const cookie = `__Host-amr_admin_session=${encodeURIComponent(token)}`;
  const metaKey = "memos/2026-12-20/1797700000-abc12345.json";
  const audioKey = "memos/2026-12-20/1797700000-abc12345.webm";

  // List
  const listRes = await handler(
    new Request("https://amr-admin.amrsekilly.workers.dev/api/memos", { headers: { Cookie: cookie } }),
    env
  );
  assert.equal(listRes.status, 200);
  const listJson = await listRes.json();
  assert.equal(listJson.summary.newCount, 1);
  assert.equal(listJson.memos[0].name, "Sara");

  // Patch status & notes
  const patchRes = await handler(
    new Request(`https://amr-admin.amrsekilly.workers.dev/api/memos/${metaKey}`, {
      method: "PATCH",
      headers: {
        Cookie: cookie,
        Origin: "https://amr-admin.amrsekilly.workers.dev",
        "X-CSRF-Token": csrf,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: "replied", notes: "Sent follow-up email." }),
    }),
    env
  );
  assert.equal(patchRes.status, 200);
  const patchJson = await patchRes.json();
  assert.equal(patchJson.memo.status, "replied");
  assert.equal(patchJson.memo.notes, "Sent follow-up email.");

  // Range audio stream
  const audioRes = await handler(
    new Request(`https://amr-admin.amrsekilly.workers.dev/api/memos/audio/${audioKey}`, {
      headers: { Cookie: cookie, Range: "bytes=0-3" },
    }),
    env
  );
  assert.equal(audioRes.status, 206);
  assert.equal(audioRes.headers.get("Content-Range"), "bytes 0-3/10");
  assert.equal(audioRes.headers.get("Accept-Ranges"), "bytes");
  const chunk = new Uint8Array(await audioRes.arrayBuffer());
  assert.deepEqual(Array.from(chunk), [0, 1, 2, 3]);

  // Delete removes both meta + audio
  const delRes = await handler(
    new Request(`https://amr-admin.amrsekilly.workers.dev/api/memos/${metaKey}`, {
      method: "DELETE",
      headers: { Cookie: cookie, Origin: "https://amr-admin.amrsekilly.workers.dev", "X-CSRF-Token": csrf },
    }),
    env
  );
  assert.equal(delRes.status, 200);
  assert.equal(env.MEMOS_BUCKET.store.has(metaKey), false);
  assert.equal(env.MEMOS_BUCKET.store.has(audioKey), false);
});

test("analytics normalizer converts microseconds to ms, -1 to null, and aggregates totals", () => {
  const normalized = normalizeRumData(
    {
      timeseries: [
        { dimensions: { date: "2026-12-19" }, count: 12, sum: { visits: 5 } },
        { dimensions: { date: "2026-12-20" }, count: 18, sum: { visits: 9 } },
      ],
      topPages: [{ dimensions: { requestPath: "/" }, count: 20, sum: { visits: 10 } }],
      byCountry: [{ dimensions: { countryName: "EG" }, count: 24, sum: { visits: 12 } }],
      byReferer: [{ dimensions: { refererHost: "" }, count: 15, sum: { visits: 8 } }],
      byDevice: [{ dimensions: { deviceType: "desktop" }, count: 18, sum: { visits: 9 } }],
      byBrowser: [{ dimensions: { userAgentBrowser: "Safari" }, count: 18, sum: { visits: 9 } }],
      vitals: [
        {
          dimensions: { requestPath: "/" },
          count: 40,
          quantiles: {
            largestContentfulPaintP75: 368000,
            firstContentfulPaintP75: 248000,
            interactionToNextPaintP75: -1,
            cumulativeLayoutShiftP75: -1,
          },
        },
      ],
    },
    "7d"
  );

  assert.equal(normalized.totals.pageviews, 30);
  assert.equal(normalized.totals.visits, 14);
  assert.equal(normalized.totals.topCountry, "EG");
  assert.equal(normalized.totals.medianLcpMs, 368);
  assert.equal(normalized.totals.medianFcpMs, 248);
  assert.equal(normalized.vitals[0].inpMs, null);
  assert.equal(normalized.vitals[0].cls, null);
  assert.equal(normalized.byReferer[0].label, "Direct / None");
});

test("fetchHealth uses service bindings for sibling workers and dashboard HTML avoids invalid SVG height", async () => {
  const calls = [];
  const env = makeEnv({
    VOICE_MEMO_SERVICE: {
      async fetch(url) {
        calls.push({ binding: "VOICE_MEMO_SERVICE", url });
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      },
    },
    DIVELOG_SERVICE: {
      async fetch(url) {
        calls.push({ binding: "DIVELOG_SERVICE", url });
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      },
    },
  });

  const health = await fetchHealth(env, async (url) => {
    calls.push({ binding: "global", url });
    return new Response(null, { status: 200 });
  });

  assert.equal(health.onlineCount, 3);
  assert.equal(health.totalCount, 3);
  assert.equal(calls.some((c) => c.binding === "VOICE_MEMO_SERVICE"), true);
  assert.equal(calls.some((c) => c.binding === "DIVELOG_SERVICE"), true);
  assert.equal(calls.some((c) => c.binding === "global" && c.url.includes("amrsekilly.com")), true);

  const html = renderDashboardPage({
    nonce: "nonce-test",
    user: { login: "amrsekilly", name: "Amr", avatarUrl: "" },
    csrfToken: "csrf-test",
    config: { siteUrl: "https://amrsekilly.com" },
  });
  assert.equal(html.includes("function appendChildren("), true);
  assert.equal(html.includes('height: "auto"'), false);
  assert.equal(html.includes("width:100%;height:auto;display:block;"), true);
});

test("divelog upload proxy requires auth + CSRF and forwards Bearer token over service binding", async () => {
  let receivedAuth = "";
  let receivedContentType = "";
  const env = makeEnv({
    DIVELOG_UPLOAD_TOKEN: "rotated-server-only-token",
    DIVELOG_SERVICE: {
      async fetch(url, init) {
        receivedAuth = new Headers(init.headers).get("Authorization") || "";
        receivedContentType = new Headers(init.headers).get("Content-Type") || "";
        return new Response(
          JSON.stringify({ ok: true, added: 2, updated: 1, scubaDives: 109, totalSessions: 122, totalSites: 21 }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      },
    },
  });
  const handler = createHandler();
  const csrf = "csrf-dl-test";
  const token = await sealSession(
    { sub: "4142276", login: "amrsekilly", csrf, ghToken: "tok", exp: Math.floor(Date.now() / 1000) + 300 },
    SECRET
  );
  const cookie = `__Host-amr_admin_session=${encodeURIComponent(token)}`;

  const unauth = await handler(
    new Request("https://amr-admin.amrsekilly.workers.dev/api/divelog/upload", { method: "POST" }),
    env
  );
  assert.equal(unauth.status, 401);

  const noCsrf = await handler(
    new Request("https://amr-admin.amrsekilly.workers.dev/api/divelog/upload", {
      method: "POST",
      headers: { Cookie: cookie, Origin: "https://amr-admin.amrsekilly.workers.dev", "Content-Type": "application/json" },
      body: JSON.stringify({ dives: [] }),
    }),
    env
  );
  assert.equal(noCsrf.status, 403);

  const okRes = await handler(
    new Request("https://amr-admin.amrsekilly.workers.dev/api/divelog/upload", {
      method: "POST",
      headers: {
        Cookie: cookie,
        Origin: "https://amr-admin.amrsekilly.workers.dev",
        "X-CSRF-Token": csrf,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ dives: [] }),
    }),
    env
  );
  assert.equal(okRes.status, 200);
  const okBody = await okRes.json();
  assert.equal(okBody.added, 2);
  assert.equal(receivedAuth, "Bearer rotated-server-only-token");
  assert.match(receivedContentType, /application\/json/);
});

test("amr-divelog GET /admin redirects to GitHub OAuth Admin Console with hardened headers", async () => {
  const res = await divelogWorker.fetch(
    new Request("https://amr-divelog.amrsekilly.workers.dev/admin"),
    { ALLOWED_ORIGINS: "https://amrsekilly.com", UPLOAD_TOKEN: "secret" }
  );
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("Location"), "https://amr-admin.amrsekilly.workers.dev/#divelog");
  assert.equal(res.headers.get("X-Robots-Tag"), "noindex, nofollow");
  assert.equal(res.headers.get("X-Frame-Options"), "DENY");
  assert.equal(res.headers.get("Cache-Control"), "no-store");
});

test("country helpers normalize codes and format names and flags", () => {
  assert.equal(normalizeCountryCode("eg"), "EG");
  assert.equal(normalizeCountryCode(" US "), "US");
  assert.equal(normalizeCountryCode("t1"), "T1");
  assert.equal(normalizeCountryCode("XX"), null);
  assert.equal(normalizeCountryCode("xx"), null);
  assert.equal(normalizeCountryCode("EGYPT"), null);
  assert.equal(normalizeCountryCode("12"), null);
  assert.equal(normalizeCountryCode(""), null);
  assert.equal(normalizeCountryCode(null), null);

  assert.deepEqual(formatCountry("EG"), {
    code: "EG",
    name: "Egypt",
    flag: "🇪🇬",
    drillable: true,
  });
  assert.deepEqual(formatCountry("us"), {
    code: "US",
    name: "United States",
    flag: "🇺🇸",
    drillable: true,
  });
  assert.deepEqual(formatCountry("T1"), {
    code: "T1",
    name: "Tor Network",
    flag: "🌐",
    drillable: true,
  });
  assert.deepEqual(formatCountry("XX"), {
    code: "XX",
    name: "Unknown",
    flag: "🌐",
    drillable: false,
  });
  assert.deepEqual(formatCountry(""), {
    code: "XX",
    name: "Unknown",
    flag: "🌐",
    drillable: false,
  });
  assert.deepEqual(formatCountry("InvalidName"), {
    code: "XX",
    name: "InvalidName",
    flag: "🌐",
    drillable: false,
  });
});

test("normalizeRumData enriches countries with names, flags, sharePct, and includes byOS", () => {
  const normalized = normalizeRumData(
    {
      timeseries: [{ dimensions: { date: "2026-12-28" }, count: 100, sum: { visits: 50 } }],
      topPages: [{ dimensions: { requestPath: "/" }, count: 60, sum: { visits: 30 } }],
      byCountry: [
        { dimensions: { countryName: "EG" }, count: 55, sum: { visits: 28 } },
        { dimensions: { countryName: "" }, count: 5, sum: { visits: 2 } },
      ],
      byOS: [
        { dimensions: { userAgentOs: "Mac OS X" }, count: 40, sum: { visits: 20 } },
        { dimensions: { userAgentOs: "iOS" }, count: 20, sum: { visits: 10 } },
      ],
    },
    "7d",
    "EG"
  );

  assert.deepEqual(normalized.country, {
    code: "EG",
    name: "Egypt",
    flag: "🇪🇬",
    drillable: true,
  });
  assert.equal(normalized.totals.topCountry, "EG");
  assert.equal(normalized.totals.topCountryName, "Egypt");
  assert.equal(normalized.totals.topCountryFlag, "🇪🇬");
  assert.deepEqual(normalized.byCountry[0], {
    code: "EG",
    label: "EG",
    name: "Egypt",
    flag: "🇪🇬",
    drillable: true,
    pageviews: 55,
    visits: 28,
    sharePct: 55,
  });
  assert.deepEqual(normalized.byCountry[1], {
    code: "XX",
    label: "Unknown",
    name: "Unknown",
    flag: "🌐",
    drillable: false,
    pageviews: 5,
    visits: 2,
    sharePct: 5,
  });
  assert.equal(normalized.byOS.length, 2);
  assert.equal(normalized.byOS[0].label, "Mac OS X");
});

test("/api/analytics validates country param, filters GraphQL query, and /api/overview requests limit 30 + byOS", async () => {
  const env = makeEnv({
    AMA_REPO: "amrsekilly/AMA",
  });
  const capturedQueries = [];

  const handler = createHandler({
    fetchImpl: async (url, init) => {
      if (String(url).includes("api.cloudflare.com/client/v4/graphql")) {
        const body = JSON.parse(init.body);
        capturedQueries.push(body);
        return new Response(
          JSON.stringify({
            data: {
              viewer: {
                accounts: [
                  {
                    timeseries: [{ dimensions: { date: "2026-12-28" }, count: 42, sum: { visits: 20 } }],
                    topPages: [{ dimensions: { requestPath: "/" }, count: 30, sum: { visits: 15 } }],
                    byCountry: [{ dimensions: { countryName: "EG" }, count: 42, sum: { visits: 20 } }],
                    byReferer: [{ dimensions: { refererHost: "" }, count: 42, sum: { visits: 20 } }],
                    byDevice: [{ dimensions: { deviceType: "desktop" }, count: 30, sum: { visits: 15 } }],
                    byBrowser: [{ dimensions: { userAgentBrowser: "Chrome" }, count: 25, sum: { visits: 12 } }],
                    byOS: [{ dimensions: { userAgentOs: "Mac OS X" }, count: 25, sum: { visits: 12 } }],
                    vitals: [],
                  },
                ],
              },
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (String(url).includes("api.github.com/repos/")) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      return new Response(null, { status: 200 });
    },
  });

  const token = await sealSession(
    { sub: "4142276", login: "amrsekilly", csrf: "csrf-c1", ghToken: "tok", exp: Math.floor(Date.now() / 1000) + 300 },
    SECRET
  );
  const cookie = `__Host-amr_admin_session=${encodeURIComponent(token)}`;

  // Invalid country codes rejected with 400
  for (const bad of ["EGYPT", "12", "XX"]) {
    const res = await handler(
      new Request(`https://amr-admin.amrsekilly.workers.dev/api/analytics?range=7d&country=${bad}`, {
        headers: { Cookie: cookie },
      }),
      env
    );
    assert.equal(res.status, 400, `expected 400 for country=${bad}`);
  }

  // Valid country drill-down
  const drillRes = await handler(
    new Request("https://amr-admin.amrsekilly.workers.dev/api/analytics?range=7d&country=eg", {
      headers: { Cookie: cookie },
    }),
    env
  );
  assert.equal(drillRes.status, 200);
  const drillJson = await drillRes.json();
  assert.deepEqual(drillJson.country, {
    code: "EG",
    name: "Egypt",
    flag: "🇪🇬",
    drillable: true,
  });
  const drillGql = capturedQueries[0];
  assert.equal(drillGql.variables.filter.countryName, "EG");
  assert.equal(drillGql.variables.vFilter.countryName, "EG");
  assert.equal(drillGql.query.includes("userAgentOs"), true);
  assert.equal(drillGql.query.includes("byCountry:"), false);

  // Global overview requests top 30 countries and OS breakdown
  const ovRes = await handler(
    new Request("https://amr-admin.amrsekilly.workers.dev/api/overview?range=7d", {
      headers: { Cookie: cookie },
    }),
    env
  );
  assert.equal(ovRes.status, 200);
  const ovGql = capturedQueries[1];
  assert.equal(ovGql.variables.filter.countryName, undefined);
  assert.match(ovGql.query, /byCountry:\s*rumPageloadEventsAdaptiveGroups\(limit:\s*30/);
  assert.equal(ovGql.query.includes("userAgentOs"), true);
});

test("dashboard HTML includes country formatting, drill-down, OS card, and zero innerHTML", () => {
  const html = renderDashboardPage({
    nonce: "nonce-country-test",
    user: { login: "amrsekilly", name: "Amr", avatarUrl: "" },
    csrfToken: "csrf-country-test",
    config: { siteUrl: "https://amrsekilly.com" },
  });
  assert.equal(html.includes("function formatCountry("), true);
  assert.equal(html.includes("function selectCountry("), true);
  assert.equal(html.includes("Operating Systems"), true);
  assert.equal(html.includes("View Site ↗"), true);
  assert.equal(html.includes("innerHTML"), false);
});
