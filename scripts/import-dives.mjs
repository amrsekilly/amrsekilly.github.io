#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const DEFAULT_OUTPUT = path.resolve("src/data/divelog.json");

const ENRICHMENTS = {
  "2026-01-03T12:32": {
    avgDepthM: 8,
    site: "Dahab Light House",
    gas: "Air 21%",
  },
};

const MONTH_MAP = {
  january: "01",
  february: "02",
  march: "03",
  april: "04",
  may: "05",
  june: "06",
  july: "07",
  august: "08",
  september: "09",
  october: "10",
  november: "11",
  december: "12",
};

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatDuration(sec) {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const total = Math.round(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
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

function downsampleProfile(points, maxPoints = 60) {
  if (!Array.isArray(points) || points.length === 0) return [];
  const clean = points
    .map((p) => {
      const t = Number(p.t ?? p.time ?? p.divetime ?? 0);
      const d = Number(p.d ?? p.depth ?? 0);
      const tempRaw = p.temp ?? p.temperature ?? null;
      let temp = tempRaw === null || tempRaw === undefined || tempRaw === "" ? null : Number(tempRaw);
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
  for (let i = 0; i < maxPoints; i++) {
    out.push(clean[Math.round(i * step)]);
  }
  return out;
}

function parseOceanicCardText(text) {
  const lines = String(text || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 3) return null;

  const first = lines[0];
  const mode = /snorkel/i.test(first) ? "Snorkeling" : "Scuba";
  const device = first.replace(/^(Scuba|Snorkeling)\s*/i, "").trim() || "Apple Watch";

  const dtMatch = lines[1].match(/^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})\s*-\s*(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!dtMatch) return null;
  const mm = MONTH_MAP[dtMatch[1].toLowerCase()];
  if (!mm) return null;
  const dd = dtMatch[2].padStart(2, "0");
  const yyyy = dtMatch[3];
  let hh = Number(dtMatch[4]);
  const min = dtMatch[5];
  const ampm = dtMatch[6].toUpperCase();
  if (ampm === "PM" && hh < 12) hh += 12;
  if (ampm === "AM" && hh === 12) hh = 0;
  const hhStr = String(hh).padStart(2, "0");
  const date = `${yyyy}-${mm}-${dd}`;
  const time = `${hhStr}:${min}`;
  const id = `${date}T${time}`;

  const joined = lines.join("\n");
  const durMatch = joined.match(/DIVE TIME\s*([0-9:]+)/i);
  const depthMatch = joined.match(/MAX DEPTH\s*([0-9.]+)\s*m/i);
  const tempMatch = joined.match(/MIN TEMP\s*(-?[0-9.]+)\s*°?C/i);
  const ascentMatch = joined.match(/MAX ASCENT RATE\s*([0-9.]+)\s*m\/min/i);

  const durationSec = durMatch ? parseDurationToSec(durMatch[1]) : 0;
  const maxDepthM = depthMatch ? Number(depthMatch[1]) : 0;
  const minTempC = tempMatch ? Number(tempMatch[1]) : null;
  const maxAscentMMin = ascentMatch ? Number(ascentMatch[1]) : null;

  return {
    id,
    mode,
    device,
    date,
    time,
    iso: `${id}:00Z`,
    durationSec,
    durationLabel: formatDuration(durationSec),
    maxDepthM,
    avgDepthM: null,
    minTempC,
    maxAscentMMin,
    site: null,
    gas: mode === "Scuba" ? "Air 21%" : null,
    profile: [],
  };
}

function normalizeGenericDive(raw) {
  if (!raw || typeof raw !== "object") return null;
  if (typeof raw.id === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(raw.id)) {
    const id = raw.id.slice(0, 16);
    const [date, time] = id.split("T");
    const durationSec = Number(raw.durationSec ?? parseDurationToSec(raw.duration ?? raw.durationLabel));
    const maxDepthM = Number(raw.maxDepthM ?? raw.maxDepth ?? 0);
    const minTempRaw = raw.minTempC ?? raw.minTemp ?? raw.waterTemp ?? null;
    let minTempC = minTempRaw === null || minTempRaw === undefined ? null : Number(minTempRaw);
    if (minTempC !== null && minTempC > 100) minTempC = Number((minTempC - 273.15).toFixed(1));
    return {
      id,
      mode: /snorkel/i.test(String(raw.mode || raw.type || "")) ? "Snorkeling" : "Scuba",
      device: String(raw.device || "Apple Watch"),
      date,
      time,
      iso: raw.iso || `${id}:00Z`,
      durationSec: Number.isFinite(durationSec) ? Math.round(durationSec) : 0,
      durationLabel: formatDuration(durationSec),
      maxDepthM: Number.isFinite(maxDepthM) ? Number(maxDepthM.toFixed(1)) : 0,
      avgDepthM: raw.avgDepthM !== null && raw.avgDepthM !== undefined ? Number(raw.avgDepthM) : null,
      minTempC: minTempC !== null && Number.isFinite(minTempC) ? Number(minTempC.toFixed(1)) : null,
      maxAscentMMin:
        raw.maxAscentMMin !== null && raw.maxAscentMMin !== undefined ? Number(raw.maxAscentMMin) : null,
      site: raw.site || raw.location || null,
      gas: raw.gas || raw.gasMix || (/snorkel/i.test(String(raw.mode || "")) ? null : "Air 21%"),
      profile: downsampleProfile(raw.profile || raw.samples || raw.waypoints || []),
    };
  }

  const dtRaw = raw.datetime || raw.startTime || raw.start_time || raw.date;
  if (!dtRaw) return null;
  const parsedDate = new Date(dtRaw);
  if (Number.isNaN(parsedDate.getTime())) return null;
  const iso = parsedDate.toISOString();
  const id = iso.slice(0, 16);
  const [date, time] = id.split("T");
  const mode = /snorkel|free/i.test(String(raw.mode || raw.type || raw.diveType || ""))
    ? "Snorkeling"
    : "Scuba";
  const durationSec = parseDurationToSec(
    raw.durationSec ?? raw.diveDuration ?? raw.bottomTime ?? raw.duration ?? 0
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

  return {
    id,
    mode,
    device: String(raw.device || raw.computer || "Apple Watch"),
    date,
    time,
    iso,
    durationSec,
    durationLabel: formatDuration(durationSec),
    maxDepthM: Number.isFinite(maxDepthM) ? Number(maxDepthM.toFixed(1)) : 0,
    avgDepthM: avgDepthRaw !== null && Number.isFinite(Number(avgDepthRaw)) ? Number(Number(avgDepthRaw).toFixed(1)) : null,
    minTempC: minTempC !== null && Number.isFinite(minTempC) ? minTempC : null,
    maxAscentMMin:
      raw.maxAscentMMin !== undefined && raw.maxAscentMMin !== null
        ? Number(raw.maxAscentMMin)
        : raw.maxAscentRate !== undefined && raw.maxAscentRate !== null
        ? Number(raw.maxAscentRate)
        : null,
    site: raw.site || raw.siteName || raw.locationName || null,
    gas: raw.gas || raw.gasMix || (mode === "Scuba" ? "Air 21%" : null),
    profile: downsampleProfile(raw.profile || raw.samples || raw.waypoints || []),
  };
}

function parseUddfXml(xml) {
  const dives = [];
  const siteMap = new Map();

  for (const m of xml.matchAll(/<site\b[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/site>/gi)) {
    const nameMatch = m[2].match(/<name>([^<]+)<\/name>/i);
    if (nameMatch) siteMap.set(m[1], nameMatch[1].trim());
  }

  for (const m of xml.matchAll(/<dive\b[^>]*>([\s\S]*?)<\/dive>/gi)) {
    const block = m[1];
    const dtMatch = block.match(/<datetime>([^<]+)<\/datetime>/i);
    if (!dtMatch) continue;
    const parsedDate = new Date(dtMatch[1].trim());
    if (Number.isNaN(parsedDate.getTime())) continue;
    const iso = parsedDate.toISOString();
    const id = iso.slice(0, 16);
    const [date, time] = id.split("T");

    const maxDepthMatch = block.match(/<greatestdepth>([^<]+)<\/greatestdepth>/i);
    const durMatch = block.match(/<diveduration>([^<]+)<\/diveduration>/i);
    const tempMatch = block.match(/<lowesttemperature>([^<]+)<\/lowesttemperature>/i);
    const linkMatch = block.match(/<link\b[^>]*ref="([^"]+)"/i);

    let minTempC = tempMatch ? Number(tempMatch[1]) : null;
    if (minTempC !== null && Number.isFinite(minTempC) && minTempC > 100) {
      minTempC = Number((minTempC - 273.15).toFixed(1));
    }

    const waypoints = [];
    for (const wp of block.matchAll(/<waypoint\b[^>]*>([\s\S]*?)<\/waypoint>/gi)) {
      const tM = wp[1].match(/<divetime>([^<]+)<\/divetime>/i);
      const dM = wp[1].match(/<depth>([^<]+)<\/depth>/i);
      const tmpM = wp[1].match(/<temperature>([^<]+)<\/temperature>/i);
      if (tM && dM) {
        waypoints.push({ t: Number(tM[1]), d: Number(dM[1]), temp: tmpM ? Number(tmpM[1]) : null });
      }
    }

    const profile = downsampleProfile(waypoints, 60);
    const maxDepthM = maxDepthMatch
      ? Number(Number(maxDepthMatch[1]).toFixed(1))
      : profile.reduce((mx, p) => Math.max(mx, p.d), 0);
    const durationSec = durMatch
      ? Math.round(Number(durMatch[1]))
      : profile.length
      ? profile[profile.length - 1].t
      : 0;
    const site = linkMatch ? siteMap.get(linkMatch[1]) || null : null;
    const mode = /snorkel|apnea|free/i.test(block.match(/<apparatus>([^<]+)<\/apparatus>/i)?.[1] || "")
      ? "Snorkeling"
      : "Scuba";

    dives.push({
      id,
      mode,
      device: "Apple Watch",
      date,
      time,
      iso,
      durationSec,
      durationLabel: formatDuration(durationSec),
      maxDepthM,
      avgDepthM: profile.length
        ? Number((profile.reduce((s, p) => s + p.d, 0) / profile.length).toFixed(1))
        : null,
      minTempC: minTempC !== null && Number.isFinite(minTempC) ? Number(minTempC.toFixed(1)) : null,
      maxAscentMMin: null,
      site,
      gas: mode === "Scuba" ? "Air 21%" : null,
      profile,
    });
  }
  return dives;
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
      } else {
        cur += ch;
      }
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
  if (iDate === -1) return [];

  const dives = [];
  for (let r = 1; r < lines.length; r++) {
    const cols = splitRow(lines[r]);
    const raw = {
      date: cols[iDate],
      maxDepth: iDepth >= 0 ? Number(cols[iDepth]) : 0,
      duration: iDur >= 0 ? cols[iDur] : 0,
      minTemp: iTemp >= 0 && cols[iTemp] !== "" ? Number(cols[iTemp]) : null,
      mode: iMode >= 0 ? cols[iMode] : "Scuba",
      site: iSite >= 0 ? cols[iSite] || null : null,
    };
    const norm = normalizeGenericDive(raw);
    if (norm) dives.push(norm);
  }
  return dives;
}

function readZipEntries(buf) {
  // Find End of Central Directory record
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65558); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) throw new Error("Invalid ZIP archive (missing EOCD).");
  const totalEntries = buf.readUInt16LE(eocdOffset + 10);
  let cdOffset = buf.readUInt32LE(eocdOffset + 16);

  const entries = [];
  for (let i = 0; i < totalEntries; i++) {
    if (buf.readUInt32LE(cdOffset) !== 0x02014b50) break;
    const method = buf.readUInt16LE(cdOffset + 10);
    const compSize = buf.readUInt32LE(cdOffset + 20);
    const nameLen = buf.readUInt16LE(cdOffset + 28);
    const extraLen = buf.readUInt16LE(cdOffset + 30);
    const commentLen = buf.readUInt16LE(cdOffset + 32);
    const localHeaderOffset = buf.readUInt32LE(cdOffset + 42);
    const name = buf.subarray(cdOffset + 46, cdOffset + 46 + nameLen).toString("utf8");
    cdOffset += 46 + nameLen + extraLen + commentLen;

    if (name.endsWith("/")) continue;
    const localNameLen = buf.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const compData = buf.subarray(dataStart, dataStart + compSize);
    if (method === 0) {
      entries.push({ name, content: compData });
    } else if (method === 8) {
      entries.push({ name, content: zlib.inflateRawSync(compData) });
    }
  }
  return entries;
}

function parseJsonPayload(parsed) {
  const out = [];
  if (parsed?.value?.slice0to60 && Array.isArray(parsed.value.slice0to60)) {
    for (const s of parsed.value.slice0to60) {
      const d = parseOceanicCardText(s);
      if (d) out.push(d);
    }
  }
  if (parsed?.value?.slice60to118 && Array.isArray(parsed.value.slice60to118)) {
    for (const s of parsed.value.slice60to118) {
      const d = parseOceanicCardText(s);
      if (d) out.push(d);
    }
  }
  if (Array.isArray(parsed?.dives)) {
    for (const item of parsed.dives) {
      const d = normalizeGenericDive(item);
      if (d) out.push(d);
    }
  } else if (Array.isArray(parsed)) {
    for (const item of parsed) {
      if (typeof item === "string") {
        const d = parseOceanicCardText(item);
        if (d) out.push(d);
      } else {
        const d = normalizeGenericDive(item);
        if (d) out.push(d);
      }
    }
  } else if (parsed && typeof parsed === "object" && (parsed.datetime || parsed.startTime || parsed.maxDepth)) {
    const d = normalizeGenericDive(parsed);
    if (d) out.push(d);
  }
  return out;
}

function parseFileBuffer(filename, buf) {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".zip")) {
    const entries = readZipEntries(buf);
    const out = [];
    for (const entry of entries) {
      if (/\.(json|uddf|xml|csv)$/i.test(entry.name)) {
        out.push(...parseFileBuffer(entry.name, entry.content));
      }
    }
    return out;
  }
  const text = buf.toString("utf8");
  if (lower.endsWith(".uddf") || lower.endsWith(".xml")) {
    return parseUddfXml(text);
  }
  if (lower.endsWith(".csv")) {
    return parseCsvText(text);
  }
  if (lower.endsWith(".json")) {
    return parseJsonPayload(JSON.parse(text));
  }
  return [];
}

function mergeDives(existing, incoming) {
  const byId = new Map();
  let added = 0;
  let updated = 0;

  for (const dive of existing) {
    byId.set(dive.id, dive);
  }

  for (const dive of incoming) {
    const prev = byId.get(dive.id);
    const enrich = ENRICHMENTS[dive.id] || {};
    if (!prev) {
      byId.set(dive.id, { ...dive, ...enrich });
      added++;
    } else {
      const merged = {
        ...prev,
        ...dive,
        avgDepthM: dive.avgDepthM ?? prev.avgDepthM ?? enrich.avgDepthM ?? null,
        site: dive.site ?? prev.site ?? enrich.site ?? null,
        gas: dive.gas ?? prev.gas ?? enrich.gas ?? null,
        minTempC: dive.minTempC ?? prev.minTempC ?? null,
        maxAscentMMin: dive.maxAscentMMin ?? prev.maxAscentMMin ?? null,
        profile: dive.profile?.length ? dive.profile : prev.profile || [],
      };
      byId.set(dive.id, merged);
      updated++;
    }
  }

  const dives = Array.from(byId.values()).sort((a, b) => b.id.localeCompare(a.id));
  return { dives, added, updated };
}

function buildDataset(dives) {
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
    const cur = monthMap.get(month) || {
      month,
      label,
      scuba: 0,
      snorkeling: 0,
      total: 0,
      maxDepthM: 0,
      minutes: 0,
    };
    if (d.mode === "Scuba") {
      cur.scuba++;
      cur.maxDepthM = Math.max(cur.maxDepthM, d.maxDepthM || 0);
    } else {
      cur.snorkeling++;
    }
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
  if (maxScubaDepthM > 40.99) {
    bucketDefs.push({ key: "40+", label: "40 m+", min: 41, max: 999 });
  }
  const depthBuckets = bucketDefs.map((b) => ({
    key: b.key,
    label: b.label,
    count: scuba.filter((d) => d.maxDepthM >= b.min && d.maxDepthM <= b.max).length,
  }));

  return {
    source: "Oceanic+",
    computer: "Apple Watch",
    defaults: {
      gas: "Air 21%",
      gradientFactors: "70/85",
      units: "Metric (°C)",
    },
    updatedAt: new Date().toISOString(),
    summary: {
      totalSessions: dives.length,
      scubaDives: scuba.length,
      snorkelingSessions: snorkeling.length,
      scubaMinutes: Math.round(scubaSec / 60),
      scubaHoursUnderwater: Math.round(scubaSec / 3600),
      totalMinutes: Math.round(totalSec / 60),
      totalHoursUnderwater: Math.round(scubaSec / 3600),
      maxScubaDepthM: Number(maxScubaDepthM.toFixed(1)),
      longestScubaSec,
      avgScubaMin: scuba.length ? Math.round(scubaSec / scuba.length / 60) : 0,
      minScubaTempC: scubaTemps.length ? Math.min(...scubaTemps) : null,
      maxScubaTempC: scubaTemps.length ? Math.max(...scubaTemps) : null,
      dateRange: {
        first: sortedDates[0] || null,
        last: sortedDates[sortedDates.length - 1] || null,
      },
    },
    monthlyActivity: Array.from(monthMap.values()).sort((a, b) => a.month.localeCompare(b.month)),
    depthBuckets,
    dives,
  };
}

function main() {
  const args = process.argv.slice(2);
  let outputPath = DEFAULT_OUTPUT;
  let replaceMode = false;
  const inputs = [];

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--out" && args[i + 1]) {
      outputPath = path.resolve(args[++i]);
    } else if (args[i] === "--replace") {
      replaceMode = true;
    } else {
      inputs.push(path.resolve(args[i]));
    }
  }

  if (inputs.length === 0) {
    console.error("Usage: node scripts/import-dives.mjs [--out file.json] [--replace] <export.zip|.uddf|.json|.csv ...>");
    process.exit(1);
  }

  let existing = [];
  if (!replaceMode && fs.existsSync(outputPath)) {
    const cur = JSON.parse(fs.readFileSync(outputPath, "utf8"));
    existing = Array.isArray(cur.dives) ? cur.dives : [];
  }

  const incoming = [];
  for (const input of inputs) {
    const buf = fs.readFileSync(input);
    const parsed = parseFileBuffer(input, buf);
    incoming.push(...parsed);
  }

  const { dives, added, updated } = mergeDives(existing, incoming);
  const dataset = buildDataset(dives);

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(dataset, null, 2) + "\n", "utf8");

  console.log(
    JSON.stringify(
      {
        outputPath,
        parsedIncoming: incoming.length,
        added,
        updated,
        summary: dataset.summary,
        months: dataset.monthlyActivity.length,
        depthBuckets: dataset.depthBuckets,
      },
      null,
      2
    )
  );
}

main();
