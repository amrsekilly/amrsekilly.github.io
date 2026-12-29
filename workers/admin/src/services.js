/**
 * Data & triage services for amr-admin:
 * - Cloudflare Web Analytics (GraphQL RUM)
 * - Private Voice Memos R2 inbox (list, triage, notes, Range audio stream, delete)
 * - GitHub AMA issues triage (list, thread detail, reply, close/reopen)
 * - System health checks & Dive Log summary
 */

const VALID_MEMO_STATUSES = new Set(["new", "listened", "replied", "archived"]);
const VALID_RANGES = new Set(["24h", "7d", "30d"]);
const COUNTRY_CODE_RE = /^(?:[A-Z]{2}|T1)$/;

let regionDisplayNames = null;
function getRegionDisplayNames() {
  if (regionDisplayNames === null) {
    try {
      regionDisplayNames = new Intl.DisplayNames(["en"], { type: "region" });
    } catch {
      regionDisplayNames = false;
    }
  }
  return regionDisplayNames || null;
}

export function normalizeCountryCode(raw) {
  if (typeof raw !== "string") return null;
  const code = raw.trim().toUpperCase();
  if (!code || code === "XX") return null;
  return COUNTRY_CODE_RE.test(code) ? code : null;
}

export function formatCountry(rawCode) {
  if (typeof rawCode !== "string") {
    return { code: "XX", name: "Unknown", flag: "🌐", drillable: false };
  }
  const trimmed = rawCode.trim();
  const upper = trimmed.toUpperCase();
  if (!trimmed || upper === "UNKNOWN" || upper === "XX") {
    return { code: "XX", name: "Unknown", flag: "🌐", drillable: false };
  }
  if (upper === "T1") {
    return { code: "T1", name: "Tor Network", flag: "🌐", drillable: true };
  }
  if (/^[A-Z]{2}$/.test(upper)) {
    const flag = String.fromCodePoint(
      0x1f1e6 + (upper.charCodeAt(0) - 65),
      0x1f1e6 + (upper.charCodeAt(1) - 65)
    );
    const display = getRegionDisplayNames();
    let name = upper;
    let resolved = false;
    if (display) {
      try {
        const candidate = display.of(upper);
        if (candidate && candidate.toUpperCase() !== upper) {
          name = candidate;
          resolved = true;
        }
      } catch {
        resolved = false;
      }
    }
    return {
      code: upper,
      name,
      flag: resolved ? flag : "🌐",
      drillable: true,
    };
  }
  return { code: "XX", name: trimmed, flag: "🌐", drillable: false };
}

const MEMO_META_KEY_RE = /^memos\/\d{4}-\d{2}-\d{2}\/[A-Za-z0-9_-]+\.json$/;
const MEMO_AUDIO_KEY_RE =
  /^memos\/\d{4}-\d{2}-\d{2}\/[A-Za-z0-9_-]+\.(?:webm|m4a|ogg|mp3|wav|aac)$/;

export function isValidMemoMetaKey(key) {
  return (
    typeof key === "string" &&
    !key.includes("..") &&
    !key.startsWith("/") &&
    MEMO_META_KEY_RE.test(key)
  );
}

export function isValidMemoAudioKey(key) {
  return (
    typeof key === "string" &&
    !key.includes("..") &&
    !key.startsWith("/") &&
    MEMO_AUDIO_KEY_RE.test(key)
  );
}

export function sanitizeText(value, maxLen = 1000) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, " ").trim().slice(0, maxLen);
}

export function normalizeRange(rawRange) {
  return VALID_RANGES.has(rawRange) ? rawRange : "7d";
}

function usToMs(value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return null;
  return Math.round(value / 1000);
}

function normalizeCls(value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return null;
  const scaled = value > 10 ? value / 10000 : value;
  return Number(scaled.toFixed(3));
}

function median(values) {
  const nums = values.filter((v) => typeof v === "number" && Number.isFinite(v)).sort((a, b) => a - b);
  if (!nums.length) return null;
  const mid = Math.floor(nums.length / 2);
  return nums.length % 2 === 0 ? Math.round((nums[mid - 1] + nums[mid]) / 2) : nums[mid];
}

export function normalizeRumData(accountData, range, rawCountry = null) {
  const normalizedCountry = normalizeCountryCode(rawCountry);
  const tsRaw = Array.isArray(accountData?.timeseries) ? accountData.timeseries : [];
  const timeseries = tsRaw
    .map((row) => ({
      bucket: row?.dimensions?.datetimeHour || row?.dimensions?.date || "",
      pageviews: Number(row?.count || 0),
      visits: Number(row?.sum?.visits || 0),
    }))
    .filter((row) => Boolean(row.bucket))
    .sort((a, b) => a.bucket.localeCompare(b.bucket));

  const mapDimList = (rows, key, emptyLabel = "Unknown") =>
    (Array.isArray(rows) ? rows : [])
      .map((row) => ({
        label: row?.dimensions?.[key] || emptyLabel,
        pageviews: Number(row?.count || 0),
        visits: Number(row?.sum?.visits || 0),
      }))
      .sort((a, b) => b.pageviews - a.pageviews);

  const topPages = mapDimList(accountData?.topPages, "requestPath", "/");
  const rawCountries = mapDimList(accountData?.byCountry, "countryName", "Unknown");
  const byReferer = mapDimList(accountData?.byReferer, "refererHost", "Direct / None");
  const byDevice = mapDimList(accountData?.byDevice, "deviceType", "Unknown");
  const byBrowser = mapDimList(accountData?.byBrowser, "userAgentBrowser", "Unknown");
  const byOS = mapDimList(accountData?.byOS, "userAgentOs", "Unknown");

  const vitalsRaw = Array.isArray(accountData?.vitals) ? accountData.vitals : [];
  const vitals = vitalsRaw
    .map((row) => {
      const q = row?.quantiles || {};
      return {
        path: row?.dimensions?.requestPath || "/",
        samples: Number(row?.count || 0),
        lcpMs: usToMs(q.largestContentfulPaintP75),
        fcpMs: usToMs(q.firstContentfulPaintP75),
        inpMs: usToMs(q.interactionToNextPaintP75),
        cls: normalizeCls(q.cumulativeLayoutShiftP75),
      };
    })
    .sort((a, b) => b.samples - a.samples);

  const totalPageviews =
    timeseries.reduce((acc, r) => acc + r.pageviews, 0) ||
    topPages.reduce((acc, r) => acc + r.pageviews, 0) ||
    rawCountries.reduce((acc, r) => acc + r.pageviews, 0);
  const totalVisits =
    timeseries.reduce((acc, r) => acc + r.visits, 0) ||
    topPages.reduce((acc, r) => acc + r.visits, 0) ||
    rawCountries.reduce((acc, r) => acc + r.visits, 0);

  const byCountry = rawCountries.map((row) => {
    const info = formatCountry(row.label);
    return {
      code: info.code,
      label: row.label,
      name: info.name,
      flag: info.flag,
      drillable: info.drillable,
      pageviews: row.pageviews,
      visits: row.visits,
      sharePct:
        totalPageviews > 0
          ? Number(((row.pageviews / totalPageviews) * 100).toFixed(1))
          : 0,
    };
  });

  return {
    configured: true,
    range,
    country: normalizedCountry ? formatCountry(normalizedCountry) : null,
    totals: {
      pageviews: totalPageviews,
      visits: totalVisits,
      topCountry: byCountry[0]?.label || null,
      topCountryName: byCountry[0]?.name || null,
      topCountryFlag: byCountry[0]?.flag || null,
      medianLcpMs: median(vitals.map((v) => v.lcpMs)),
      medianFcpMs: median(vitals.map((v) => v.fcpMs)),
    },
    timeseries,
    topPages,
    byCountry,
    byReferer,
    byDevice,
    byBrowser,
    byOS,
    vitals,
  };
}

export async function fetchRumAnalytics(
  env,
  rawRange = "7d",
  fetchImpl = fetch,
  rawCountry = null
) {
  const range = normalizeRange(rawRange);
  const country = normalizeCountryCode(rawCountry);
  const countryInfo = country ? formatCountry(country) : null;
  if (!env.CF_ANALYTICS_TOKEN) {
    return {
      configured: false,
      range,
      country: countryInfo,
      error: "CF_ANALYTICS_TOKEN secret is not configured.",
    };
  }
  if (!env.CF_ACCOUNT_ID || !env.CF_RUM_SITE_TAG) {
    return {
      configured: false,
      range,
      country: countryInfo,
      error: "Missing CF_ACCOUNT_ID or CF_RUM_SITE_TAG configuration.",
    };
  }

  const now = new Date();
  const hours = range === "24h" ? 24 : range === "7d" ? 24 * 7 : 24 * 30;
  const since = new Date(now.getTime() - hours * 3600 * 1000).toISOString();
  const until = now.toISOString();
  const bucketDim = range === "24h" ? "datetimeHour" : "date";

  const byCountrySelection = country
    ? ""
    : `
        byCountry: rumPageloadEventsAdaptiveGroups(limit: 30, orderBy: [count_DESC], filter: $filter) {
          count
          sum { visits }
          dimensions { countryName }
        }`;

  const query = `query(
    $accTag: string!,
    $filter: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!,
    $vFilter: AccountRumWebVitalsEventsAdaptiveGroupsFilter_InputObject!
  ) {
    viewer {
      accounts(filter: { accountTag: $accTag }) {
        timeseries: rumPageloadEventsAdaptiveGroups(limit: 200, filter: $filter) {
          count
          sum { visits }
          dimensions { ${bucketDim} }
        }
        topPages: rumPageloadEventsAdaptiveGroups(limit: 15, orderBy: [count_DESC], filter: $filter) {
          count
          sum { visits }
          dimensions { requestPath }
        }${byCountrySelection}
        byReferer: rumPageloadEventsAdaptiveGroups(limit: 10, orderBy: [count_DESC], filter: $filter) {
          count
          sum { visits }
          dimensions { refererHost }
        }
        byDevice: rumPageloadEventsAdaptiveGroups(limit: 8, orderBy: [count_DESC], filter: $filter) {
          count
          sum { visits }
          dimensions { deviceType }
        }
        byBrowser: rumPageloadEventsAdaptiveGroups(limit: 8, orderBy: [count_DESC], filter: $filter) {
          count
          sum { visits }
          dimensions { userAgentBrowser }
        }
        byOS: rumPageloadEventsAdaptiveGroups(limit: 8, orderBy: [count_DESC], filter: $filter) {
          count
          sum { visits }
          dimensions { userAgentOs }
        }
        vitals: rumWebVitalsEventsAdaptiveGroups(limit: 12, orderBy: [count_DESC], filter: $vFilter) {
          count
          quantiles {
            largestContentfulPaintP75
            firstContentfulPaintP75
            cumulativeLayoutShiftP75
            interactionToNextPaintP75
          }
          dimensions { requestPath }
        }
      }
    }
  }`;

  const filter = {
    datetime_geq: since,
    datetime_leq: until,
    siteTag: env.CF_RUM_SITE_TAG,
  };
  if (country) {
    filter.countryName = country;
  }

  try {
    const res = await fetchImpl("https://api.cloudflare.com/client/v4/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.CF_ANALYTICS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query,
        variables: { accTag: env.CF_ACCOUNT_ID, filter, vFilter: filter },
      }),
    });

    const json = await res.json();
    if (!res.ok || (Array.isArray(json.errors) && json.errors.length > 0)) {
      const msg =
        json?.errors?.[0]?.message || `Cloudflare GraphQL returned HTTP ${res.status}`;
      return {
        configured: true,
        range,
        country: countryInfo,
        error: msg,
        totals: null,
        timeseries: [],
      };
    }

    const accountData = json?.data?.viewer?.accounts?.[0] || {};
    return normalizeRumData(accountData, range, country);
  } catch (err) {
    return {
      configured: true,
      range,
      country: countryInfo,
      error: err instanceof Error ? err.message : "Failed to load analytics.",
      totals: null,
      timeseries: [],
    };
  }
}

/* ─────────────────────────── Voice Memos (R2) ─────────────────────────── */

export async function listMemos(env) {
  if (!env.MEMOS_BUCKET) {
    return {
      configured: false,
      summary: { total: 0, newCount: 0, listenedCount: 0, repliedCount: 0, archivedCount: 0, totalDurationSec: 0, byTopic: {} },
      memos: [],
    };
  }

  const listed = await env.MEMOS_BUCKET.list({ prefix: "memos/", limit: 500 });
  const metaObjs = (listed?.objects || [])
    .filter((obj) => isValidMemoMetaKey(obj.key))
    .sort((a, b) => {
      const ta = a.uploaded ? new Date(a.uploaded).getTime() : 0;
      const tb = b.uploaded ? new Date(b.uploaded).getTime() : 0;
      return tb - ta;
    })
    .slice(0, 150);

  const loaded = await Promise.all(
    metaObjs.map(async (obj) => {
      try {
        const res = await env.MEMOS_BUCKET.get(obj.key);
        if (!res) return null;
        const data = await res.json();
        const status = VALID_MEMO_STATUSES.has(data.status) ? data.status : "new";
        return {
          id: String(data.id || obj.key),
          metaKey: obj.key,
          audioKey: isValidMemoAudioKey(data.audioKey) ? data.audioKey : null,
          receivedAt: data.receivedAt || (obj.uploaded ? new Date(obj.uploaded).toISOString() : null),
          updatedAt: data.updatedAt || null,
          contentType: data.contentType || "audio/webm",
          sizeBytes: Number(data.sizeBytes || 0),
          durationSec: typeof data.durationSec === "number" ? data.durationSec : null,
          topic: sanitizeText(data.topic || "Question", 80) || "Question",
          name: data.name ? sanitizeText(data.name, 80) : null,
          email: data.email ? sanitizeText(data.email, 120) : null,
          country: data.country ? sanitizeText(data.country, 8) : null,
          status,
          notes: typeof data.notes === "string" ? data.notes.slice(0, 1000) : "",
        };
      } catch {
        return null;
      }
    })
  );

  const memos = loaded.filter(Boolean).sort((a, b) => {
    const ta = a.receivedAt ? new Date(a.receivedAt).getTime() : 0;
    const tb = b.receivedAt ? new Date(b.receivedAt).getTime() : 0;
    return tb - ta;
  });

  const summary = {
    total: memos.length,
    newCount: 0,
    listenedCount: 0,
    repliedCount: 0,
    archivedCount: 0,
    totalDurationSec: 0,
    byTopic: {},
  };

  for (const m of memos) {
    if (m.status === "new") summary.newCount++;
    else if (m.status === "listened") summary.listenedCount++;
    else if (m.status === "replied") summary.repliedCount++;
    else if (m.status === "archived") summary.archivedCount++;
    if (m.durationSec) summary.totalDurationSec += m.durationSec;
    summary.byTopic[m.topic] = (summary.byTopic[m.topic] || 0) + 1;
  }

  return { configured: true, summary, memos };
}

export async function updateMemo(env, metaKey, patch) {
  if (!isValidMemoMetaKey(metaKey)) {
    return { status: 400, body: { ok: false, error: "Invalid memo key." } };
  }
  const existingObj = await env.MEMOS_BUCKET.get(metaKey);
  if (!existingObj) {
    return { status: 404, body: { ok: false, error: "Memo not found." } };
  }

  const existing = await existingObj.json();
  const next = { ...existing };

  if (patch && typeof patch === "object") {
    if (patch.status !== undefined) {
      if (!VALID_MEMO_STATUSES.has(patch.status)) {
        return { status: 400, body: { ok: false, error: "Invalid memo status." } };
      }
      next.status = patch.status;
    }
    if (patch.notes !== undefined) {
      if (typeof patch.notes !== "string") {
        return { status: 400, body: { ok: false, error: "Notes must be a string." } };
      }
      next.notes = sanitizeText(patch.notes, 1000);
    }
  }
  next.updatedAt = new Date().toISOString();

  await env.MEMOS_BUCKET.put(metaKey, JSON.stringify(next, null, 2), {
    httpMetadata: { contentType: "application/json; charset=utf-8" },
  });

  return {
    status: 200,
    body: {
      ok: true,
      memo: {
        ...next,
        metaKey,
        status: VALID_MEMO_STATUSES.has(next.status) ? next.status : "new",
        notes: typeof next.notes === "string" ? next.notes : "",
      },
    },
  };
}

export async function deleteMemo(env, metaKey) {
  if (!isValidMemoMetaKey(metaKey)) {
    return { status: 400, body: { ok: false, error: "Invalid memo key." } };
  }
  const existingObj = await env.MEMOS_BUCKET.get(metaKey);
  if (!existingObj) {
    return { status: 404, body: { ok: false, error: "Memo not found." } };
  }

  let audioKey = null;
  try {
    const data = await existingObj.json();
    if (isValidMemoAudioKey(data?.audioKey)) {
      audioKey = data.audioKey;
    }
  } catch {
    // Still delete the metadata sidecar even if JSON was malformed
  }

  if (audioKey) {
    await env.MEMOS_BUCKET.delete(audioKey);
  }
  await env.MEMOS_BUCKET.delete(metaKey);
  return { status: 200, body: { ok: true, deletedMetaKey: metaKey, deletedAudioKey: audioKey } };
}

function parseRangeHeader(rangeHeader, totalSize) {
  if (!rangeHeader || !rangeHeader.startsWith("bytes=")) return null;
  const spec = rangeHeader.slice("bytes=".length).split(",")[0].trim();
  const m = spec.match(/^(\d*)-(\d*)$/);
  if (!m) return null;

  const startStr = m[1];
  const endStr = m[2];
  if (startStr === "" && endStr === "") return null;

  let start;
  let end;
  if (startStr === "") {
    const suffix = Number(endStr);
    if (!Number.isFinite(suffix) || suffix <= 0) return null;
    start = Math.max(0, totalSize - suffix);
    end = totalSize - 1;
  } else {
    start = Number(startStr);
    end = endStr === "" ? totalSize - 1 : Number(endStr);
  }

  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= totalSize || end < start) {
    return { invalid: true };
  }
  end = Math.min(end, totalSize - 1);
  return { offset: start, length: end - start + 1, end };
}

export async function streamMemoAudio(env, audioKey, rangeHeader, baseHeaders) {
  if (!isValidMemoAudioKey(audioKey)) {
    return new Response(JSON.stringify({ ok: false, error: "Invalid audio key." }), {
      status: 400,
      headers: { ...baseHeaders, "Content-Type": "application/json; charset=utf-8" },
    });
  }

  if (rangeHeader && rangeHeader.startsWith("bytes=")) {
    const head = await env.MEMOS_BUCKET.head(audioKey);
    if (!head) {
      return new Response(JSON.stringify({ ok: false, error: "Audio not found." }), {
        status: 404,
        headers: { ...baseHeaders, "Content-Type": "application/json; charset=utf-8" },
      });
    }
    const parsed = parseRangeHeader(rangeHeader, head.size);
    if (parsed?.invalid) {
      return new Response(null, {
        status: 416,
        headers: { ...baseHeaders, "Content-Range": `bytes */${head.size}` },
      });
    }
    if (parsed) {
      const obj = await env.MEMOS_BUCKET.get(audioKey, {
        range: { offset: parsed.offset, length: parsed.length },
      });
      if (!obj) {
        return new Response(JSON.stringify({ ok: false, error: "Audio not found." }), {
          status: 404,
          headers: { ...baseHeaders, "Content-Type": "application/json; charset=utf-8" },
        });
      }
      const headers = new Headers(baseHeaders);
      if (typeof obj.writeHttpMetadata === "function") obj.writeHttpMetadata(headers);
      if (!headers.get("Content-Type")) headers.set("Content-Type", "audio/webm");
      headers.set("Accept-Ranges", "bytes");
      headers.set("Content-Length", String(parsed.length));
      headers.set("Content-Range", `bytes ${parsed.offset}-${parsed.end}/${head.size}`);
      return new Response(obj.body, { status: 206, headers });
    }
  }

  const obj = await env.MEMOS_BUCKET.get(audioKey);
  if (!obj) {
    return new Response(JSON.stringify({ ok: false, error: "Audio not found." }), {
      status: 404,
      headers: { ...baseHeaders, "Content-Type": "application/json; charset=utf-8" },
    });
  }
  const headers = new Headers(baseHeaders);
  if (typeof obj.writeHttpMetadata === "function") obj.writeHttpMetadata(headers);
  if (!headers.get("Content-Type")) headers.set("Content-Type", "audio/webm");
  headers.set("Accept-Ranges", "bytes");
  if (typeof obj.size === "number") headers.set("Content-Length", String(obj.size));
  return new Response(obj.body, { status: 200, headers });
}

/* ──────────────────────────── GitHub AMA ──────────────────────────── */

function githubHeaders(token) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "amr-admin-worker/1.0",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function classifyAmaIssue(issue) {
  if (issue.number === 1) return "video-requests";
  if (issue.number === 2) return "portfolio-reviews";
  return "question";
}

function mapIssue(issue) {
  const category = classifyAmaIssue(issue);
  const commentsCount = Number(issue.comments || 0);
  return {
    number: issue.number,
    title: issue.title || "",
    state: issue.state || "open",
    category,
    needsReply: issue.state === "open" && commentsCount === 0 && category === "question",
    author: issue.user?.login || "unknown",
    authorAvatar: issue.user?.avatar_url || "",
    commentsCount,
    labels: Array.isArray(issue.labels)
      ? issue.labels.map((l) => ({ name: l.name, color: l.color || "64748b" }))
      : [],
    createdAt: issue.created_at,
    updatedAt: issue.updated_at,
    htmlUrl: issue.html_url,
    body: typeof issue.body === "string" ? issue.body : "",
  };
}

export async function listGitHubAma(ghToken, repo = "amrsekilly/AMA", fetchImpl = fetch) {
  try {
    const res = await fetchImpl(
      `https://api.github.com/repos/${repo}/issues?state=all&per_page=100&sort=updated&direction=desc`,
      { headers: githubHeaders(ghToken) }
    );
    if (!res.ok) {
      return {
        ok: false,
        error: `GitHub API returned HTTP ${res.status}`,
        summary: { total: 0, open: 0, closed: 0, needsReply: 0, videoRequestsComments: 0, portfolioReviewsComments: 0 },
        issues: [],
      };
    }
    const raw = await res.json();
    const issues = (Array.isArray(raw) ? raw : [])
      .filter((item) => item && !item.pull_request)
      .map(mapIssue);

    const videoIssue = issues.find((i) => i.number === 1);
    const portfolioIssue = issues.find((i) => i.number === 2);

    const summary = {
      total: issues.length,
      open: issues.filter((i) => i.state === "open").length,
      closed: issues.filter((i) => i.state === "closed").length,
      needsReply: issues.filter((i) => i.needsReply).length,
      videoRequestsComments: videoIssue?.commentsCount || 0,
      portfolioReviewsComments: portfolioIssue?.commentsCount || 0,
    };

    return { ok: true, repo, summary, issues };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to load GitHub AMA issues.",
      summary: { total: 0, open: 0, closed: 0, needsReply: 0, videoRequestsComments: 0, portfolioReviewsComments: 0 },
      issues: [],
    };
  }
}

export async function getIssueDetail(ghToken, repo, issueNumber, fetchImpl = fetch) {
  const num = Number(issueNumber);
  if (!Number.isInteger(num) || num <= 0) {
    return { status: 400, body: { ok: false, error: "Invalid issue number." } };
  }
  const [issueRes, commentsRes] = await Promise.all([
    fetchImpl(`https://api.github.com/repos/${repo}/issues/${num}`, {
      headers: githubHeaders(ghToken),
    }),
    fetchImpl(`https://api.github.com/repos/${repo}/issues/${num}/comments?per_page=100`, {
      headers: githubHeaders(ghToken),
    }),
  ]);
  if (!issueRes.ok) {
    return {
      status: issueRes.status,
      body: { ok: false, error: `GitHub issue lookup failed (HTTP ${issueRes.status}).` },
    };
  }
  const issueJson = await issueRes.json();
  const commentsJson = commentsRes.ok ? await commentsRes.json() : [];

  return {
    status: 200,
    body: {
      ok: true,
      issue: mapIssue(issueJson),
      comments: (Array.isArray(commentsJson) ? commentsJson : []).map((c) => ({
        id: c.id,
        author: c.user?.login || "unknown",
        authorAvatar: c.user?.avatar_url || "",
        body: typeof c.body === "string" ? c.body : "",
        createdAt: c.created_at,
        htmlUrl: c.html_url,
      })),
    },
  };
}

export async function replyToIssue(ghToken, repo, issueNumber, rawBody, fetchImpl = fetch) {
  const num = Number(issueNumber);
  if (!Number.isInteger(num) || num <= 0) {
    return { status: 400, body: { ok: false, error: "Invalid issue number." } };
  }
  const body = typeof rawBody === "string" ? rawBody.trim() : "";
  if (!body) {
    return { status: 400, body: { ok: false, error: "Reply body cannot be empty." } };
  }
  if (body.length > 8000) {
    return { status: 400, body: { ok: false, error: "Reply exceeds 8,000 characters." } };
  }
  const res = await fetchImpl(`https://api.github.com/repos/${repo}/issues/${num}/comments`, {
    method: "POST",
    headers: {
      ...githubHeaders(ghToken),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ body }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      status: res.status,
      body: { ok: false, error: json?.message || `GitHub reply failed (HTTP ${res.status}).` },
    };
  }
  return {
    status: 201,
    body: {
      ok: true,
      comment: {
        id: json.id,
        author: json.user?.login || "amrsekilly",
        authorAvatar: json.user?.avatar_url || "",
        body: json.body || body,
        createdAt: json.created_at,
        htmlUrl: json.html_url,
      },
    },
  };
}

export async function setIssueState(ghToken, repo, issueNumber, state, fetchImpl = fetch) {
  const num = Number(issueNumber);
  if (!Number.isInteger(num) || num <= 0) {
    return { status: 400, body: { ok: false, error: "Invalid issue number." } };
  }
  if (state !== "open" && state !== "closed") {
    return { status: 400, body: { ok: false, error: "State must be 'open' or 'closed'." } };
  }
  const res = await fetchImpl(`https://api.github.com/repos/${repo}/issues/${num}`, {
    method: "PATCH",
    headers: {
      ...githubHeaders(ghToken),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ state }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      status: res.status,
      body: { ok: false, error: json?.message || `GitHub update failed (HTTP ${res.status}).` },
    };
  }
  return { status: 200, body: { ok: true, issue: mapIssue(json) } };
}

/* ──────────────────────────── System Health ──────────────────────────── */

async function probeService(label, url, method, fetchImpl, serviceBinding = null) {
  const start = Date.now();
  try {
    const runner =
      serviceBinding && typeof serviceBinding.fetch === "function"
        ? (u, init) => serviceBinding.fetch(u, init)
        : fetchImpl;
    const res = await runner(url, { method, redirect: "follow" });
    return {
      label,
      url,
      ok: res.ok,
      status: res.status,
      latencyMs: Date.now() - start,
    };
  } catch (err) {
    return {
      label,
      url,
      ok: false,
      status: 0,
      latencyMs: Date.now() - start,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

export async function fetchHealth(env, fetchImpl = fetch) {
  const vmUrl = (env.VOICE_MEMO_WORKER_URL || "https://amr-voice-memo.amrsekilly.workers.dev").replace(/\/+$/, "");
  const dlUrl = (env.DIVELOG_WORKER_URL || "https://amr-divelog.amrsekilly.workers.dev").replace(/\/+$/, "");
  const siteUrl = (env.SITE_URL || "https://amrsekilly.com").replace(/\/+$/, "");

  const [site, voiceMemo, divelog] = await Promise.all([
    probeService("amrsekilly.com", `${siteUrl}/`, "HEAD", fetchImpl),
    probeService("Voice Memo Worker", `${vmUrl}/health`, "GET", fetchImpl, env.VOICE_MEMO_SERVICE),
    probeService("Dive Log Worker", `${dlUrl}/health`, "GET", fetchImpl, env.DIVELOG_SERVICE),
  ]);

  let divelogSummary = null;
  if (env.DIVELOG_BUCKET) {
    try {
      const [obj, listed] = await Promise.all([
        env.DIVELOG_BUCKET.get("divelog.json"),
        typeof env.DIVELOG_BUCKET.list === "function"
          ? env.DIVELOG_BUCKET.list({ prefix: "uploads/", limit: 50 }).catch(() => null)
          : Promise.resolve(null),
      ]);
      const recentUploads = (listed?.objects || [])
        .map((u) => ({
          key: u.key,
          name: String(u.key || "").split("/").pop() || u.key,
          sizeBytes: Number(u.size || 0),
          uploadedAt: u.uploaded ? new Date(u.uploaded).toISOString() : null,
        }))
        .sort((a, b) => {
          const ta = a.uploadedAt ? new Date(a.uploadedAt).getTime() : 0;
          const tb = b.uploadedAt ? new Date(b.uploadedAt).getTime() : 0;
          return tb - ta;
        })
        .slice(0, 10);

      if (obj) {
        const data = await obj.json();
        const s = data?.summary || {};
        divelogSummary = {
          scubaDives: s.scubaDives ?? 0,
          totalSessions: s.totalSessions ?? 0,
          totalHoursUnderwater: s.totalHoursUnderwater ?? 0,
          maxScubaDepthM: s.maxScubaDepthM ?? 0,
          totalSites: s.totalSites ?? (Array.isArray(data?.sites) ? data.sites.length : 0),
          updatedAt: data?.updatedAt || data?.generatedAt || null,
          recentUploads,
        };
      } else if (recentUploads.length > 0) {
        divelogSummary = {
          scubaDives: 0,
          totalSessions: 0,
          totalHoursUnderwater: 0,
          maxScubaDepthM: 0,
          totalSites: 0,
          updatedAt: null,
          recentUploads,
        };
      }
    } catch {
      divelogSummary = null;
    }
  }

  const services = [site, voiceMemo, divelog];
  return {
    onlineCount: services.filter((s) => s.ok).length,
    totalCount: services.length,
    services,
    divelogSummary,
    checkedAt: new Date().toISOString(),
  };
}

const MAX_DIVELOG_UPLOAD_BYTES = 15 * 1024 * 1024 + 262144;

export async function uploadDivelog(env, request, fetchImpl = fetch) {
  if (!env.DIVELOG_UPLOAD_TOKEN) {
    return { status: 503, body: { ok: false, error: "Dive log upload token not configured." } };
  }
  const cl = Number(request.headers.get("Content-Length") || 0);
  if (Number.isFinite(cl) && cl > MAX_DIVELOG_UPLOAD_BYTES) {
    return { status: 413, body: { ok: false, error: "File exceeds 15 MB limit." } };
  }
  const ct = request.headers.get("Content-Type") || "";
  const ctLower = ct.toLowerCase();
  if (!ctLower.includes("multipart/form-data") && !ctLower.includes("application/json")) {
    return { status: 415, body: { ok: false, error: "Unsupported content type." } };
  }

  const dlUrl = (env.DIVELOG_WORKER_URL || "https://amr-divelog.amrsekilly.workers.dev").replace(/\/+$/, "");
  const runner =
    env.DIVELOG_SERVICE && typeof env.DIVELOG_SERVICE.fetch === "function"
      ? (u, init) => env.DIVELOG_SERVICE.fetch(u, init)
      : fetchImpl;

  try {
    const res = await runner(`${dlUrl}/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.DIVELOG_UPLOAD_TOKEN}`,
        "Content-Type": ct,
      },
      body: request.body,
    });
    const parsed = await res.json().catch(() => ({
      ok: false,
      error: `Dive log worker returned HTTP ${res.status}.`,
    }));
    return { status: res.status, body: parsed };
  } catch (err) {
    return {
      status: 502,
      body: { ok: false, error: err instanceof Error ? err.message : "Failed to reach dive log worker." },
    };
  }
}
