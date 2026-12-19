const MAX_BYTES = 5 * 1024 * 1024;
const MIN_BYTES = 1024;
const MAX_DURATION_SEC = 180;
const MULTIPART_OVERHEAD_BYTES = 262144;

const ALLOWED_MIME_EXT = new Map([
  ["audio/webm", "webm"],
  ["audio/mp4", "m4a"],
  ["audio/ogg", "ogg"],
  ["audio/mpeg", "mp3"],
  ["audio/wav", "wav"],
  ["audio/x-m4a", "m4a"],
  ["audio/aac", "aac"],
]);

const DEFAULT_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": "no-store",
};

function parseAllowedOrigins(env) {
  const raw = typeof env.ALLOWED_ORIGINS === "string" ? env.ALLOWED_ORIGINS : "";
  return new Set(
    raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  );
}

function corsHeaders(origin, allowedOrigins) {
  const headers = {
    ...DEFAULT_HEADERS,
    Vary: "Origin",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  };
  if (origin && allowedOrigins.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function jsonResponse(payload, status, origin, allowedOrigins) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...corsHeaders(origin, allowedOrigins),
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

function sanitizeText(value, maxLen) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, maxLen);
}

function baseMimeType(rawType) {
  if (typeof rawType !== "string") return "";
  return rawType.split(";")[0].trim().toLowerCase();
}

function parseDuration(rawValue) {
  const num = Number(rawValue);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.max(1, Math.min(MAX_DURATION_SEC, Math.round(num)));
}

async function sha256Bytes(value) {
  const data = new TextEncoder().encode(value);
  return crypto.subtle.digest("SHA-256", data);
}

async function timingSafeBearerCheck(request, expectedToken) {
  if (!expectedToken || typeof expectedToken !== "string") return false;
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return false;
  const provided = auth.slice("Bearer ".length).trim();
  if (!provided) return false;
  const [a, b] = await Promise.all([sha256Bytes(provided), sha256Bytes(expectedToken)]);
  return crypto.subtle.timingSafeEqual(a, b);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const allowedOrigins = parseAllowedOrigins(env);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(origin, allowedOrigins),
      });
    }

    try {
      // Health check
      if (request.method === "GET" && url.pathname === "/health") {
        return jsonResponse(
          {
            ok: true,
            service: "amr-voice-memo",
            maxSeconds: MAX_DURATION_SEC,
            maxBytes: MAX_BYTES,
          },
          200,
          origin,
          allowedOrigins
        );
      }

      // Public voice memo upload
      if (request.method === "POST" && url.pathname === "/upload") {
        if (!origin || !allowedOrigins.has(origin)) {
          console.log(
            JSON.stringify({
              event: "upload_rejected_origin",
              origin: origin || "missing",
              path: url.pathname,
            })
          );
          return jsonResponse(
            { ok: false, error: "Origin not allowed." },
            403,
            origin,
            allowedOrigins
          );
        }

        const contentLengthHeader = request.headers.get("Content-Length");
        if (contentLengthHeader) {
          const contentLength = Number(contentLengthHeader);
          if (Number.isFinite(contentLength) && contentLength > MAX_BYTES + MULTIPART_OVERHEAD_BYTES) {
            return jsonResponse(
              { ok: false, error: "Recording exceeds the 5 MB limit." },
              413,
              origin,
              allowedOrigins
            );
          }
        }

        const contentTypeHeader = (request.headers.get("Content-Type") || "").toLowerCase();
        if (!contentTypeHeader.includes("multipart/form-data")) {
          return jsonResponse(
            { ok: false, error: "Expected multipart/form-data upload." },
            415,
            origin,
            allowedOrigins
          );
        }

        let formData;
        try {
          formData = await request.formData();
        } catch {
          return jsonResponse(
            { ok: false, error: "Invalid form payload." },
            400,
            origin,
            allowedOrigins
          );
        }

        // Honeypot spam trap — pretend success without persisting
        const honeypot = formData.get("website");
        if (typeof honeypot === "string" && honeypot.trim().length > 0) {
          console.log(JSON.stringify({ event: "honeypot_triggered", origin }));
          return jsonResponse({ ok: true, id: "received" }, 200, origin, allowedOrigins);
        }

        const audio = formData.get("audio");
        if (!(audio instanceof Blob)) {
          return jsonResponse(
            { ok: false, error: "Missing audio file." },
            400,
            origin,
            allowedOrigins
          );
        }

        if (audio.size < MIN_BYTES) {
          return jsonResponse(
            { ok: false, error: "Recording is too short. Please record at least a second of audio." },
            400,
            origin,
            allowedOrigins
          );
        }

        if (audio.size > MAX_BYTES) {
          return jsonResponse(
            { ok: false, error: "Recording exceeds the 5 MB limit." },
            413,
            origin,
            allowedOrigins
          );
        }

        const mime = baseMimeType(audio.type);
        const ext = ALLOWED_MIME_EXT.get(mime);
        if (!ext) {
          return jsonResponse(
            { ok: false, error: `Unsupported audio format (${mime || "unknown"}).` },
            415,
            origin,
            allowedOrigins
          );
        }

        const now = new Date();
        const datePrefix = now.toISOString().slice(0, 10);
        const unixTs = Math.floor(now.getTime() / 1000);
        const id = crypto.randomUUID();
        const shortId = id.slice(0, 8);
        const baseKey = `memos/${datePrefix}/${unixTs}-${shortId}`;
        const audioKey = `${baseKey}.${ext}`;
        const metaKey = `${baseKey}.json`;

        const name = sanitizeText(formData.get("name"), 80);
        const email = sanitizeText(formData.get("email"), 120);
        const topic = sanitizeText(formData.get("topic"), 80) || "Question";
        const durationSec = parseDuration(formData.get("durationSec"));

        const metadata = {
          id,
          receivedAt: now.toISOString(),
          audioKey,
          contentType: audio.type || mime,
          sizeBytes: audio.size,
          durationSec,
          topic,
          name: name || null,
          email: email || null,
          country: request.cf?.country || null,
        };

        await env.MEMOS_BUCKET.put(audioKey, audio.stream(), {
          httpMetadata: {
            contentType: audio.type || mime,
          },
          customMetadata: {
            id,
            topic,
            name: name || "",
            durationSec: durationSec ? String(durationSec) : "",
          },
        });

        await env.MEMOS_BUCKET.put(metaKey, JSON.stringify(metadata, null, 2), {
          httpMetadata: {
            contentType: "application/json; charset=utf-8",
          },
        });

        console.log(
          JSON.stringify({
            event: "memo_stored",
            id,
            audioKey,
            sizeBytes: audio.size,
            mime,
            topic,
            durationSec,
          })
        );

        return jsonResponse(
          {
            ok: true,
            id,
            receivedAt: metadata.receivedAt,
            sizeBytes: audio.size,
          },
          201,
          origin,
          allowedOrigins
        );
      }

      // Admin: list recent memo metadata sidecars
      if (request.method === "GET" && url.pathname === "/admin/memos") {
        const authorized = await timingSafeBearerCheck(request, env.ADMIN_TOKEN);
        if (!authorized) {
          return jsonResponse({ ok: false, error: "Unauthorized." }, 401, origin, allowedOrigins);
        }

        const listed = await env.MEMOS_BUCKET.list({ prefix: "memos/", limit: 500 });
        const metaObjects = listed.objects
          .filter((obj) => obj.key.endsWith(".json"))
          .sort((a, b) => b.uploaded.getTime() - a.uploaded.getTime())
          .slice(0, 100);

        const memos = await Promise.all(
          metaObjects.map(async (obj) => {
            const data = await env.MEMOS_BUCKET.get(obj.key);
            if (!data) return null;
            try {
              return await data.json();
            } catch {
              return null;
            }
          })
        );

        return jsonResponse(
          {
            ok: true,
            count: memos.filter(Boolean).length,
            memos: memos.filter(Boolean),
          },
          200,
          origin,
          allowedOrigins
        );
      }

      // Admin: stream a specific memo audio file
      if (request.method === "GET" && url.pathname.startsWith("/admin/audio/")) {
        const authorized = await timingSafeBearerCheck(request, env.ADMIN_TOKEN);
        if (!authorized) {
          return jsonResponse({ ok: false, error: "Unauthorized." }, 401, origin, allowedOrigins);
        }

        const rawKey = url.pathname.slice("/admin/audio/".length);
        let key;
        try {
          key = decodeURIComponent(rawKey);
        } catch {
          return jsonResponse({ ok: false, error: "Invalid object key." }, 400, origin, allowedOrigins);
        }

        if (!key.startsWith("memos/") || key.includes("..") || key.startsWith("/")) {
          return jsonResponse({ ok: false, error: "Invalid object key." }, 400, origin, allowedOrigins);
        }

        const object = await env.MEMOS_BUCKET.get(key);
        if (!object) {
          return jsonResponse({ ok: false, error: "Audio not found." }, 404, origin, allowedOrigins);
        }

        const headers = new Headers(corsHeaders(origin, allowedOrigins));
        object.writeHttpMetadata(headers);
        headers.set("etag", object.httpEtag);
        headers.set("Accept-Ranges", "bytes");
        return new Response(object.body, { status: 200, headers });
      }

      return jsonResponse({ ok: false, error: "Not found." }, 404, origin, allowedOrigins);
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "worker_error",
          method: request.method,
          path: url.pathname,
          error: err instanceof Error ? err.message : String(err),
        })
      );
      return jsonResponse(
        { ok: false, error: "Internal server error." },
        500,
        origin,
        allowedOrigins
      );
    }
  },
};
