import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "src", "data");
const OUT_PATH = path.join(DATA_DIR, "site-data.json");

const FOOTPRINT_URL = "https://amrsekilly.com/amrsekilly/data.json";
const YOUTUBE_FEED_URL =
  "https://www.youtube.com/feeds/videos.xml?channel_id=UCInuN4NHVohVFjaj8qMzXKw";
const MAX_VIDEOS = 12;

const MONTHS_SHORT = [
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

function formatMonthYear(dateInput) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  return `${MONTHS_SHORT[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function decodeXmlEntities(str) {
  return String(str)
    .replaceAll("&apos;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replaceAll("&amp;", "&");
}

function extractTag(block, tagName) {
  const re = new RegExp(
    `<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`,
    "i"
  );
  const match = block.match(re);
  if (!match) return "";
  return decodeXmlEntities(
    match[1]
      .trim()
      .replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, "$1")
      .trim()
  );
}

function extractAtomLink(block) {
  const altMatch = block.match(
    /<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*\/?>/i
  );
  if (altMatch) return decodeXmlEntities(altMatch[1]);
  const anyMatch = block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  return anyMatch ? decodeXmlEntities(anyMatch[1]) : "";
}

async function readExisting() {
  try {
    return JSON.parse(await readFile(OUT_PATH, "utf8"));
  } catch {
    return {
      syncedAt: "",
      github: {
        username: "amrsekilly",
        sinceYear: 2013,
        currentYear: 2026,
        updatedAt: "",
        summary: {
          totalContributions: 6977,
          totalStars: 219,
          totalForks: 69,
          followers: 279,
          publicRepos: 229,
          peak: { year: 2019, count: 1240 },
        },
        years: [],
        topRepos: [],
      },
      videos: [],
    };
  }
}

async function fetchGitHubFootprint() {
  const res = await fetch(FOOTPRINT_URL, {
    headers: { "User-Agent": "amrsekilly-com-sync" },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`Footprint HTTP ${res.status}`);
  const data = await res.json();
  return {
    username: data.username || "amrsekilly",
    sinceYear: data.sinceYear || 2013,
    currentYear: data.currentYear || new Date().getUTCFullYear(),
    updatedAt: data.updatedAt || "",
    summary: data.summary,
    years: Array.isArray(data.years) ? data.years : [],
    topRepos: Array.isArray(data.topRepos) ? data.topRepos : [],
  };
}

async function fetchYouTubeVideos() {
  const res = await fetch(YOUTUBE_FEED_URL, {
    headers: { "User-Agent": "amrsekilly-com-sync" },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`YouTube RSS HTTP ${res.status}`);
  const xml = await res.text();
  const blocks = xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
  const videos = [];

  for (const block of blocks) {
    const title = extractTag(block, "title");
    const link = extractAtomLink(block);
    const videoId = extractTag(block, "yt:videoId");
    const dateStr =
      extractTag(block, "published") || extractTag(block, "updated");
    const dateObj = new Date(dateStr);
    if (!title || !link) continue;
    videos.push({
      videoId,
      title,
      link,
      date: Number.isNaN(dateObj.getTime()) ? "" : dateObj.toISOString(),
      dateLabel: formatMonthYear(dateObj),
      thumbnail: videoId
        ? `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`
        : "",
    });
  }

  return videos
    .sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0))
    .slice(0, MAX_VIDEOS);
}

async function main() {
  await mkdir(DATA_DIR, { recursive: true });
  const existing = await readExisting();

  let github = existing.github;
  try {
    github = await fetchGitHubFootprint();
    console.log(
      `Synced GitHub footprint: ${github.summary.totalContributions} contributions, ${github.summary.totalStars} stars, ${github.summary.followers} followers`
    );
  } catch (err) {
    console.warn(`Warning: GitHub footprint fetch failed (${err.message}); keeping fallback.`);
  }

  let videos = existing.videos;
  try {
    const fetchedVideos = await fetchYouTubeVideos();
    if (fetchedVideos.length > 0) {
      videos = fetchedVideos;
      console.log(`Synced YouTube videos: ${videos.length} items`);
    }
  } catch (err) {
    console.warn(`Warning: YouTube feed fetch failed (${err.message}); keeping fallback.`);
  }

  const output = {
    syncedAt: new Date().toISOString(),
    github,
    videos,
  };

  await writeFile(OUT_PATH, JSON.stringify(output, null, 2) + "\n", "utf8");
  console.log(`Wrote ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
