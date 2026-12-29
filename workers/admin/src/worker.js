/**
 * amr-admin Cloudflare Worker
 *
 * Private GitHub OAuth-authenticated Admin Console for amrsekilly.com:
 * - Voice Memos R2 inbox (playback with Range, triage, notes, delete)
 * - GitHub AMA issue queue (list, view thread, reply, close/reopen)
 * - Cloudflare Web Analytics (GraphQL RUM) & Core Web Vitals (p75)
 * - System health probes & Dive Log R2 summary
 */
import {
  openSession,
  parseCookies,
  randomHex,
  sealSession,
  serializeCookie,
  timingSafeEqualStr,
} from "./crypto.js";
import {
  deleteMemo,
  fetchHealth,
  fetchRumAnalytics,
  getIssueDetail,
  listGitHubAma,
  listMemos,
  normalizeCountryCode,
  replyToIssue,
  setIssueState,
  streamMemoAudio,
  updateMemo,
  uploadDivelog,
} from "./services.js";
import { renderDashboardPage, renderDeniedPage, renderLoginPage } from "./ui.js";

const SESSION_TTL_SEC = 60 * 60 * 12; // 12 hours
const STATE_TTL_SEC = 60 * 10; // 10 minutes

function cookieNames(url) {
  const isSecure = url.protocol === "https:";
  return {
    isSecure,
    session: isSecure ? "__Host-amr_admin_session" : "amr_admin_session",
    state: isSecure ? "__Host-amr_oauth_state" : "amr_oauth_state",
  };
}

function baseSecurityHeaders() {
  return {
    "X-Robots-Tag": "noindex, nofollow",
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": "no-store",
  };
}

function htmlCsp(nonce) {
  return [
    "default-src 'self'",
    `script-src 'nonce-${nonce}'`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' https://avatars.githubusercontent.com data:",
    "media-src 'self' blob:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self' https://github.com",
  ].join("; ");
}

function htmlResponse(html, status, nonce, extraHeaders = {}) {
  const headers = new Headers({
    ...baseSecurityHeaders(),
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": htmlCsp(nonce),
    ...extraHeaders,
  });
  return new Response(html, { status, headers });
}

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  const headers = new Headers({
    ...baseSecurityHeaders(),
    "Content-Type": "application/json; charset=utf-8",
    ...extraHeaders,
  });
  return new Response(JSON.stringify(payload), { status, headers });
}

function redirect(location, setCookies = []) {
  const headers = new Headers({
    ...baseSecurityHeaders(),
    Location: location,
  });
  for (const c of setCookies) headers.append("Set-Cookie", c);
  return new Response(null, { status: 302, headers });
}

async function readSession(request, env, url) {
  if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 16) return null;
  const names = cookieNames(url);
  const cookies = parseCookies(request.headers.get("Cookie"));
  const raw = cookies[names.session];
  if (!raw) return null;
  return openSession(raw, env.SESSION_SECRET);
}

async function verifyCsrf(request, url, session) {
  const origin = request.headers.get("Origin");
  if (!origin || origin !== url.origin) return false;
  const token = request.headers.get("X-CSRF-Token") || "";
  return timingSafeEqualStr(token, session.csrf || "");
}

function oauthReady(env) {
  return Boolean(
    env.GITHUB_CLIENT_ID &&
      env.GITHUB_CLIENT_SECRET &&
      env.SESSION_SECRET &&
      env.SESSION_SECRET.length >= 16
  );
}

function logEvent(event, extra = {}) {
  console.log(JSON.stringify({ event, ...extra }));
}

export function createHandler(deps = {}) {
  const fetchImpl = deps.fetchImpl || ((...args) => fetch(...args));

  return async function handleRequest(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method.toUpperCase();
    const names = cookieNames(url);

    try {
      // 1. Public health check
      if (method === "GET" && pathname === "/health") {
        return jsonResponse({
          ok: true,
          service: "amr-admin",
          oauthConfigured: oauthReady(env),
          analyticsConfigured: Boolean(env.CF_ANALYTICS_TOKEN),
        });
      }

      // 2. GitHub OAuth start
      if (method === "GET" && pathname === "/auth/github") {
        if (!oauthReady(env)) {
          return redirect("/?error=unconfigured");
        }
        const oauthState = randomHex(24);
        const redirectUri = `${url.origin}/auth/github/callback`;
        const ghUrl = new URL("https://github.com/login/oauth/authorize");
        ghUrl.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
        ghUrl.searchParams.set("redirect_uri", redirectUri);
        ghUrl.searchParams.set("scope", "read:user public_repo");
        ghUrl.searchParams.set("state", oauthState);

        return redirect(ghUrl.toString(), [
          serializeCookie(names.state, oauthState, {
            maxAge: STATE_TTL_SEC,
            secure: names.isSecure,
            httpOnly: true,
            sameSite: "Lax",
          }),
        ]);
      }

      // 3. GitHub OAuth callback
      if (method === "GET" && pathname === "/auth/github/callback") {
        const clearStateCookie = serializeCookie(names.state, "", {
          maxAge: 0,
          secure: names.isSecure,
          httpOnly: true,
          sameSite: "Lax",
        });

        if (!oauthReady(env)) {
          return redirect("/?error=unconfigured", [clearStateCookie]);
        }

        const code = url.searchParams.get("code") || "";
        const returnedState = url.searchParams.get("state") || "";
        const cookies = parseCookies(request.headers.get("Cookie"));
        const expectedState = cookies[names.state] || "";

        const stateOk = await timingSafeEqualStr(returnedState, expectedState);
        if (!code || !stateOk) {
          logEvent("oauth_state_invalid");
          return redirect("/?error=state", [clearStateCookie]);
        }

        // Exchange code for GitHub access token
        const tokenRes = await fetchImpl("https://github.com/login/oauth/access_token", {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "User-Agent": "amr-admin-worker/1.0",
          },
          body: JSON.stringify({
            client_id: env.GITHUB_CLIENT_ID,
            client_secret: env.GITHUB_CLIENT_SECRET,
            code,
            redirect_uri: `${url.origin}/auth/github/callback`,
          }),
        });
        const tokenJson = await tokenRes.json().catch(() => ({}));
        const accessToken = tokenJson?.access_token;
        if (!tokenRes.ok || !accessToken) {
          logEvent("oauth_exchange_failed", { status: tokenRes.status });
          return redirect("/?error=oauth", [clearStateCookie]);
        }

        // Verify GitHub identity
        const userRes = await fetchImpl("https://api.github.com/user", {
          headers: {
            Accept: "application/vnd.github+json",
            Authorization: `Bearer ${accessToken}`,
            "User-Agent": "amr-admin-worker/1.0",
          },
        });
        const user = await userRes.json().catch(() => ({}));
        if (!userRes.ok || !user?.id || !user?.login) {
          logEvent("oauth_user_fetch_failed", { status: userRes.status });
          return redirect("/?error=oauth", [clearStateCookie]);
        }

        const allowedId = String(env.ALLOWED_GITHUB_ID || "4142276");
        const allowedLogin = String(env.ALLOWED_GITHUB_LOGIN || "amrsekilly").toLowerCase();
        const isOwner =
          String(user.id) === allowedId &&
          String(user.login).toLowerCase() === allowedLogin;

        if (!isOwner) {
          logEvent("oauth_owner_denied", { login: user.login, id: user.id });
          const nonce = randomHex(16);
          return htmlResponse(renderDeniedPage({ nonce, login: user.login }), 403, nonce, {
            "Set-Cookie": clearStateCookie,
          });
        }

        const nowSec = Math.floor(Date.now() / 1000);
        const csrf = randomHex(24);
        const sessionToken = await sealSession(
          {
            sub: String(user.id),
            login: user.login,
            name: user.name || user.login,
            avatarUrl: user.avatar_url || "",
            ghToken: accessToken,
            csrf,
            iat: nowSec,
            exp: nowSec + SESSION_TTL_SEC,
          },
          env.SESSION_SECRET
        );

        logEvent("oauth_login_success", { login: user.login });
        return redirect("/", [
          clearStateCookie,
          serializeCookie(names.session, sessionToken, {
            maxAge: SESSION_TTL_SEC,
            secure: names.isSecure,
            httpOnly: true,
            sameSite: "Lax",
          }),
        ]);
      }

      // 4. Logout
      if (method === "POST" && pathname === "/auth/logout") {
        const session = await readSession(request, env, url);
        if (session && !(await verifyCsrf(request, url, session))) {
          return jsonResponse({ ok: false, error: "Invalid CSRF token or origin." }, 403);
        }
        const clearSession = serializeCookie(names.session, "", {
          maxAge: 0,
          secure: names.isSecure,
          httpOnly: true,
          sameSite: "Lax",
        });
        return jsonResponse({ ok: true }, 200, { "Set-Cookie": clearSession });
      }

      // 5. Entry HTML (Login vs Authenticated Dashboard)
      if (method === "GET" && (pathname === "/" || pathname === "/index.html")) {
        const nonce = randomHex(16);
        const session = await readSession(request, env, url);
        if (!session) {
          return htmlResponse(
            renderLoginPage({
              nonce,
              oauthConfigured: oauthReady(env),
              error: url.searchParams.get("error") || "",
              origin: url.origin,
            }),
            200,
            nonce
          );
        }
        return htmlResponse(
          renderDashboardPage({
            nonce,
            user: {
              login: session.login,
              name: session.name,
              avatarUrl: session.avatarUrl,
            },
            csrfToken: session.csrf,
            config: {
              siteUrl: env.SITE_URL || "https://amrsekilly.com",
              amaRepo: env.AMA_REPO || "amrsekilly/AMA",
              gaId: env.GA_MEASUREMENT_ID || "G-8DJJT8024V",
              divelogWorkerUrl:
                env.DIVELOG_WORKER_URL || "https://amr-divelog.amrsekilly.workers.dev",
            },
          }),
          200,
          nonce
        );
      }

      // 6. All /api/* endpoints require a valid session
      if (pathname.startsWith("/api/")) {
        const session = await readSession(request, env, url);
        if (!session) {
          return jsonResponse({ ok: false, error: "Authentication required." }, 401);
        }

        const isMutating = method === "POST" || method === "PATCH" || method === "DELETE";
        if (isMutating && !(await verifyCsrf(request, url, session))) {
          logEvent("csrf_rejected", { method, pathname });
          return jsonResponse({ ok: false, error: "Invalid CSRF token or origin." }, 403);
        }

        const amaRepo = env.AMA_REPO || "amrsekilly/AMA";

        if (method === "GET" && pathname === "/api/me") {
          return jsonResponse({
            ok: true,
            user: {
              login: session.login,
              name: session.name,
              avatarUrl: session.avatarUrl,
            },
          });
        }

        if (method === "GET" && pathname === "/api/overview") {
          const range = url.searchParams.get("range") || "7d";
          const [analytics, memos, ama, health] = await Promise.all([
            fetchRumAnalytics(env, range, fetchImpl),
            listMemos(env),
            listGitHubAma(session.ghToken, amaRepo, fetchImpl),
            fetchHealth(env, fetchImpl),
          ]);
          return jsonResponse({ ok: true, range: analytics.range, analytics, memos, ama, health });
        }

        if (method === "GET" && pathname === "/api/analytics") {
          const range = url.searchParams.get("range") || "7d";
          const rawCountry = url.searchParams.get("country");
          let country = null;
          if (rawCountry !== null && rawCountry !== "") {
            country = normalizeCountryCode(rawCountry);
            if (!country) {
              return jsonResponse({ ok: false, error: "Invalid country code." }, 400);
            }
          }
          const analytics = await fetchRumAnalytics(env, range, fetchImpl, country);
          return jsonResponse({ ok: true, ...analytics });
        }

        if (method === "GET" && pathname === "/api/health") {
          const health = await fetchHealth(env, fetchImpl);
          return jsonResponse({ ok: true, ...health });
        }

        if (method === "POST" && pathname === "/api/divelog/upload") {
          const result = await uploadDivelog(env, request, fetchImpl);
          return jsonResponse(result.body, result.status);
        }

        if (method === "GET" && pathname === "/api/memos") {
          const memos = await listMemos(env);
          return jsonResponse({ ok: true, ...memos });
        }

        if (method === "GET" && pathname.startsWith("/api/memos/audio/")) {
          const rawKey = pathname.slice("/api/memos/audio/".length);
          let key;
          try {
            key = decodeURIComponent(rawKey);
          } catch {
            return jsonResponse({ ok: false, error: "Invalid audio key." }, 400);
          }
          return streamMemoAudio(
            env,
            key,
            request.headers.get("Range") || "",
            baseSecurityHeaders()
          );
        }

        if (method === "PATCH" && pathname.startsWith("/api/memos/")) {
          const rawKey = pathname.slice("/api/memos/".length);
          let key;
          try {
            key = decodeURIComponent(rawKey);
          } catch {
            return jsonResponse({ ok: false, error: "Invalid memo key." }, 400);
          }
          let patch = {};
          try {
            patch = await request.json();
          } catch {
            return jsonResponse({ ok: false, error: "Invalid JSON body." }, 400);
          }
          const result = await updateMemo(env, key, patch);
          return jsonResponse(result.body, result.status);
        }

        if (method === "DELETE" && pathname.startsWith("/api/memos/")) {
          const rawKey = pathname.slice("/api/memos/".length);
          let key;
          try {
            key = decodeURIComponent(rawKey);
          } catch {
            return jsonResponse({ ok: false, error: "Invalid memo key." }, 400);
          }
          const result = await deleteMemo(env, key);
          return jsonResponse(result.body, result.status);
        }

        if (method === "GET" && pathname === "/api/ama/issues") {
          const ama = await listGitHubAma(session.ghToken, amaRepo, fetchImpl);
          return jsonResponse(ama, ama.ok ? 200 : 502);
        }

        const issueCommentMatch = pathname.match(/^\/api\/ama\/issues\/(\d+)\/comments$/);
        if (method === "POST" && issueCommentMatch) {
          let payload = {};
          try {
            payload = await request.json();
          } catch {
            return jsonResponse({ ok: false, error: "Invalid JSON body." }, 400);
          }
          const result = await replyToIssue(
            session.ghToken,
            amaRepo,
            issueCommentMatch[1],
            payload.body,
            fetchImpl
          );
          return jsonResponse(result.body, result.status);
        }

        const issueDetailMatch = pathname.match(/^\/api\/ama\/issues\/(\d+)$/);
        if (method === "GET" && issueDetailMatch) {
          const result = await getIssueDetail(
            session.ghToken,
            amaRepo,
            issueDetailMatch[1],
            fetchImpl
          );
          return jsonResponse(result.body, result.status);
        }

        if (method === "PATCH" && issueDetailMatch) {
          let payload = {};
          try {
            payload = await request.json();
          } catch {
            return jsonResponse({ ok: false, error: "Invalid JSON body." }, 400);
          }
          const result = await setIssueState(
            session.ghToken,
            amaRepo,
            issueDetailMatch[1],
            payload.state,
            fetchImpl
          );
          return jsonResponse(result.body, result.status);
        }

        return jsonResponse({ ok: false, error: "API route not found." }, 404);
      }

      return jsonResponse({ ok: false, error: "Not found." }, 404);
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "admin_worker_error",
          method,
          pathname,
          error: err instanceof Error ? err.message : String(err),
        })
      );
      return jsonResponse({ ok: false, error: "Internal server error." }, 500);
    }
  };
}

export default {
  fetch: createHandler(),
};
