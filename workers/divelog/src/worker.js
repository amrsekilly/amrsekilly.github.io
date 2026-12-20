const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const SEED_URL = "https://amrsekilly.com/divelog.json";
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const KNOWN_SITES = [
  // Dahab
  { id: "blue-hole", name: "Blue Hole", region: "Dahab", lat: 28.5732, lng: 34.5385, radiusKm: 0.7, highlight: "40 m iconic wall, Saddle & Nitrox dives", zoom: 13 },
  { id: "coral-garden-canyon", name: "Coral Garden / The Canyon", region: "Dahab", lat: 28.5546, lng: 34.5212, radiusKm: 0.8, highlight: "Lagoon entry & coral canyon fissures", zoom: 13 },
  { id: "lighthouse-reef", name: "Lighthouse Reef", region: "Dahab", lat: 28.499, lng: 34.5193, radiusKm: 0.24, highlight: "Home reef · PADI Divemaster training & shore dives", zoom: 14 },
  { id: "mashraba-reef", name: "Mashraba Reef", region: "Dahab", lat: 28.4963, lng: 34.5166, radiusKm: 0.45, highlight: "40 m deep drop-off & evening night dives", zoom: 14 },
  { id: "the-islands", name: "The Islands", region: "Dahab", lat: 28.4773, lng: 34.5127, radiusKm: 0.8, highlight: "Coral labyrinth & sunlit sandy pools", zoom: 13 },
  { id: "three-pools", name: "Three Pools", region: "Dahab", lat: 28.4384, lng: 34.4626, radiusKm: 0.8, highlight: "Three interconnected sandy coral lagoons", zoom: 13 },
  { id: "the-caves", name: "The Caves (Umm Sid)", region: "Dahab", lat: 28.4183, lng: 34.4577, radiusKm: 0.9, highlight: "Dramatic cavern overhangs in southern Dahab", zoom: 13 },

  // Sharm & Ras Mohamed
  { id: "straits-of-tiran", name: "Straits of Tiran", region: "Sharm & Ras Mohamed", lat: 27.9992, lng: 34.4785, radiusKm: 2.5, highlight: "Jackson & Gordon Reefs · Sinai drift walls", zoom: 11 },
  { id: "sharm-reefs", name: "Sharm El Sheikh Reefs", region: "Sharm & Ras Mohamed", lat: 27.836, lng: 34.287, radiusKm: 4.5, highlight: "Ras Umm Sid, Temple & local reef walls", zoom: 11 },
  { id: "ras-mohamed", name: "Ras Mohamed (Shark & Yolanda)", region: "Sharm & Ras Mohamed", lat: 27.7365, lng: 34.2574, radiusKm: 2.8, highlight: "Sheer pelagic drop-off & Yolanda wreck cargo", hasSharks: true, zoom: 11 },

  // Hurghada & North
  { id: "gubal-northern", name: "Gubal / Northern Reefs", region: "Hurghada & North", lat: 27.6741, lng: 33.8008, radiusKm: 4.0, highlight: "Offshore northern Red Sea barrier reef", zoom: 10 },
  { id: "shaab-el-erg", name: "Sha'ab El Erg (Dolphin House)", region: "Hurghada & North", lat: 27.4091, lng: 33.8536, radiusKm: 2.0, highlight: "Horseshoe lagoon reef famous for dolphins", zoom: 11 },
  { id: "umm-gamar", name: "Umm Gamar / El Gouna Outer", region: "Hurghada & North", lat: 27.3531, lng: 33.9089, radiusKm: 2.2, highlight: "Outer barrier wall & coral pinnacles", zoom: 11 },
  { id: "el-gouna-reefs", name: "El Gouna Reefs (Abu Nugar)", region: "Hurghada & North", lat: 27.339, lng: 33.824, radiusKm: 3.5, highlight: "Coral gardens & Nitrox 32% dives", zoom: 11 },
  { id: "el-fanadir", name: "El Fanadir Reef", region: "Hurghada & North", lat: 27.2901, lng: 33.8312, radiusKm: 1.8, highlight: "3 km sloping wall & macro photography", zoom: 12 },
  { id: "gota-abu-ramada", name: "Gota Abu Ramada (The Aquarium)", region: "Hurghada & North", lat: 27.1396, lng: 33.9536, radiusKm: 1.5, highlight: "Vibrant coral plateau & BDE liveaboard check dive", zoom: 11 },

  // BDE Shark Safari
  { id: "big-brother", name: "Big Brother Island", region: "BDE Shark Safari", lat: 26.3143, lng: 34.8434, radiusKm: 1.2, highlight: "Oceanic whitetip shark encounters · Sep 2024 liveaboard", hasSharks: true, zoom: 10 },
  { id: "little-brother", name: "Little Brother Island", region: "BDE Shark Safari", lat: 26.3034, lng: 34.8619, radiusKm: 1.2, highlight: "Vertical soft-coral walls & pelagic sharks", hasSharks: true, zoom: 10 },
  { id: "daedalus-reef", name: "Daedalus Reef (Abu El Kizan)", region: "BDE Shark Safari", lat: 24.9341, lng: 35.8688, radiusKm: 2.0, highlight: "Isolated offshore reef · Oceanic whitetip sharks", hasSharks: true, zoom: 10 },
  { id: "elphinstone-reef", name: "Elphinstone Reef", region: "BDE Shark Safari", lat: 25.3064, lng: 34.862, radiusKm: 1.5, highlight: "Sheer pelagic shark wall · Nitrox 29%", hasSharks: true, zoom: 10 },
  { id: "ras-shona", name: "Ras Shona (Marsa Alam)", region: "BDE Shark Safari", lat: 25.4682, lng: 34.6815, radiusKm: 1.5, highlight: "Final BDE safari dives · Nitrox 29%", zoom: 10 },
];

async function loadExistingDivelog(env) {
  const obj = await env.DIVELOG_BUCKET.get("divelog.json");
  if (obj) {
    return { source: "r2", body: obj.body, json: async () => obj.json() };
  }
  const fallback = await fetch(SEED_URL, { cf: { cacheTtl: 60 } });
  if (fallback.ok) {
    const raw = await fallback.text();
    return { source: "seed", body: raw, json: async () => JSON.parse(raw) };
  }
  return null;
}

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
    "X-Content-Type-Options": "nosniff",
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

function jsonResponse(payload, status, origin, allowedOrigins, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...corsHeaders(origin, allowedOrigins),
      "Content-Type": "application/json; charset=utf-8",
      ...extraHeaders,
    },
  });
}

async function sha256Bytes(value) {
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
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

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function formatDuration(sec) {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const total = Math.round(sec);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function parseDurationToSec(raw) {
  if (typeof raw === "number" && Number.isFinite(raw)) return Math.round(raw);
  const str = String(raw || "").trim();
  if (!str) return 0;
  const parts = str.split(":").map((n) => Number(n));
  if (parts.some((n) => !Number.isFinite(n))) return 0;
  if (parts.length === 3) return Math.round(parts[0] * 3600 + parts[1] * 60 + parts[2]);
  if (parts.length === 2) return Math.round(parts[0] * 60 + parts[1]);
  return Math.round(parts[0]);
}

function formatGasMix(name, o2Raw) {
  const o2 = Number(o2Raw);
  if (Number.isFinite(o2) && o2 > 0) {
    const pct = o2 <= 1 ? Math.round(o2 * 100) : Math.round(o2);
    if (pct === 21) return "Air 21%";
    return `Nitrox ${pct}%`;
  }
  if (name && /nitrox/i.test(name)) return name;
  return "Air 21%";
}

function downsampleProfile(points, maxPoints = 40) {
  if (!Array.isArray(points) || points.length === 0) return [];
  const clean = points
    .map((p) => {
      const t = Number(p.t ?? p.time ?? p.divetime ?? 0);
      const d = Number(p.d ?? p.depth ?? 0);
      const rawTemp = p.temp ?? p.temperature ?? null;
      let temp = rawTemp === null || rawTemp === undefined || rawTemp === "" ? null : Number(rawTemp);
      if (temp !== null && Number.isFinite(temp) && temp > 100) temp = Number((temp - 273.15).toFixed(1));
      if (!Number.isFinite(t) || !Number.isFinite(d)) return null;
      return {
        t: Math.round(t),
        d: Number(d.toFixed(1)),
        ...(temp !== null && Number.isFinite(temp) ? { temp: Number(temp.toFixed(1)) } : {}),
      };
    })
    .filter(Boolean);
  if (clean.length <= maxPoints) return clean;
  const step = (clean.length - 1) / (maxPoints - 1);
  const out = [];
  for (let i = 0; i < maxPoints; i++) out.push(clean[Math.round(i * step)]);
  return out;
}

function extractWallClock(rawDt) {
  const s = String(rawDt || "").trim();
  const m = s.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
  if (m) {
    return { id: `${m[1]}T${m[2]}`, date: m[1], time: m[2], iso: s };
  }
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  const iso = d.toISOString();
  return { id: iso.slice(0, 16), date: iso.slice(0, 10), time: iso.slice(11, 16), iso };
}

function matchKnownSite(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) return null;
  let best = null;
  let bestDist = Infinity;
  for (const s of KNOWN_SITES) {
    const dist = haversineKm(lat, lng, s.lat, s.lng);
    if (dist <= s.radiusKm && dist < bestDist) {
      best = s;
      bestDist = dist;
    }
  }
  return best;
}

function parseUddfXml(xml) {
  const dives = [];
  const gasMap = new Map();
  const siteMap = new Map();

  for (const m of xml.matchAll(/<mix\b[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/mix>/gi)) {
    const name = m[2].match(/<name>([^<]+)<\/name>/i)?.[1]?.trim() || "";
    const o2 = m[2].match(/<o2>([^<]+)<\/o2>/i)?.[1]?.trim() || "";
    gasMap.set(m[1], formatGasMix(name, o2));
  }

  for (const m of xml.matchAll(/<site\b[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/site>/gi)) {
    const block = m[2];
    const nameRaw = block.match(/<name>([^<]+)<\/name>/i)?.[1]?.trim() || "";
    const lat = Number(block.match(/<latitude>([^<]+)<\/latitude>/i)?.[1]);
    const lng = Number(block.match(/<longitude>([^<]+)<\/longitude>/i)?.[1]);
    const hasCoords = Number.isFinite(lat) && Number.isFinite(lng) && !(lat === 0 && lng === 0);
    siteMap.set(m[1], {
      rawName: nameRaw.startsWith("site_") ? null : nameRaw || null,
      lat: hasCoords ? Number(lat.toFixed(5)) : null,
      lng: hasCoords ? Number(lng.toFixed(5)) : null,
    });
  }

  for (const m of xml.matchAll(/<dive\b[^>]*>([\s\S]*?)<\/dive>/gi)) {
    const block = m[1];
    const dtMatch = block.match(/<datetime>([^<]+)<\/datetime>/i);
    if (!dtMatch) continue;
    const wc = extractWallClock(dtMatch[1]);
    if (!wc) continue;

    const maxDepthMatch = block.match(/<greatestdepth>([^<]+)<\/greatestdepth>/i);
    const durMatch = block.match(/<diveduration>([^<]+)<\/diveduration>/i);
    const tempMatch = block.match(/<lowesttemperature>([^<]+)<\/lowesttemperature>/i);
    const siteRef = block.match(/<informationbeforedive>[\s\S]*?<link\b[^>]*ref="([^"]+)"/i)?.[1];
    const siteInfo = siteRef ? siteMap.get(siteRef) : null;

    const divemodeType = block.match(/<divemode\b[^>]*type="([^"]+)"/i)?.[1] || "";
    const apparatus = block.match(/<apparatus>([^<]+)<\/apparatus>/i)?.[1] || "";
    const mode = /apno|apnea|snorkel|free/i.test(`${divemodeType} ${apparatus}`) ? "Snorkeling" : "Scuba";

    const gasRef =
      block.match(/<switchmix\b[^>]*ref="([^"]+)"/i)?.[1] ||
      block.match(/<tankdata\b[^>]*>[\s\S]*?<link\b[^>]*ref="([^"]+)"/i)?.[1];
    const gas = mode === "Scuba" ? gasMap.get(gasRef) || "Air 21%" : null;

    let minTempC = tempMatch ? Number(tempMatch[1]) : null;
    if (minTempC !== null && Number.isFinite(minTempC) && minTempC > 100) {
      minTempC = Number((minTempC - 273.15).toFixed(1));
    }

    const waypoints = [];
    let depthSum = 0;
    let maxWpTemp = null;
    for (const wp of block.matchAll(/<waypoint\b[^>]*>([\s\S]*?)<\/waypoint>/gi)) {
      const tM = wp[1].match(/<divetime>([^<]+)<\/divetime>/i);
      const dM = wp[1].match(/<depth>([^<]+)<\/depth>/i);
      const tmpM = wp[1].match(/<temperature>([^<]+)<\/temperature>/i);
      if (tM && dM) {
        const dVal = Number(dM[1]);
        let tVal = tmpM ? Number(tmpM[1]) : null;
        if (tVal !== null && Number.isFinite(tVal) && tVal > 100) {
          tVal = Number((tVal - 273.15).toFixed(1));
        }
        if (tVal !== null && Number.isFinite(tVal)) {
          maxWpTemp = maxWpTemp === null ? tVal : Math.max(maxWpTemp, tVal);
        }
        depthSum += dVal;
        waypoints.push({ t: Number(tM[1]), d: dVal, temp: tVal });
      }
    }

    const avgDepthM = waypoints.length ? Number((depthSum / waypoints.length).toFixed(1)) : null;
    const profile = downsampleProfile(waypoints, 40);
    const maxDepthM = maxDepthMatch
      ? Number(Number(maxDepthMatch[1]).toFixed(1))
      : waypoints.reduce((mx, p) => Math.max(mx, p.d), 0);
    const durationSec = durMatch
      ? Math.round(Number(durMatch[1]))
      : waypoints.length
      ? Math.round(waypoints[waypoints.length - 1].t)
      : 0;

    dives.push({
      id: wc.id,
      mode,
      device: "Apple Watch",
      date: wc.date,
      time: wc.time,
      iso: wc.iso,
      durationSec,
      durationLabel: formatDuration(durationSec),
      maxDepthM,
      avgDepthM,
      minTempC: minTempC !== null && Number.isFinite(minTempC) ? Number(minTempC.toFixed(1)) : null,
      maxTempC: maxWpTemp !== null ? Number(maxWpTemp.toFixed(1)) : null,
      maxAscentMMin: null,
      lat: siteInfo?.lat ?? null,
      lng: siteInfo?.lng ?? null,
      site: siteInfo?.rawName || null,
      region: null,
      gas,
      profile,
    });
  }
  return dives;
}

function normalizeGenericDive(raw) {
  if (!raw || typeof raw !== "object") return null;
  const dtRaw = raw.id || raw.datetime || raw.startTime || raw.start_time || raw.date;
  const wc = extractWallClock(dtRaw);
  if (!wc) return null;
  const mode = /apno|apnea|snorkel|free/i.test(String(raw.mode || raw.type || raw.diveType || ""))
    ? "Snorkeling"
    : "Scuba";
  const durationSec = parseDurationToSec(
    raw.durationSec ?? raw.diveDuration ?? raw.bottomTime ?? raw.duration ?? raw.durationLabel ?? 0
  );
  const maxDepthM = Number(raw.maxDepthM ?? raw.maxDepth ?? raw.max_depth ?? raw.greatestDepth ?? 0);
  const avgDepthRaw = raw.avgDepthM ?? raw.avgDepth ?? raw.averageDepth ?? null;
  let minTempC = raw.minTempC ?? raw.minTemp ?? raw.lowestTemperature ?? raw.waterTemp ?? null;
  if (minTempC !== null && minTempC !== undefined && minTempC !== "") {
    minTempC = Number(minTempC);
    if (Number.isFinite(minTempC) && minTempC > 100) minTempC = Number((minTempC - 273.15).toFixed(1));
  } else {
    minTempC = null;
  }
  const lat = raw.lat !== undefined && raw.lat !== null ? Number(raw.lat) : null;
  const lng = raw.lng !== undefined && raw.lng !== null ? Number(raw.lng) : null;

  return {
    id: wc.id,
    mode,
    device: String(raw.device || raw.computer || "Apple Watch"),
    date: wc.date,
    time: wc.time,
    iso: raw.iso || wc.iso,
    durationSec,
    durationLabel: formatDuration(durationSec),
    maxDepthM: Number.isFinite(maxDepthM) ? Number(maxDepthM.toFixed(1)) : 0,
    avgDepthM:
      avgDepthRaw !== null && Number.isFinite(Number(avgDepthRaw))
        ? Number(Number(avgDepthRaw).toFixed(1))
        : null,
    minTempC: minTempC !== null && Number.isFinite(minTempC) ? Number(minTempC.toFixed(1)) : null,
    maxTempC: raw.maxTempC !== undefined && raw.maxTempC !== null ? Number(raw.maxTempC) : null,
    maxAscentMMin: raw.maxAscentMMin !== undefined && raw.maxAscentMMin !== null ? Number(raw.maxAscentMMin) : null,
    lat: lat !== null && Number.isFinite(lat) ? lat : null,
    lng: lng !== null && Number.isFinite(lng) ? lng : null,
    site: raw.site || raw.siteName || raw.locationName || null,
    region: raw.region || null,
    gas: raw.gas || raw.gasMix || (mode === "Scuba" ? "Air 21%" : null),
    profile: downsampleProfile(raw.profile || raw.samples || raw.waypoints || [], 40),
  };
}

function parseCsvText(csv) {
  const lines = String(csv || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];
  const splitRow = (line) => {
    const out = [];
    let cur = "";
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') inQ = !inQ;
      else if (ch === "," && !inQ) {
        out.push(cur.trim());
        cur = "";
      } else cur += ch;
    }
    out.push(cur.trim());
    return out;
  };
  const headers = splitRow(lines[0]).map((h) => h.toLowerCase());
  const idx = (regex) => headers.findIndex((h) => regex.test(h));
  const iDate = idx(/date|start|datetime|time/);
  const iDepth = idx(/max.?depth|depth/);
  const iDur = idx(/duration|dive.?time|bottom/);
  const iTemp = idx(/min.?temp|temp|water/);
  const iMode = idx(/mode|type/);
  const iSite = idx(/site|location|place/);
  const iLat = idx(/lat/);
  const iLng = idx(/lon|lng/);
  if (iDate === -1) return [];
  const dives = [];
  for (let r = 1; r < lines.length; r++) {
    const cols = splitRow(lines[r]);
    const norm = normalizeGenericDive({
      date: cols[iDate],
      maxDepth: iDepth >= 0 ? Number(cols[iDepth]) : 0,
      duration: iDur >= 0 ? cols[iDur] : 0,
      minTemp: iTemp >= 0 && cols[iTemp] !== "" ? Number(cols[iTemp]) : null,
      mode: iMode >= 0 ? cols[iMode] : "Scuba",
      site: iSite >= 0 ? cols[iSite] || null : null,
      lat: iLat >= 0 && cols[iLat] !== "" ? Number(cols[iLat]) : null,
      lng: iLng >= 0 && cols[iLng] !== "" ? Number(cols[iLng]) : null,
    });
    if (norm) dives.push(norm);
  }
  return dives;
}

async function inflateRawBytes(bytes) {
  const ds = new DecompressionStream("deflate-raw");
  const writer = ds.writable.getWriter();
  writer.write(bytes);
  writer.close();
  const ab = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(ab);
}

async function readZipEntries(arrayBuffer) {
  const buf = new Uint8Array(arrayBuffer);
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65558); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) throw new Error("Invalid ZIP archive.");
  const totalEntries = view.getUint16(eocdOffset + 10, true);
  let cdOffset = view.getUint32(eocdOffset + 16, true);
  const dec = new TextDecoder("utf-8");
  const entries = [];
  for (let i = 0; i < totalEntries; i++) {
    if (view.getUint32(cdOffset, true) !== 0x02014b50) break;
    const method = view.getUint16(cdOffset + 10, true);
    const compSize = view.getUint32(cdOffset + 20, true);
    const nameLen = view.getUint16(cdOffset + 28, true);
    const extraLen = view.getUint16(cdOffset + 30, true);
    const commentLen = view.getUint16(cdOffset + 32, true);
    const localOffset = view.getUint32(cdOffset + 42, true);
    const name = dec.decode(buf.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
    cdOffset += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith("/")) continue;
    const localNameLen = view.getUint16(localOffset + 26, true);
    const localExtraLen = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const compData = buf.subarray(dataStart, dataStart + compSize);
    if (method === 0) entries.push({ name, content: compData });
    else if (method === 8) entries.push({ name, content: await inflateRawBytes(compData) });
  }
  return entries;
}

function parseJsonPayload(parsed) {
  const out = [];
  if (Array.isArray(parsed?.dives)) {
    for (const item of parsed.dives) {
      const d = normalizeGenericDive(item);
      if (d) out.push(d);
    }
  } else if (Array.isArray(parsed)) {
    for (const item of parsed) {
      const d = normalizeGenericDive(item);
      if (d) out.push(d);
    }
  } else if (parsed && typeof parsed === "object" && (parsed.datetime || parsed.startTime || parsed.maxDepth)) {
    const d = normalizeGenericDive(parsed);
    if (d) out.push(d);
  }
  return out;
}

async function parseUploadedBytes(filename, bytes) {
  const lower = String(filename || "").toLowerCase();
  const dec = new TextDecoder("utf-8");
  if (lower.endsWith(".zip")) {
    const entries = await readZipEntries(bytes);
    const out = [];
    for (const entry of entries) {
      if (/\.(json|uddf|xml|csv)$/i.test(entry.name)) {
        out.push(...(await parseUploadedBytes(entry.name, entry.content)));
      }
    }
    return out;
  }
  const text = dec.decode(bytes);
  if (lower.endsWith(".uddf") || lower.endsWith(".xml")) return parseUddfXml(text);
  if (lower.endsWith(".csv")) return parseCsvText(text);
  if (lower.endsWith(".json")) return parseJsonPayload(JSON.parse(text));
  return [];
}

function buildSites(dives) {
  const scuba = dives.filter((d) => d.mode === "Scuba");
  const groups = new Map();
  const dynamicClusters = [];

  for (const d of scuba) {
    if (!Number.isFinite(d.lat) || !Number.isFinite(d.lng)) continue;
    const match = matchKnownSite(d.lat, d.lng);
    if (match) {
      d.site = match.name;
      d.region = match.region;
      const g = groups.get(match.id) || { meta: match, dives: [] };
      g.dives.push(d);
      groups.set(match.id, g);
    } else {
      let placed = null;
      for (const c of dynamicClusters) {
        if (haversineKm(d.lat, d.lng, c.lat, c.lng) <= 1.2) {
          placed = c;
          break;
        }
      }
      if (!placed) {
        placed = {
          id: `site-${d.lat.toFixed(3)}-${d.lng.toFixed(3)}`,
          lat: d.lat,
          lng: d.lng,
          dives: [],
        };
        dynamicClusters.push(placed);
      }
      placed.dives.push(d);
      const n = placed.dives.length;
      placed.lat = placed.dives.reduce((s, x) => s + x.lat, 0) / n;
      placed.lng = placed.dives.reduce((s, x) => s + x.lng, 0) / n;
      d.site = d.site || `Red Sea Site (${placed.lat.toFixed(2)}°N)`;
      d.region = d.region || "Red Sea";
    }
  }

  const sites = [];
  for (const { meta, dives: gd } of groups.values()) {
    const temps = gd.map((x) => x.minTempC).filter((t) => typeof t === "number");
    const dates = gd.map((x) => x.date).sort();
    sites.push({
      id: meta.id,
      name: meta.name,
      region: meta.region,
      lat: meta.lat,
      lng: meta.lng,
      diveCount: gd.length,
      maxDepthM: Math.max(...gd.map((x) => x.maxDepthM || 0)),
      minTempC: temps.length ? Math.min(...temps) : null,
      maxTempC: temps.length ? Math.max(...temps) : null,
      firstDate: dates[0] || null,
      lastDate: dates[dates.length - 1] || null,
      highlight: meta.highlight,
      hasSharks: Boolean(meta.hasSharks),
      zoom: meta.zoom || 12,
    });
  }

  for (const c of dynamicClusters) {
    const temps = c.dives.map((x) => x.minTempC).filter((t) => typeof t === "number");
    const dates = c.dives.map((x) => x.date).sort();
    sites.push({
      id: c.id,
      name: `Red Sea Site (${c.lat.toFixed(2)}°N, ${c.lng.toFixed(2)}°E)`,
      region: "Red Sea",
      lat: Number(c.lat.toFixed(4)),
      lng: Number(c.lng.toFixed(4)),
      diveCount: c.dives.length,
      maxDepthM: Math.max(...c.dives.map((x) => x.maxDepthM || 0)),
      minTempC: temps.length ? Math.min(...temps) : null,
      maxTempC: temps.length ? Math.max(...temps) : null,
      firstDate: dates[0] || null,
      lastDate: dates[dates.length - 1] || null,
      highlight: "Logged dive site via Oceanic+ GPS",
      hasSharks: false,
      zoom: 12,
    });
  }

  for (const d of dives) {
    if (d.mode !== "Scuba" && !d.site && Number.isFinite(d.lat) && Number.isFinite(d.lng)) {
      const m = matchKnownSite(d.lat, d.lng);
      if (m) {
        d.site = m.name;
        d.region = m.region;
      }
    }
  }

  return sites.sort((a, b) => b.diveCount - a.diveCount || a.name.localeCompare(b.name));
}

function mergeDives(existing, incoming) {
  const byId = new Map();
  let added = 0;
  let updated = 0;
  for (const d of existing) byId.set(d.id, d);
  for (const dive of incoming) {
    const prev = byId.get(dive.id);
    if (!prev) {
      byId.set(dive.id, dive);
      added++;
    } else {
      byId.set(dive.id, {
        ...prev,
        ...dive,
        avgDepthM: dive.avgDepthM ?? prev.avgDepthM ?? null,
        site: dive.site ?? prev.site ?? null,
        region: dive.region ?? prev.region ?? null,
        lat: dive.lat ?? prev.lat ?? null,
        lng: dive.lng ?? prev.lng ?? null,
        gas: dive.gas ?? prev.gas ?? null,
        minTempC: dive.minTempC ?? prev.minTempC ?? null,
        maxTempC: dive.maxTempC ?? prev.maxTempC ?? null,
        profile: dive.profile?.length ? dive.profile : prev.profile || [],
      });
      updated++;
    }
  }
  return { dives: Array.from(byId.values()).sort((a, b) => b.id.localeCompare(a.id)), added, updated };
}

function buildDataset(dives) {
  const sites = buildSites(dives);
  const scuba = dives.filter((d) => d.mode === "Scuba");
  const snorkeling = dives.filter((d) => d.mode !== "Scuba");
  const totalSec = dives.reduce((s, d) => s + (d.durationSec || 0), 0);
  const scubaSec = scuba.reduce((s, d) => s + (d.durationSec || 0), 0);
  const maxScubaDepthM = scuba.reduce((mx, d) => Math.max(mx, d.maxDepthM || 0), 0);
  const longestScubaSec = scuba.reduce((mx, d) => Math.max(mx, d.durationSec || 0), 0);
  const scubaTemps = scuba.map((d) => d.minTempC).filter((t) => typeof t === "number" && Number.isFinite(t));
  const sortedDates = dives.map((d) => d.date).filter(Boolean).sort();
  const monthMap = new Map();

  for (const d of dives) {
    const month = d.date.slice(0, 7);
    const [yyyy, mm] = month.split("-");
    const label = `${MONTH_SHORT[Number(mm) - 1]} ${yyyy.slice(2)}`;
    const cur = monthMap.get(month) || { month, label, scuba: 0, snorkeling: 0, total: 0, maxDepthM: 0, minutes: 0 };
    if (d.mode === "Scuba") {
      cur.scuba++;
      cur.maxDepthM = Math.max(cur.maxDepthM, d.maxDepthM || 0);
    } else cur.snorkeling++;
    cur.total++;
    cur.minutes += Math.round((d.durationSec || 0) / 60);
    monthMap.set(month, cur);
  }

  const bucketDefs = [
    { key: "0-12", label: "0–12 m", min: 0, max: 12.99 },
    { key: "13-20", label: "13–20 m", min: 13, max: 20.99 },
    { key: "21-30", label: "21–30 m", min: 21, max: 30.99 },
    { key: "31-40", label: "31–40 m", min: 31, max: 40.99 },
  ];
  if (maxScubaDepthM > 40.99) bucketDefs.push({ key: "40+", label: "40 m+", min: 41, max: 999 });

  return {
    source: "Oceanic+ UDDF 3.2.1",
    computer: "Apple Watch",
    defaults: { gas: "Air 21%", gradientFactors: "70/85", units: "Metric (°C)" },
    updatedAt: new Date().toISOString(),
    summary: {
      totalSessions: dives.length,
      scubaDives: scuba.length,
      snorkelingSessions: snorkeling.length,
      totalSites: sites.length,
      mappedScubaDives: sites.reduce((s, x) => s + x.diveCount, 0),
      scubaMinutes: Math.round(scubaSec / 60),
      scubaHoursUnderwater: Math.round(scubaSec / 3600),
      totalMinutes: Math.round(totalSec / 60),
      totalHoursUnderwater: Math.round(scubaSec / 3600),
      maxScubaDepthM: Number(maxScubaDepthM.toFixed(1)),
      longestScubaSec,
      avgScubaMin: scuba.length ? Math.round(scubaSec / scuba.length / 60) : 0,
      minScubaTempC: scubaTemps.length ? Math.min(...scubaTemps) : null,
      maxScubaTempC: scubaTemps.length ? Math.max(...scubaTemps) : null,
      dateRange: { first: sortedDates[0] || null, last: sortedDates[sortedDates.length - 1] || null },
    },
    sites,
    monthlyActivity: Array.from(monthMap.values()).sort((a, b) => a.month.localeCompare(b.month)),
    depthBuckets: bucketDefs.map((b) => ({
      key: b.key,
      label: b.label,
      count: scuba.filter((d) => d.maxDepthM >= b.min && d.maxDepthM <= b.max).length,
    })),
    dives,
  };
}

const ADMIN_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Oceanic+ Dive Log Sync — amrsekilly.com</title>
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body {
      margin: 0; min-height: 100vh; padding: 24px 16px;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
      background: radial-gradient(ellipse at top, rgba(59,158,255,0.16), transparent 55%), #0d0f12;
      color: #f3f5f7; display: flex; justify-content: center; align-items: flex-start;
    }
    .card {
      width: 100%; max-width: 440px; background: #15181e;
      border: 1px solid #2a303b; border-radius: 18px; padding: 24px;
      box-shadow: 0 20px 50px -20px rgba(0,0,0,0.75);
    }
    .eyebrow { font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: #3b9eff; font-weight: 600; }
    h1 { margin: 8px 0 6px; font-size: 22px; letter-spacing: -0.02em; }
    p { margin: 0 0 18px; font-size: 14px; line-height: 1.5; color: #9aa3b0; }
    label { display: block; font-size: 12px; font-weight: 600; color: #9aa3b0; margin: 14px 0 6px; }
    input[type="password"], input[type="file"] {
      width: 100%; padding: 11px 12px; border-radius: 10px;
      border: 1px solid #2a303b; background: #0d0f12; color: #f3f5f7; font-size: 14px;
    }
    button {
      width: 100%; margin-top: 18px; padding: 12px 16px; border: 0; border-radius: 10px;
      background: #ff5100; color: #fff; font-size: 14px; font-weight: 600; cursor: pointer;
    }
    button:disabled { opacity: 0.55; cursor: not-allowed; }
    .status {
      margin-top: 16px; padding: 12px; border-radius: 10px; font-size: 13px; line-height: 1.45;
      background: #1d2129; border: 1px solid #2a303b; display: none;
    }
    .status.ok { display: block; border-color: rgba(59,158,255,0.45); color: #cde6ff; }
    .status.err { display: block; border-color: rgba(239,68,68,0.45); color: #fecaca; }
    .link { display: inline-block; margin-top: 16px; font-size: 13px; color: #7cc0ff; text-decoration: none; }
  </style>
</head>
<body>
  <main class="card">
    <div class="eyebrow">Oceanic+ &rarr; amrsekilly.com</div>
    <h1>Sync Dive Log</h1>
    <p>Upload your Oceanic+ iPhone export (<strong>.zip</strong>, <strong>.uddf</strong>, <strong>.json</strong>, or <strong>.csv</strong>) to merge new dives, update the Red Sea map, and unlock full depth &amp; temperature curves.</p>
    <form id="f">
      <label for="tok">Upload passphrase</label>
      <input id="tok" type="password" placeholder="Paste UPLOAD_TOKEN" required autocomplete="current-password" />
      <label for="file">Oceanic+ export file</label>
      <input id="file" type="file" accept=".zip,.uddf,.xml,.json,.csv" required />
      <button id="btn" type="submit">Upload &amp; Merge Dives</button>
    </form>
    <div id="status" class="status"></div>
    <a class="link" href="https://amrsekilly.com/off-screen/">Open live /off-screen/ dashboard &rarr;</a>
  </main>
  <script>
    const tok = document.getElementById("tok");
    const file = document.getElementById("file");
    const btn = document.getElementById("btn");
    const status = document.getElementById("status");
    const saved = localStorage.getItem("amr-divelog-token");
    if (saved) tok.value = saved;
    document.getElementById("f").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!file.files[0]) return;
      btn.disabled = true;
      btn.textContent = "Uploading & merging...";
      status.className = "status";
      try {
        const fd = new FormData();
        fd.append("file", file.files[0]);
        const res = await fetch("/upload", {
          method: "POST",
          headers: { Authorization: "Bearer " + tok.value.trim() },
          body: fd,
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || ("HTTP " + res.status));
        localStorage.setItem("amr-divelog-token", tok.value.trim());
        status.className = "status ok";
        status.textContent = "Synced! Added " + data.added + " new, updated " + data.updated + ". Total: " + data.scubaDives + " scuba across " + data.totalSites + " sites (" + data.totalSessions + " sessions).";
        file.value = "";
      } catch (err) {
        status.className = "status err";
        status.textContent = err.message || "Upload failed.";
      } finally {
        btn.disabled = false;
        btn.textContent = "Upload & Merge Dives";
      }
    });
  </script>
</body>
</html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const allowedOrigins = parseAllowedOrigins(env);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin, allowedOrigins) });
    }

    try {
      if (request.method === "GET" && url.pathname === "/health") {
        return jsonResponse({ ok: true, service: "amr-divelog" }, 200, origin, allowedOrigins);
      }

      if (request.method === "GET" && (url.pathname === "/admin" || url.pathname === "/admin/")) {
        return new Response(ADMIN_HTML, {
          status: 200,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "no-store",
          },
        });
      }

      if (request.method === "GET" && url.pathname === "/dives") {
        const existing = await loadExistingDivelog(env);
        if (!existing) {
          return jsonResponse({ ok: false, error: "Dive log not available yet." }, 404, origin, allowedOrigins);
        }
        const headers = new Headers(corsHeaders(origin, allowedOrigins));
        headers.set("Content-Type", "application/json; charset=utf-8");
        headers.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
        headers.set("X-Divelog-Source", existing.source);
        return new Response(existing.body, { status: 200, headers });
      }

      if (request.method === "POST" && url.pathname === "/upload") {
        const authorized = await timingSafeBearerCheck(request, env.UPLOAD_TOKEN);
        if (!authorized) {
          return jsonResponse({ ok: false, error: "Unauthorized." }, 401, origin, allowedOrigins);
        }

        const cl = Number(request.headers.get("Content-Length") || 0);
        if (cl > MAX_UPLOAD_BYTES) {
          return jsonResponse({ ok: false, error: "File exceeds 15 MB limit." }, 413, origin, allowedOrigins);
        }

        const ct = (request.headers.get("Content-Type") || "").toLowerCase();
        let filename = "upload.json";
        let incomingBytes;
        let incoming = [];

        if (ct.includes("multipart/form-data")) {
          const fd = await request.formData();
          const file = fd.get("file");
          if (!(file instanceof Blob)) {
            return jsonResponse({ ok: false, error: "Missing file field." }, 400, origin, allowedOrigins);
          }
          if (file.size > MAX_UPLOAD_BYTES) {
            return jsonResponse({ ok: false, error: "File exceeds 15 MB limit." }, 413, origin, allowedOrigins);
          }
          filename = String(file.name || "export.zip").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
          incomingBytes = new Uint8Array(await file.arrayBuffer());
          incoming = await parseUploadedBytes(filename, incomingBytes);
        } else if (ct.includes("application/json")) {
          const text = await request.text();
          incomingBytes = new TextEncoder().encode(text);
          incoming = parseJsonPayload(JSON.parse(text));
        } else {
          return jsonResponse({ ok: false, error: "Unsupported content type." }, 415, origin, allowedOrigins);
        }

        if (incoming.length === 0) {
          return jsonResponse(
            { ok: false, error: "No valid dives found in that file." },
            400,
            origin,
            allowedOrigins
          );
        }

        const now = new Date();
        const archiveKey = `uploads/${now.toISOString().slice(0, 10)}/${Math.floor(now.getTime() / 1000)}-${filename}`;
        await env.DIVELOG_BUCKET.put(archiveKey, incomingBytes);

        const existingEntry = await loadExistingDivelog(env);
        const existingData = existingEntry ? await existingEntry.json() : { dives: [] };
        const { dives, added, updated } = mergeDives(
          Array.isArray(existingData.dives) ? existingData.dives : [],
          incoming
        );
        const dataset = buildDataset(dives);

        await env.DIVELOG_BUCKET.put("divelog.json", JSON.stringify(dataset), {
          httpMetadata: { contentType: "application/json; charset=utf-8" },
        });

        console.log(
          JSON.stringify({
            event: "divelog_synced",
            filename,
            added,
            updated,
            totalSessions: dataset.summary.totalSessions,
            scubaDives: dataset.summary.scubaDives,
            totalSites: dataset.summary.totalSites,
          })
        );

        return jsonResponse(
          {
            ok: true,
            added,
            updated,
            totalSessions: dataset.summary.totalSessions,
            scubaDives: dataset.summary.scubaDives,
            totalSites: dataset.summary.totalSites,
            updatedAt: dataset.updatedAt,
          },
          200,
          origin,
          allowedOrigins
        );
      }

      return jsonResponse({ ok: false, error: "Not found." }, 404, origin, allowedOrigins);
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "divelog_error",
          method: request.method,
          path: url.pathname,
          error: err instanceof Error ? err.message : String(err),
        })
      );
      return jsonResponse({ ok: false, error: "Internal server error." }, 500, origin, allowedOrigins);
    }
  },
};
