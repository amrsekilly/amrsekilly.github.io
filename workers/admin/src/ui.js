/**
 * Server-rendered Login page + authenticated Dashboard shell (zero innerHTML).
 * Styled to match amrsekilly.com's Procore-aligned dark/light design language.
 */

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

const AE_LOGO_SVG = `<svg class="brand-logo" viewBox="0 0 610 468" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Amr Elsekilly logo"><g transform="translate(0,468) scale(0.1,-0.1)" fill="currentColor" stroke="none"><path d="M1556 4548 c-32 -73 -75 -171 -96 -218 -32 -72 -107 -245 -192 -440 -50 -115 -79 -182 -116 -265 -22 -49 -57 -128 -77 -175 -20 -47 -43 -99 -51 -117 -19 -42 -118 -268 -159 -363 -18 -41 -37 -86 -43 -100 -6 -14 -54 -124 -107 -245 -53 -121 -112 -256 -131 -300 -20 -44 -46 -105 -59 -135 -13 -30 -42 -95 -63 -145 -46 -103 -65 -146 -116 -265 -20 -47 -50 -114 -66 -150 -34 -78 -90 -205 -155 -355 -26 -60 -65 -148 -86 -194 -46 -98 -47 -120 -15 -192 13 -30 56 -130 95 -224 39 -93 82 -195 96 -225 29 -66 76 -175 140 -327 33 -78 53 -113 64 -113 9 0 34 11 56 23 118 68 524 303 550 317 17 10 57 33 90 52 54 32 150 87 237 137 18 10 62 36 98 56 36 21 110 64 165 95 55 31 127 73 160 92 319 185 431 249 557 320 81 46 148 88 148 94 0 5 -11 34 -25 62 -14 29 -25 56 -25 60 0 5 -12 33 -26 63 -15 30 -32 70 -40 89 -7 19 -29 73 -49 120 -20 47 -55 129 -78 183 -22 53 -46 97 -52 97 -6 0 -31 -13 -56 -28 -24 -15 -71 -43 -104 -61 -67 -38 -90 -51 -185 -106 -36 -21 -110 -64 -165 -95 -55 -31 -127 -73 -160 -92 -81 -47 -389 -225 -444 -256 -25 -13 -70 -40 -100 -58 -31 -18 -57 -31 -58 -30 -3 3 34 101 63 164 13 29 24 55 24 58 0 3 9 24 19 47 11 24 40 92 66 152 25 61 57 135 70 165 13 30 44 102 68 160 120 287 193 457 242 570 14 30 44 102 68 160 114 271 181 431 242 570 43 98 91 212 150 353 31 75 60 137 64 137 4 0 19 -30 35 -67 16 -38 43 -102 61 -143 18 -41 63 -147 100 -235 37 -88 78 -184 91 -213 13 -29 24 -55 24 -58 0 -3 9 -24 19 -47 11 -24 40 -92 66 -152 25 -61 57 -135 70 -165 13 -30 44 -102 68 -160 120 -287 193 -457 242 -570 14 -30 44 -102 68 -160 119 -283 190 -452 242 -570 13 -30 58 -136 100 -235 81 -193 95 -226 148 -350 19 -44 53 -125 77 -180 23 -55 51 -119 61 -142 11 -23 19 -44 19 -47 0 -3 13 -34 29 -68 15 -35 31 -73 35 -85 l7 -23 1275 0 1274 0 0 365 0 365 -995 0 c-730 0 -995 3 -995 11 0 6 -15 46 -34 88 -89 200 -199 452 -252 574 -70 163 -83 193 -118 270 -20 43 -36 80 -36 82 0 2 -11 28 -24 57 -13 29 -41 91 -61 138 -20 47 -49 114 -65 150 -50 114 -106 241 -160 365 -28 66 -68 156 -87 200 -78 177 -103 233 -133 305 -18 41 -40 93 -50 115 -20 45 -73 165 -132 300 -21 50 -50 115 -63 145 -13 30 -42 96 -63 145 -35 78 -84 192 -177 405 -13 30 -44 100 -68 155 -24 55 -58 134 -76 175 -18 41 -52 118 -75 170 l-42 95 -390 3 -391 2 -57 -132z"/><path d="M2970 4670 c0 -6 14 -41 31 -78 17 -37 51 -114 76 -172 25 -58 53 -123 63 -145 9 -22 34 -78 54 -125 20 -47 49 -111 63 -142 l27 -58 1408 0 1408 0 0 365 0 365 -1565 0 c-1059 0 -1565 -3 -1565 -10z"/><path d="M3835 2688 c6 -21 37 -92 115 -268 16 -36 46 -103 66 -150 57 -132 60 -140 98 -222 l35 -78 975 0 976 0 0 370 0 370 -1136 0 -1135 0 6 -22z"/></g></svg>`;

const SHARED_CSS = `
:root {
  --bg: #f7f7f8;
  --surface: #ffffff;
  --surface-elevated: #ffffff;
  --surface-subtle: #eff1f4;
  --border: #e1e4e8;
  --border-strong: #c7cdd6;
  --text-primary: #1a1d21;
  --text-secondary: #4d5560;
  --text-muted: #5b6472;
  --brand-orange: #ff5100;
  --accent: #b83900;
  --accent-hover: #9e3100;
  --accent-soft: rgba(255, 81, 0, 0.09);
  --accent-glow: rgba(255, 81, 0, 0.16);
  --ocean: #0060b9;
  --ocean-soft: rgba(0, 96, 185, 0.10);
  --good: #0f766e;
  --good-soft: rgba(15, 118, 110, 0.11);
  --warn: #b45309;
  --warn-soft: rgba(180, 83, 9, 0.11);
  --bad: #b91c1c;
  --bad-soft: rgba(185, 28, 28, 0.11);
  --header-bg: rgba(247, 247, 248, 0.86);
  --dot-color: rgba(26, 29, 33, 0.08);
  --shadow: 0 1px 2px rgba(26, 29, 33, 0.05), 0 10px 28px -14px rgba(26, 29, 33, 0.12);
  color-scheme: light;
}
:root[data-theme="dark"] {
  --bg: #0d0f12;
  --surface: #15181e;
  --surface-elevated: #1b1f27;
  --surface-subtle: #1d2129;
  --border: #2a303b;
  --border-strong: #3b4352;
  --text-primary: #f3f5f7;
  --text-secondary: #aeb7c4;
  --text-muted: #8d97a6;
  --brand-orange: #ff5100;
  --accent: #ff6a26;
  --accent-hover: #ff8247;
  --accent-soft: rgba(255, 81, 0, 0.16);
  --accent-glow: rgba(255, 81, 0, 0.24);
  --ocean: #3b9eff;
  --ocean-soft: rgba(59, 158, 255, 0.14);
  --good: #2dd4bf;
  --good-soft: rgba(45, 212, 191, 0.13);
  --warn: #fbbf24;
  --warn-soft: rgba(251, 191, 36, 0.14);
  --bad: #f87171;
  --bad-soft: rgba(248, 113, 113, 0.15);
  --header-bg: rgba(13, 15, 18, 0.84);
  --dot-color: rgba(243, 245, 247, 0.07);
  --shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 14px 36px -16px rgba(0, 0, 0, 0.72);
  color-scheme: dark;
}
*, *::before, *::after { box-sizing: border-box; }
html, body {
  margin: 0;
  min-height: 100vh;
  background: var(--bg);
  color: var(--text-primary);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
body::before {
  content: "";
  position: fixed;
  top: 0; left: 0; right: 0; height: 420px;
  pointer-events: none;
  z-index: -1;
  background-image:
    radial-gradient(ellipse 65% 55% at 50% -12%, var(--accent-glow), transparent 72%),
    radial-gradient(var(--dot-color) 1px, transparent 1px);
  background-size: 100% 100%, 24px 24px;
  mask-image: linear-gradient(to bottom, rgba(0,0,0,0.9), rgba(0,0,0,0.25) 65%, transparent);
  -webkit-mask-image: linear-gradient(to bottom, rgba(0,0,0,0.9), rgba(0,0,0,0.25) 65%, transparent);
}
a { color: inherit; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.mono {
  font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}
.brand-logo { height: 22px; width: auto; color: var(--accent); display: block; }
.card {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: var(--shadow);
}
.card-accent-bar {
  position: absolute;
  top: 0; left: 0; right: 0; height: 3px;
  border-radius: 14px 14px 0 0;
  background: linear-gradient(90deg, var(--brand-orange), transparent);
}
.eyebrow {
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--accent);
}
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 10px;
  padding: 9px 14px;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-primary);
  cursor: pointer;
  text-decoration: none;
  transition: transform 140ms ease, border-color 140ms ease, background 140ms ease, filter 140ms ease;
}
.btn:hover:not(:disabled) { transform: translateY(-1px); border-color: var(--border-strong); background: var(--surface-elevated); }
.btn:disabled { opacity: 0.55; cursor: not-allowed; }
.btn-primary {
  background: linear-gradient(180deg, #cc3f00, #b03600);
  border-color: rgba(255, 255, 255, 0.14);
  color: #ffffff;
}
.btn-primary:hover:not(:disabled) { filter: brightness(1.08); background: linear-gradient(180deg, #cc3f00, #b03600); border-color: rgba(255, 255, 255, 0.25); }
.btn-danger { color: var(--bad); border-color: color-mix(in srgb, var(--bad) 35%, var(--border)); }
.btn-danger:hover:not(:disabled) { background: var(--bad-soft); border-color: var(--bad); }
.btn-sm { padding: 6px 10px; font-size: 12px; border-radius: 8px; }
.pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border-radius: 999px;
  padding: 2px 9px;
  font-size: 11px;
  font-weight: 600;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--text-secondary);
  white-space: nowrap;
}
.pill-accent { color: var(--accent); background: var(--accent-soft); border-color: color-mix(in srgb, var(--accent) 30%, transparent); }
.pill-ocean { color: var(--ocean); background: var(--ocean-soft); border-color: color-mix(in srgb, var(--ocean) 30%, transparent); }
.pill-good { color: var(--good); background: var(--good-soft); border-color: color-mix(in srgb, var(--good) 30%, transparent); }
.pill-warn { color: var(--warn); background: var(--warn-soft); border-color: color-mix(in srgb, var(--warn) 30%, transparent); }
.pill-bad { color: var(--bad); background: var(--bad-soft); border-color: color-mix(in srgb, var(--bad) 30%, transparent); }
.topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  background: var(--header-bg);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}
.topbar-inner {
  max-width: 1240px;
  margin: 0 auto;
  padding: 12px 20px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.brand-group { display: flex; align-items: center; gap: 10px; text-decoration: none; }
.brand-title { font-size: 14.5px; font-weight: 700; letter-spacing: -0.02em; }
.topbar-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.avatar-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 3px 10px 3px 4px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-size: 12px;
  font-weight: 600;
}
.avatar-pill img { width: 22px; height: 22px; border-radius: 999px; object-fit: cover; }
.shell { max-width: 1240px; margin: 0 auto; padding: 22px 20px 64px; }
.nav-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--surface);
}
.tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: 0;
  background: transparent;
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  padding: 8px 13px;
  border-radius: 9px;
  cursor: pointer;
}
.tab-btn:hover { color: var(--text-primary); background: var(--surface-subtle); }
.tab-btn[aria-selected="true"] { background: #c43d00; color: #ffffff; }
.tab-btn[aria-selected="true"] .tab-badge { background: rgba(255,255,255,0.22); color: #ffffff; border-color: transparent; }
.tab-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
}
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}
.segmented {
  display: inline-flex;
  padding: 3px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface);
  gap: 2px;
}
.seg-btn {
  border: 0;
  background: transparent;
  color: var(--text-secondary);
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 11.5px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 7px;
  cursor: pointer;
}
.seg-btn[aria-pressed="true"] { background: var(--accent-soft); color: var(--accent); }
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}
.kpi-card { padding: 18px 18px 16px; }
.kpi-label { font-size: 11.5px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; }
.kpi-value { margin-top: 6px; font-size: 26px; font-weight: 700; letter-spacing: -0.03em; font-family: "JetBrains Mono", ui-monospace, monospace; }
.kpi-sub { margin-top: 3px; font-size: 12px; color: var(--text-secondary); }
.grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.grid-ama { display: grid; grid-template-columns: minmax(300px, 0.9fr) minmax(0, 1.3fr); gap: 16px; align-items: start; }
@media (max-width: 900px) {
  .grid-2, .grid-ama { grid-template-columns: 1fr; }
}
.panel { padding: 20px; }
.panel-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
.panel-title { margin: 0; font-size: 15.5px; font-weight: 700; letter-spacing: -0.015em; }
.list-stack { display: flex; flex-direction: column; gap: 10px; }
.row-card {
  padding: 13px 14px;
  border-radius: 11px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.row-card-interactive { cursor: pointer; text-align: left; width: 100%; font-family: inherit; color: inherit; }
.row-card-interactive:hover { border-color: color-mix(in srgb, var(--accent) 45%, var(--border)); }
.row-card-active { border-color: var(--accent); background: var(--accent-soft); }
.input, .textarea, .select {
  width: 100%;
  border-radius: 9px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-primary);
  padding: 8px 11px;
  font-family: inherit;
  font-size: 13px;
}
.textarea { min-height: 78px; resize: vertical; line-height: 1.5; }
.filter-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 16px; }
.filter-pill {
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-secondary);
  padding: 5px 12px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.filter-pill[aria-pressed="true"] { background: #c43d00; border-color: #c43d00; color: #ffffff; }
.chart-wrap { width: 100%; overflow: hidden; }
.chart-readout { font-size: 12px; color: var(--text-secondary); min-height: 18px; }
.bar-row { display: grid; grid-template-columns: minmax(0, 1.4fr) 1fr auto; gap: 10px; align-items: center; font-size: 12.5px; }
.bar-row-btn {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) 1fr auto;
  gap: 10px;
  align-items: center;
  font-size: 12.5px;
  width: calc(100% + 16px);
  margin: 0 -8px;
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: inherit;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 120ms ease, border-color 120ms ease;
}
.bar-row-btn:hover { background: var(--surface-subtle); border-color: var(--border); }
.bar-row-btn[aria-pressed="true"] { background: var(--accent-soft); border-color: color-mix(in srgb, var(--accent) 45%, transparent); }
.bar-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bar-country-label { display: inline-flex; align-items: center; gap: 7px; min-width: 0; overflow: hidden; }
.bar-country-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.country-flag { font-size: 16px; line-height: 1; flex-shrink: 0; }
.country-code { font-size: 11px; color: var(--text-muted); flex-shrink: 0; }
.country-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px;
  border-color: color-mix(in srgb, var(--accent) 45%, var(--border));
  background: linear-gradient(90deg, var(--accent-soft), var(--surface) 60%);
}
.kpi-link-btn {
  color: var(--accent);
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  border: 0;
  background: transparent;
  font-family: inherit;
  font-size: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
}
.kpi-link-btn:hover { color: var(--accent-hover); }
.analytics-loading { opacity: 0.55; transition: opacity 140ms ease; }
.bar-track { height: 7px; border-radius: 999px; background: var(--surface-subtle); overflow: hidden; }
.bar-fill { height: 100%; border-radius: 999px; background: var(--brand-orange); }
.bar-fill-ocean { background: var(--ocean); }
.table-wrap { overflow-x: auto; }
table.data-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
table.data-table th, table.data-table td {
  text-align: left;
  padding: 10px 10px;
  border-bottom: 1px solid var(--border);
}
table.data-table th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); font-weight: 600; }
.toast {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 90;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid var(--border-strong);
  background: var(--surface-elevated);
  box-shadow: var(--shadow);
  font-size: 13px;
  font-weight: 600;
}
.toast-ok { border-color: color-mix(in srgb, var(--good) 50%, var(--border)); color: var(--good); }
.toast-err { border-color: color-mix(in srgb, var(--bad) 50%, var(--border)); color: var(--bad); }
.empty-box {
  padding: 28px 20px;
  border-radius: 12px;
  border: 1px dashed var(--border-strong);
  text-align: center;
  color: var(--text-secondary);
  font-size: 13.5px;
}
.login-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
}
.login-card { width: 100%; max-width: 480px; padding: 32px 28px; }
.setup-box {
  margin-top: 20px;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  font-size: 13px;
}
.setup-box ol { margin: 10px 0 0; padding-left: 18px; display: flex; flex-direction: column; gap: 8px; }
.setup-box code {
  font-family: "JetBrains Mono", ui-monospace, monospace;
  font-size: 11.5px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 5px;
  padding: 1px 5px;
  word-break: break-all;
}
.alert-err {
  margin-top: 14px;
  padding: 11px 13px;
  border-radius: 10px;
  background: var(--bad-soft);
  border: 1px solid color-mix(in srgb, var(--bad) 35%, transparent);
  color: var(--bad);
  font-size: 13px;
}
.issue-body {
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--text-primary);
  background: var(--surface-subtle);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 12px 14px;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0,0,0,0);
  white-space: nowrap;
  border: 0;
}
audio.memo-audio { width: 100%; height: 38px; margin: 6px 0; }
`;

const THEME_INIT_SCRIPT = `(function(){
  try {
    var saved = localStorage.getItem("amr-admin-theme");
    var theme = (saved === "light" || saved === "dark")
      ? saved
      : (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "dark");
  }
})();`;

const LOGIN_ERROR_MESSAGES = new Map([
  ["state", "OAuth state verification failed or expired. Please try signing in again."],
  ["oauth", "GitHub sign-in could not be completed. Verify your OAuth App credentials and callback URL."],
  ["denied", "Access denied. This console is strictly restricted to @amrsekilly."],
  ["unconfigured", "GitHub OAuth credentials (GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET) are not configured yet."],
]);

export function renderLoginPage({ nonce, oauthConfigured, error, origin }) {
  const errMessage = error ? LOGIN_ERROR_MESSAGES.get(error) || "Authentication error." : "";
  const callbackUrl = `${origin}/auth/github/callback`;

  return `<!doctype html>
<html lang="en" data-theme="dark">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Admin Console — amrsekilly.com</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet" />
    <style>${SHARED_CSS}</style>
    <script nonce="${escapeHtml(nonce)}">${THEME_INIT_SCRIPT}</script>
  </head>
  <body>
    <main class="login-shell">
      <div class="card login-card">
        <div class="card-accent-bar" aria-hidden="true"></div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:22px;">
          <div style="display:flex;align-items:center;gap:10px;">
            ${AE_LOGO_SVG}
            <span class="pill pill-accent mono">Admin Console</span>
          </div>
          <button type="button" class="btn btn-sm" id="login-theme-toggle" aria-label="Toggle color theme">Theme</button>
        </div>

        <span class="eyebrow">Private Owner Access</span>
        <h1 style="margin:6px 0 8px;font-size:1.65rem;font-weight:700;letter-spacing:-0.03em;">amrsekilly.com</h1>
        <p style="margin:0;font-size:14px;color:var(--text-secondary);">
          Monitor incoming Voice Memos, triage GitHub AMA issues, and inspect live Cloudflare Web Analytics &amp; Core Web Vitals.
        </p>

        ${errMessage ? `<div class="alert-err" role="alert">${escapeHtml(errMessage)}</div>` : ""}

        <div style="margin-top:22px;">
          ${oauthConfigured
            ? `<a href="/auth/github" class="btn btn-primary" style="width:100%;padding:12px 16px;font-size:14px;">Sign in with GitHub (@amrsekilly)</a>`
            : `<span class="btn btn-primary" aria-disabled="true" style="width:100%;padding:12px 16px;font-size:14px;opacity:0.55;cursor:not-allowed;">GitHub OAuth Setup Required</span>`
          }
        </div>

        ${!oauthConfigured ? `
          <section class="setup-box" aria-label="One-time GitHub OAuth setup">
            <strong style="display:block;font-size:13px;">30-second GitHub OAuth setup</strong>
            <ol>
              <li>
                Open <a href="https://github.com/settings/applications/new" target="_blank" rel="noopener noreferrer" style="color:var(--accent);font-weight:600;">github.com/settings/applications/new</a>
              </li>
              <li>Application name: <code>amrsekilly.com Admin</code></li>
              <li>Homepage URL: <code>${escapeHtml(origin)}</code></li>
              <li>Authorization callback URL: <code>${escapeHtml(callbackUrl)}</code></li>
              <li>Generate a client secret, then add <code>GITHUB_CLIENT_ID</code> and <code>GITHUB_CLIENT_SECRET</code> in Cloudflare Dashboard → <strong>Workers &amp; Pages → amr-admin → Settings → Variables and Secrets</strong>.</li>
            </ol>
          </section>
        ` : ""}

        <p style="margin:20px 0 0;font-size:12px;color:var(--text-muted);text-align:center;">
          Locked to GitHub ID <span class="mono">4142276</span> · Encrypted AES-256-GCM session · <span class="mono">noindex</span>
        </p>
      </div>
    </main>
    <script nonce="${escapeHtml(nonce)}">
      document.getElementById("login-theme-toggle")?.addEventListener("click", function () {
        var cur = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
        var next = cur === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        try { localStorage.setItem("amr-admin-theme", next); } catch (e) {}
      });
    </script>
  </body>
</html>`;
}

export function renderDeniedPage({ nonce, login }) {
  return `<!doctype html>
<html lang="en" data-theme="dark">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Access Denied — amrsekilly.com Admin</title>
    <style>${SHARED_CSS}</style>
    <script nonce="${escapeHtml(nonce)}">${THEME_INIT_SCRIPT}</script>
  </head>
  <body>
    <main class="login-shell">
      <div class="card login-card" style="text-align:center;">
        <div class="card-accent-bar" aria-hidden="true"></div>
        <span class="eyebrow">HTTP 403</span>
        <h1 style="margin:8px 0 10px;font-size:1.5rem;">Access Denied</h1>
        <p style="margin:0 0 20px;font-size:14px;color:var(--text-secondary);">
          GitHub account <strong>@${escapeHtml(login || "unknown")}</strong> is not authorized to access this dashboard.
        </p>
        <a href="/" class="btn btn-primary">Back to Sign In</a>
      </div>
    </main>
  </body>
</html>`;
}

export function renderDashboardPage({ nonce, user, csrfToken, config }) {
  const bootstrap = escapeJsonForScript({ user, csrfToken, config });

  return `<!doctype html>
<html lang="en" data-theme="dark">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Admin Console — amrsekilly.com</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet" />
    <style>${SHARED_CSS}</style>
    <script nonce="${escapeHtml(nonce)}">${THEME_INIT_SCRIPT}</script>
  </head>
  <body>
    <header class="topbar">
      <div class="topbar-inner">
        <a href="/" class="brand-group">
          ${AE_LOGO_SVG}
          <span class="brand-title">amrsekilly.com</span>
          <span class="pill pill-accent mono">Admin</span>
        </a>
        <div class="topbar-actions" id="topbar-actions"></div>
      </div>
    </header>
    <main class="shell" id="app" aria-live="polite">
      <div class="card panel">Loading dashboard...</div>
    </main>
    <div id="toast-root" aria-live="polite"></div>

    <script type="application/json" id="admin-bootstrap">${bootstrap}</script>
    <script nonce="${escapeHtml(nonce)}">
      (function () {
        var bootEl = document.getElementById("admin-bootstrap");
        var BOOT = JSON.parse(bootEl ? bootEl.textContent || "{}" : "{}");
        var CSRF = BOOT.csrfToken || "";
        var USER = BOOT.user || {};
        var CFG = BOOT.config || {};

        var VALID_TABS = { overview: true, memos: true, ama: true, analytics: true, divelog: true };
        var COUNTRY_RE = /^(?:[A-Z]{2}|T1)$/;
        var rawHash = (window.location.hash || "").replace(/^#/, "");
        var hashParts = rawHash.split("?");
        var initialHashTab = (hashParts[0] || "").toLowerCase();
        var initialCountry = null;
        if (hashParts[1]) {
          try {
            var hParams = new URLSearchParams(hashParts[1]);
            var hCountry = (hParams.get("country") || "").trim().toUpperCase();
            if (COUNTRY_RE.test(hCountry) && hCountry !== "XX") initialCountry = hCountry;
          } catch (e) {}
        }
        var state = {
          tab: VALID_TABS[initialHashTab] ? initialHashTab : "overview",
          range: "7d",
          loading: false,
          error: "",
          overview: null,
          memoFilter: "all",
          memoTopic: "all",
          memoSearch: "",
          amaFilter: "all",
          selectedIssueNumber: null,
          issueDetail: null,
          issueDetailLoading: false,
          replyDraft: "",
          replyBusy: false,
          diveUploading: false,
          diveStatus: null,
          lastRefreshed: null,
          selectedCountry: initialCountry,
          countryAnalytics: null,
          countryLoading: false,
          countryError: "",
          countryCache: {},
          countryReqSeq: 0,
          showAllCountries: false,
        };

        var regionDisplayNames = null;
        function getRegionDisplayNames() {
          if (regionDisplayNames === null) {
            try {
              regionDisplayNames = new Intl.DisplayNames(["en"], { type: "region" });
            } catch (e) {
              regionDisplayNames = false;
            }
          }
          return regionDisplayNames || null;
        }

        function formatCountry(rawCode) {
          if (typeof rawCode !== "string") {
            return { code: "XX", name: "Unknown", flag: "🌐", drillable: false };
          }
          var trimmed = rawCode.trim();
          var upper = trimmed.toUpperCase();
          if (!trimmed || upper === "UNKNOWN" || upper === "XX") {
            return { code: "XX", name: "Unknown", flag: "🌐", drillable: false };
          }
          if (upper === "T1") {
            return { code: "T1", name: "Tor Network", flag: "🌐", drillable: true };
          }
          if (/^[A-Z]{2}$/.test(upper)) {
            var flag = String.fromCodePoint(
              0x1f1e6 + (upper.charCodeAt(0) - 65),
              0x1f1e6 + (upper.charCodeAt(1) - 65)
            );
            var dn = getRegionDisplayNames();
            var name = upper;
            var resolved = false;
            if (dn) {
              try {
                var candidate = dn.of(upper);
                if (candidate && candidate.toUpperCase() !== upper) {
                  name = candidate;
                  resolved = true;
                }
              } catch (e) {
                resolved = false;
              }
            }
            return { code: upper, name: name, flag: resolved ? flag : "🌐", drillable: true };
          }
          return { code: "XX", name: trimmed, flag: "🌐", drillable: false };
        }

        function fmtSharePct(pct) {
          if (!pct || pct <= 0) return "0%";
          if (pct < 1) return "<1%";
          return Math.round(pct) + "%";
        }

        function syncHash() {
          var next = "";
          if (state.tab === "analytics" && state.selectedCountry) {
            next = "#analytics?country=" + encodeURIComponent(state.selectedCountry);
          } else if (state.tab !== "overview") {
            next = "#" + state.tab;
          }
          if (window.location.hash !== next) {
            if (window.history && window.history.replaceState) {
              window.history.replaceState(null, "", next || window.location.pathname + window.location.search);
            } else {
              window.location.hash = next;
            }
          }
        }

        async function selectCountry(code, opts) {
          var options = opts || {};
          var normalized = typeof code === "string" ? code.trim().toUpperCase() : "";
          if (!normalized || !COUNTRY_RE.test(normalized) || normalized === "XX" || (normalized === state.selectedCountry && !options.force)) {
            state.countryReqSeq++;
            state.selectedCountry = null;
            state.countryAnalytics = null;
            state.countryError = "";
            state.countryLoading = false;
            syncHash();
            render();
            return;
          }

          state.selectedCountry = normalized;
          state.tab = "analytics";
          syncHash();

          var cacheKey = state.range + ":" + normalized;
          if (!options.force && state.countryCache[cacheKey]) {
            state.countryAnalytics = state.countryCache[cacheKey];
            state.countryError = "";
            state.countryLoading = false;
            render();
            return;
          }

          var seq = ++state.countryReqSeq;
          state.countryLoading = true;
          state.countryError = "";
          if (!state.countryCache[cacheKey]) {
            state.countryAnalytics = null;
          }
          render();

          try {
            var data = await api(
              "/api/analytics?range=" + encodeURIComponent(state.range) +
              "&country=" + encodeURIComponent(normalized)
            );
            if (seq !== state.countryReqSeq) return;
            state.countryCache[cacheKey] = data;
            state.countryAnalytics = data;
            state.countryError = data.error || "";
          } catch (err) {
            if (seq !== state.countryReqSeq) return;
            state.countryError = err.message || "Failed to load country analytics.";
          } finally {
            if (seq !== state.countryReqSeq) return;
            state.countryLoading = false;
            render();
          }
        }

        document.addEventListener("keydown", function (e) {
          if (e.key !== "Escape") return;
          if (state.tab !== "analytics" || !state.selectedCountry) return;
          var active = document.activeElement;
          var tag = active && active.tagName ? active.tagName.toUpperCase() : "";
          if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
          selectCountry(null);
        });

        function clear(el) {
          while (el && el.firstChild) el.removeChild(el.firstChild);
        }

        function appendChildren(parent, node) {
          if (node === null || node === undefined || node === false) return;
          if (Array.isArray(node)) {
            node.forEach(function (item) { appendChildren(parent, item); });
          } else if (node instanceof Node) {
            parent.appendChild(node);
          } else {
            parent.appendChild(document.createTextNode(String(node)));
          }
        }

        function h(tag, attrs, children) {
          var el = document.createElement(tag);
          if (attrs) {
            Object.keys(attrs).forEach(function (k) {
              var v = attrs[k];
              if (v === null || v === undefined || v === false) return;
              if (k === "class") el.className = v;
              else if (k === "style") el.setAttribute("style", v);
              else if (k.indexOf("on") === 0 && typeof v === "function") {
                el.addEventListener(k.slice(2).toLowerCase(), v);
              } else if (v === true) {
                el.setAttribute(k, "");
              } else {
                el.setAttribute(k, String(v));
              }
            });
          }
          appendChildren(el, children);
          return el;
        }

        function svgEl(tag, attrs, children) {
          var el = document.createElementNS("http://www.w3.org/2000/svg", tag);
          if (attrs) {
            Object.keys(attrs).forEach(function (k) {
              if (attrs[k] !== null && attrs[k] !== undefined) {
                el.setAttribute(k, String(attrs[k]));
              }
            });
          }
          if (children) {
            children.forEach(function (c) {
              if (c) el.appendChild(c);
            });
          }
          return el;
        }

        var toastTimer = null;
        function showToast(msg, kind) {
          var root = document.getElementById("toast-root");
          if (!root) return;
          clear(root);
          root.appendChild(
            h("div", { class: "toast " + (kind === "err" ? "toast-err" : "toast-ok"), role: "status" }, msg)
          );
          if (toastTimer) clearTimeout(toastTimer);
          toastTimer = setTimeout(function () { clear(root); }, 3400);
        }

        async function api(path, opts) {
          var options = opts || {};
          var headers = Object.assign({}, options.headers || {});
          var method = (options.method || "GET").toUpperCase();
          if (method !== "GET" && method !== "HEAD") {
            headers["X-CSRF-Token"] = CSRF;
          }
          if (options.body && typeof options.body === "object" && !(options.body instanceof FormData)) {
            headers["Content-Type"] = "application/json";
            options.body = JSON.stringify(options.body);
          }
          var res = await fetch(path, Object.assign({}, options, { headers: headers, credentials: "same-origin" }));
          if (res.status === 401) {
            window.location.href = "/";
            throw new Error("Session expired.");
          }
          var data = await res.json().catch(function () { return {}; });
          if (!res.ok || data.ok === false) {
            throw new Error(data.error || ("Request failed (HTTP " + res.status + ")"));
          }
          return data;
        }

        function fmtDuration(sec) {
          if (!sec || sec <= 0) return "0:00";
          var m = Math.floor(sec / 60);
          var s = Math.round(sec % 60);
          return m + ":" + String(s).padStart(2, "0");
        }

        function fmtBytes(bytes) {
          if (!bytes) return "0 KB";
          if (bytes < 1024) return bytes + " B";
          if (bytes < 1048576) return Math.round(bytes / 1024) + " KB";
          return (bytes / 1048576).toFixed(2) + " MB";
        }

        function fmtRel(iso) {
          if (!iso) return "—";
          var d = new Date(iso);
          if (isNaN(d.getTime())) return "—";
          var diff = Math.round((Date.now() - d.getTime()) / 1000);
          if (diff < 60) return "just now";
          if (diff < 3600) return Math.floor(diff / 60) + "m ago";
          if (diff < 86400) return Math.floor(diff / 3600) + "h ago";
          if (diff < 2592000) return Math.floor(diff / 86400) + "d ago";
          return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
        }

        function fmtBucket(bucket) {
          if (!bucket) return "";
          if (bucket.indexOf("T") !== -1) {
            var d = new Date(bucket);
            return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit" });
          }
          return bucket.slice(5);
        }

        function safeMailto(raw) {
          if (!raw || typeof raw !== "string") return null;
          var trimmed = raw.trim();
          if (trimmed.indexOf("@") === -1 || /\s/.test(trimmed)) return null;
          return "mailto:" + encodeURIComponent(trimmed);
        }

        function vitalPill(metric, value) {
          if (value === null || value === undefined) return h("span", { class: "pill" }, "—");
          var status = "good";
          var label = metric === "cls" ? String(value) : value + " ms";
          if (metric === "lcp") status = value <= 2500 ? "good" : value <= 4000 ? "warn" : "bad";
          else if (metric === "fcp") status = value <= 1800 ? "good" : value <= 3000 ? "warn" : "bad";
          else if (metric === "inp") status = value <= 200 ? "good" : value <= 500 ? "warn" : "bad";
          else if (metric === "cls") status = value <= 0.1 ? "good" : value <= 0.25 ? "warn" : "bad";
          return h("span", { class: "pill mono pill-" + status }, label);
        }

        function statusPill(status) {
          var map = { new: "pill-accent", listened: "pill-ocean", replied: "pill-good", archived: "" };
          return h("span", { class: "pill " + (map[status] || "") }, status);
        }

        function renderTopbar() {
          var wrap = document.getElementById("topbar-actions");
          if (!wrap) return;
          clear(wrap);
          wrap.appendChild(
            h("a", {
              class: "btn btn-sm",
              href: CFG.siteUrl || "https://amrsekilly.com",
              target: "_blank",
              rel: "noopener noreferrer",
            }, "View Site ↗")
          );
          wrap.appendChild(
            h("button", {
              type: "button",
              class: "btn btn-sm",
              onclick: function () { loadOverview(true); },
              disabled: state.loading,
            }, state.loading ? "Refreshing..." : "Refresh")
          );
          wrap.appendChild(
            h("button", {
              type: "button",
              class: "btn btn-sm",
              onclick: function () {
                var cur = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
                var next = cur === "dark" ? "light" : "dark";
                document.documentElement.setAttribute("data-theme", next);
                try { localStorage.setItem("amr-admin-theme", next); } catch (e) {}
              },
            }, "Theme")
          );
          var avatarChildren = [];
          if (USER.avatarUrl) {
            avatarChildren.push(h("img", { src: USER.avatarUrl, alt: "@" + (USER.login || "amrsekilly") }));
          }
          avatarChildren.push(h("span", {}, "@" + (USER.login || "amrsekilly")));
          wrap.appendChild(h("span", { class: "avatar-pill" }, avatarChildren));
          wrap.appendChild(
            h("button", {
              type: "button",
              class: "btn btn-sm",
              onclick: async function () {
                try {
                  await api("/auth/logout", { method: "POST" });
                } finally {
                  window.location.href = "/";
                }
              },
            }, "Sign out")
          );
        }

        function buildTrafficChart(timeseries) {
          if (!timeseries || timeseries.length === 0) {
            return h("div", { class: "empty-box" }, "No pageview buckets recorded for this range yet.");
          }
          var W = 720, H = 220, PL = 42, PR = 16, PT = 16, PB = 30;
          var iw = W - PL - PR, ih = H - PT - PB;
          var maxVal = Math.max(1, Math.max.apply(null, timeseries.map(function (d) { return Math.max(d.pageviews, d.visits); })));
          var xAt = function (i) {
            return timeseries.length === 1 ? PL + iw / 2 : PL + (i / (timeseries.length - 1)) * iw;
          };
          var yAt = function (v) { return PT + ih - (v / maxVal) * ih; };

          var pvPts = timeseries.map(function (d, i) { return xAt(i).toFixed(1) + "," + yAt(d.pageviews).toFixed(1); });
          var visPts = timeseries.map(function (d, i) { return xAt(i).toFixed(1) + "," + yAt(d.visits).toFixed(1); });
          var pvArea = "M " + xAt(0).toFixed(1) + "," + (PT + ih) + " L " + pvPts.join(" L ") + " L " + xAt(timeseries.length - 1).toFixed(1) + "," + (PT + ih) + " Z";

          var readout = h("div", { class: "chart-readout mono" }, "Hover any point for exact pageviews & visits.");
          var svgChildren = [];

          [0, 0.5, 1].forEach(function (frac) {
            var y = PT + ih - frac * ih;
            svgChildren.push(svgEl("line", { x1: PL, y1: y, x2: W - PR, y2: y, stroke: "var(--border)", "stroke-dasharray": frac === 0 ? "none" : "3 3" }));
            var txt = svgEl("text", { x: PL - 6, y: y + 4, "text-anchor": "end", fill: "var(--text-muted)", "font-size": 10 });
            txt.textContent = String(Math.round(maxVal * frac));
            svgChildren.push(txt);
          });

          svgChildren.push(svgEl("path", { d: pvArea, fill: "rgba(255, 81, 0, 0.14)" }));
          svgChildren.push(svgEl("polyline", { fill: "none", stroke: "#ff5100", "stroke-width": 2.4, "stroke-linejoin": "round", points: pvPts.join(" ") }));
          svgChildren.push(svgEl("polyline", { fill: "none", stroke: "var(--ocean)", "stroke-width": 2, "stroke-dasharray": "4 3", points: visPts.join(" ") }));

          var step = Math.max(1, Math.ceil(timeseries.length / 6));
          timeseries.forEach(function (d, i) {
            var cx = xAt(i);
            var cy = yAt(d.pageviews);
            var dot = svgEl("circle", { cx: cx, cy: cy, r: 4, fill: "#ff5100", stroke: "var(--surface)", "stroke-width": 1.5, style: "cursor:pointer;" });
            dot.addEventListener("mouseenter", function () {
              readout.textContent = fmtBucket(d.bucket) + " · " + d.pageviews + " pageviews · " + d.visits + " visits";
            });
            svgChildren.push(dot);
            if (i % step === 0 || i === timeseries.length - 1) {
              var lbl = svgEl("text", { x: cx, y: H - 8, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": 10 });
              lbl.textContent = fmtBucket(d.bucket);
              svgChildren.push(lbl);
            }
          });

          var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, style: "width:100%;height:auto;display:block;", role: "img", "aria-label": "Traffic trend chart showing pageviews and visits" }, svgChildren);

          return h("div", { class: "chart-wrap" }, [
            h("div", { style: "display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;" }, [
              h("div", { style: "display:flex;gap:12px;font-size:12px;" }, [
                h("span", { style: "display:inline-flex;align-items:center;gap:5px;" }, [h("span", { style: "width:10px;height:3px;background:#ff5100;display:inline-block;border-radius:2px;" }), "Pageviews"]),
                h("span", { style: "display:inline-flex;align-items:center;gap:5px;" }, [h("span", { style: "width:10px;height:3px;background:var(--ocean);display:inline-block;border-radius:2px;" }), "Visits"]),
              ]),
              readout,
            ]),
            svg,
          ]);
        }

        function buildBreakdownCard(title, rows, ocean) {
          var max = Math.max(1, Math.max.apply(null, (rows || []).map(function (r) { return r.pageviews; }).concat([1])));
          return h("section", { class: "card panel" }, [
            h("h3", { class: "panel-title", style: "margin-bottom:12px;" }, title),
            !rows || rows.length === 0
              ? h("div", { class: "empty-box", style: "padding:16px;" }, "No data yet.")
              : h("div", { class: "list-stack" }, rows.map(function (r) {
                  var pct = Math.max(4, Math.round((r.pageviews / max) * 100));
                  return h("div", { class: "bar-row" }, [
                    h("span", { class: "bar-label mono", title: r.label }, r.label),
                    h("div", { class: "bar-track" }, [
                      h("div", { class: "bar-fill" + (ocean ? " bar-fill-ocean" : ""), style: "width:" + pct + "%;" }),
                    ]),
                    h("span", { class: "mono", style: "color:var(--text-secondary);" }, String(r.pageviews)),
                  ]);
                })),
          ]);
        }

        function buildCountriesCard(rows, totalPageviews) {
          var list = Array.isArray(rows) ? rows : [];
          var max = Math.max(1, Math.max.apply(null, list.map(function (r) { return r.pageviews; }).concat([1])));
          var total = totalPageviews || list.reduce(function (acc, r) { return acc + (r.pageviews || 0); }, 0);
          var visible = state.showAllCountries ? list : list.slice(0, 10);

          return h("section", { class: "card panel" }, [
            h("div", { class: "panel-head", style: "margin-bottom:12px;" }, [
              h("h3", { class: "panel-title" }, "Top Countries"),
              list.length > 0 ? h("span", { style: "font-size:11.5px;color:var(--text-muted);" }, "Click to drill down") : null,
            ]),
            list.length === 0
              ? h("div", { class: "empty-box", style: "padding:16px;" }, "No data yet.")
              : h("div", { class: "list-stack", style: "gap:6px;" }, visible.map(function (r) {
                  var info = (r.code && r.name && r.flag) ? { code: r.code, name: r.name, flag: r.flag, drillable: r.drillable !== false && r.code !== "XX" } : formatCountry(r.code || r.label);
                  var pct = Math.max(4, Math.round((r.pageviews / max) * 100));
                  var share = typeof r.sharePct === "number" ? r.sharePct : (total > 0 ? (r.pageviews / total) * 100 : 0);
                  var shareText = fmtSharePct(share);
                  var isSelected = info.drillable && state.selectedCountry === info.code;
                  var tooltip = info.name + (info.code !== "XX" ? " (" + info.code + ")" : "") +
                    " — " + r.pageviews + " views · " + (r.visits || 0) + " visits (" + share.toFixed(1) + "%)";

                  var inner = [
                    h("span", { class: "bar-country-label", title: tooltip }, [
                      h("span", { class: "country-flag", "aria-hidden": "true" }, info.flag),
                      h("span", { class: "bar-country-name" }, info.name),
                      info.code !== "XX" ? h("span", { class: "country-code mono" }, info.code) : null,
                    ]),
                    h("div", { class: "bar-track" }, [
                      h("div", { class: "bar-fill bar-fill-ocean", style: "width:" + pct + "%;" }),
                    ]),
                    h("span", { class: "mono", style: "color:var(--text-secondary);white-space:nowrap;text-align:right;font-size:12px;" }, [
                      String(r.pageviews),
                      h("span", { style: "color:var(--text-muted);" }, " · " + shareText),
                    ]),
                  ];

                  if (info.drillable) {
                    return h("button", {
                      type: "button",
                      class: "bar-row-btn",
                      "aria-pressed": isSelected ? "true" : "false",
                      title: tooltip,
                      onclick: function () { selectCountry(info.code); },
                    }, inner);
                  }
                  return h("div", { class: "bar-row", title: tooltip }, inner);
                })),
            list.length > 10
              ? h("div", { style: "margin-top:12px;display:flex;justify-content:center;" }, [
                  h("button", {
                    type: "button",
                    class: "btn btn-sm",
                    onclick: function () { state.showAllCountries = !state.showAllCountries; render(); },
                  }, state.showAllCountries ? "Show top 10" : "Show all " + list.length + " countries"),
                ])
              : null,
          ]);
        }

        function renderOverview() {
          var ov = state.overview;
          var analytics = ov.analytics || {};
          var memos = ov.memos || { summary: {}, memos: [] };
          var ama = ov.ama || { summary: {}, issues: [] };
          var health = ov.health || { services: [], onlineCount: 0, totalCount: 0 };

          var topCountrySub = analytics.totals
            ? (analytics.totals.topCountry
              ? (function () {
                  var tc = formatCountry(analytics.totals.topCountry);
                  var label = tc.flag + " " + tc.name + (tc.code !== "XX" ? " (" + tc.code + ")" : "");
                  return tc.drillable
                    ? [
                        "Top country: ",
                        h("button", {
                          type: "button",
                          class: "kpi-link-btn",
                          onclick: function () { selectCountry(tc.code); },
                        }, label + " →"),
                      ]
                    : "Top country: " + label;
                })()
              : "Cloudflare RUM")
            : (analytics.error || "Not configured");

          var kpis = [
            { label: "Pageviews (" + state.range + ")", val: analytics.totals ? analytics.totals.pageviews : "—", sub: topCountrySub },
            { label: "Visits (" + state.range + ")", val: analytics.totals ? analytics.totals.visits : "—", sub: "Privacy-first · no cookies" },
            { label: "Unread Memos", val: memos.summary.newCount || 0, sub: (memos.summary.total || 0) + " total stored in R2" },
            { label: "Open AMA", val: ama.summary.open || 0, sub: (ama.summary.needsReply || 0) + " need a reply" },
            { label: "Median P75 LCP", val: analytics.totals && analytics.totals.medianLcpMs !== null ? analytics.totals.medianLcpMs + " ms" : "—", sub: analytics.totals && analytics.totals.medianFcpMs !== null ? "FCP " + analytics.totals.medianFcpMs + " ms" : "Real-user Web Vitals" },
            { label: "Services Online", val: health.onlineCount + "/" + health.totalCount, sub: health.divelogSummary ? health.divelogSummary.scubaDives + " scuba dives synced" : "Health probes" },
          ];

          var recentUnread = (memos.memos || []).filter(function (m) { return m.status === "new"; }).slice(0, 4);
          var openAma = (ama.issues || []).filter(function (i) { return i.state === "open"; }).slice(0, 5);

          return h("div", { class: "list-stack", style: "gap:18px;" }, [
            h("div", { class: "kpi-grid" }, kpis.map(function (k) {
              return h("div", { class: "card kpi-card" }, [
                h("div", { class: "kpi-label" }, k.label),
                h("div", { class: "kpi-value" }, String(k.val)),
                h("div", { class: "kpi-sub" }, k.sub),
              ]);
            })),

            h("section", { class: "card panel" }, [
              h("div", { class: "panel-head" }, [
                h("div", {}, [
                  h("span", { class: "eyebrow" }, "Cloudflare Web Analytics"),
                  h("h2", { class: "panel-title" }, "Traffic Trend (" + state.range + ")"),
                ]),
                h("button", { type: "button", class: "btn btn-sm", onclick: function () { state.tab = "analytics"; render(); } }, "Full Analytics →"),
              ]),
              analytics.error
                ? h("div", { class: "alert-err" }, analytics.error)
                : buildTrafficChart(analytics.timeseries),
            ]),

            h("div", { class: "grid-2" }, [
              h("section", { class: "card panel" }, [
                h("div", { class: "panel-head" }, [
                  h("h2", { class: "panel-title" }, "Latest Unread Voice Memos"),
                  h("button", { type: "button", class: "btn btn-sm", onclick: function () { state.tab = "memos"; render(); } }, "Open Inbox →"),
                ]),
                recentUnread.length === 0
                  ? h("div", { class: "empty-box" }, [
                      "Inbox zero! No unread voice memos right now. ",
                      h("a", { href: (CFG.siteUrl || "https://amrsekilly.com") + "/ama/", target: "_blank", rel: "noopener noreferrer", style: "color:var(--accent);font-weight:600;" }, "Record a test memo →"),
                    ])
                  : h("div", { class: "list-stack" }, recentUnread.map(function (m) {
                      return h("button", {
                        type: "button",
                        class: "row-card row-card-interactive",
                        onclick: function () { state.tab = "memos"; state.memoFilter = "new"; render(); },
                      }, [
                        h("div", { style: "display:flex;justify-content:space-between;gap:8px;width:100%;" }, [
                          h("span", { class: "pill pill-accent" }, m.topic),
                          h("span", { class: "mono", style: "font-size:11.5px;color:var(--text-muted);" }, fmtDuration(m.durationSec) + " · " + fmtRel(m.receivedAt)),
                        ]),
                        h("strong", { style: "font-size:13.5px;" }, m.name || "Anonymous listener"),
                      ]);
                    })),
              ]),

              h("section", { class: "card panel" }, [
                h("div", { class: "panel-head" }, [
                  h("h2", { class: "panel-title" }, "Open GitHub AMA Queue"),
                  h("button", { type: "button", class: "btn btn-sm", onclick: function () { state.tab = "ama"; render(); } }, "Triage AMA →"),
                ]),
                openAma.length === 0
                  ? h("div", { class: "empty-box" }, "No open AMA issues.")
                  : h("div", { class: "list-stack" }, openAma.map(function (issue) {
                      return h("button", {
                        type: "button",
                        class: "row-card row-card-interactive",
                        onclick: function () { state.tab = "ama"; render(); selectIssue(issue.number); },
                      }, [
                        h("div", { style: "display:flex;justify-content:space-between;gap:8px;width:100%;align-items:center;" }, [
                          h("span", { class: "mono", style: "font-size:11.5px;color:var(--text-muted);" }, "#" + issue.number + " · @" + issue.author),
                          issue.needsReply ? h("span", { class: "pill pill-accent" }, "Needs Reply") : h("span", { class: "pill" }, issue.commentsCount + " comment(s)"),
                        ]),
                        h("strong", { style: "font-size:13.5px;" }, issue.title),
                      ]);
                    })),
              ]),
            ]),

            h("section", { class: "card panel" }, [
              h("h2", { class: "panel-title", style: "margin-bottom:12px;" }, "Quick Links"),
              h("div", { style: "display:flex;flex-wrap:wrap;gap:10px;" }, [
                h("a", { class: "btn btn-sm", href: "https://analytics.google.com/", target: "_blank", rel: "noopener noreferrer" }, "GA4 Dashboard (" + (CFG.gaId || "G-8DJJT8024V") + ") ↗"),
                h("a", { class: "btn btn-sm", href: (CFG.siteUrl || "https://amrsekilly.com") + "/ama/", target: "_blank", rel: "noopener noreferrer" }, "Public /ama/ Page ↗"),
                h("button", { type: "button", class: "btn btn-sm", onclick: function () { state.tab = "divelog"; window.location.hash = "divelog"; render(); } }, "Dive Log Uploader →"),
                h("a", { class: "btn btn-sm", href: "https://dash.cloudflare.com/", target: "_blank", rel: "noopener noreferrer" }, "Cloudflare Dashboard ↗"),
              ]),
            ]),
          ]);
        }

        function renderMemos() {
          var data = (state.overview && state.overview.memos) || { summary: {}, memos: [] };
          var all = data.memos || [];
          var topics = ["all"];
          all.forEach(function (m) { if (topics.indexOf(m.topic) === -1) topics.push(m.topic); });

          var q = state.memoSearch.trim().toLowerCase();
          var filtered = all.filter(function (m) {
            if (state.memoFilter !== "all" && m.status !== state.memoFilter) return false;
            if (state.memoTopic !== "all" && m.topic !== state.memoTopic) return false;
            if (q) {
              var countryName = m.country ? formatCountry(m.country).name : "";
              var hay = [m.name, m.email, m.topic, m.notes, m.country, countryName, m.id].filter(Boolean).join(" ").toLowerCase();
              if (hay.indexOf(q) === -1) return false;
            }
            return true;
          });

          return h("section", { class: "card panel" }, [
            h("div", { class: "panel-head" }, [
              h("div", {}, [
                h("span", { class: "eyebrow" }, "Private Cloudflare R2 Inbox"),
                h("h2", { class: "panel-title" }, "Voice Memos (" + all.length + ")"),
              ]),
              h("a", { class: "btn btn-sm", href: (CFG.siteUrl || "https://amrsekilly.com") + "/ama/", target: "_blank", rel: "noopener noreferrer" }, "Open Recorder ↗"),
            ]),

            h("div", { class: "filter-row" }, [
              ["all", "new", "listened", "replied", "archived"].map(function (st) {
                var label = st === "all" ? "All (" + all.length + ")" : st.charAt(0).toUpperCase() + st.slice(1);
                return h("button", {
                  type: "button",
                  class: "filter-pill",
                  "aria-pressed": state.memoFilter === st ? "true" : "false",
                  onclick: function () { state.memoFilter = st; render(); },
                }, label);
              }),
              h("select", {
                class: "select",
                style: "width:auto;min-width:130px;",
                "aria-label": "Filter by topic",
                onchange: function (e) { state.memoTopic = e.target.value; render(); },
              }, topics.map(function (t) {
                var opt = h("option", { value: t }, t === "all" ? "All topics" : t);
                if (state.memoTopic === t) opt.selected = true;
                return opt;
              })),
              h("input", {
                type: "search",
                class: "input",
                style: "max-width:240px;",
                placeholder: "Search sender, email, notes...",
                "aria-label": "Search voice memos",
                value: state.memoSearch,
                oninput: function (e) { state.memoSearch = e.target.value; render(); },
              }),
            ]),

            filtered.length === 0
              ? h("div", { class: "empty-box" }, [
                  all.length === 0
                    ? "No voice memos have been submitted yet. When someone records a memo on /ama/, it will appear here for playback, notes, and triage."
                    : "No voice memos match your current filters.",
                ])
              : h("div", { class: "list-stack", style: "gap:14px;" }, filtered.map(function (m) {
                  var notesEl = h("textarea", {
                    class: "textarea",
                    placeholder: "Private notes (only visible in this admin console)...",
                    "aria-label": "Notes for memo " + m.id,
                  }, m.notes || "");
                  var mailHref = safeMailto(m.email);

                  return h("article", { class: "row-card", style: "padding:16px;gap:10px;" }, [
                    h("div", { style: "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;" }, [
                      h("div", { style: "display:flex;flex-wrap:wrap;align-items:center;gap:7px;" }, [
                        h("span", { class: "pill pill-ocean" }, m.topic),
                        statusPill(m.status),
                        m.country ? (function () {
                          var mc = formatCountry(m.country);
                          return h("span", { class: "pill", title: mc.name + (mc.code !== "XX" ? " (" + mc.code + ")" : "") }, [
                            h("span", { "aria-hidden": "true" }, mc.flag),
                            " " + mc.name,
                            mc.code !== "XX" ? h("span", { class: "mono", style: "color:var(--text-muted);" }, " (" + mc.code + ")") : null,
                          ]);
                        })() : null,
                      ]),
                      h("span", { class: "mono", style: "font-size:11.5px;color:var(--text-muted);" }, fmtDuration(m.durationSec) + " · " + fmtBytes(m.sizeBytes) + " · " + fmtRel(m.receivedAt)),
                    ]),

                    h("div", { style: "display:flex;flex-wrap:wrap;align-items:center;gap:10px;" }, [
                      h("strong", { style: "font-size:14.5px;" }, m.name || "Anonymous listener"),
                      m.email ? (mailHref
                        ? h("a", { href: mailHref, class: "mono", style: "font-size:12px;color:var(--accent);" }, m.email)
                        : h("span", { class: "mono", style: "font-size:12px;color:var(--text-secondary);" }, m.email)) : null,
                    ]),

                    m.audioKey
                      ? h("audio", {
                          class: "memo-audio",
                          controls: true,
                          preload: "none",
                          src: "/api/memos/audio/" + encodeURI(m.audioKey),
                          onplay: async function () {
                            if (m.status === "new") {
                              try {
                                await api("/api/memos/" + encodeURI(m.metaKey), { method: "PATCH", body: { status: "listened" } });
                                m.status = "listened";
                                if (data.summary.newCount > 0) data.summary.newCount--;
                                data.summary.listenedCount = (data.summary.listenedCount || 0) + 1;
                                showToast("Marked memo as listened", "ok");
                                render();
                              } catch (err) {
                                showToast(err.message, "err");
                              }
                            }
                          },
                        })
                      : h("p", { style: "margin:0;font-size:12.5px;color:var(--text-muted);" }, "Audio file key missing."),

                    notesEl,

                    h("div", { style: "display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;" }, [
                      h("div", { style: "display:flex;flex-wrap:wrap;gap:6px;" }, [
                        ["new", "listened", "replied", "archived"].map(function (st) {
                          return h("button", {
                            type: "button",
                            class: "btn btn-sm" + (m.status === st ? " btn-primary" : ""),
                            onclick: async function () {
                              try {
                                await api("/api/memos/" + encodeURI(m.metaKey), { method: "PATCH", body: { status: st } });
                                showToast("Status updated to " + st, "ok");
                                await loadOverview(false);
                              } catch (err) {
                                showToast(err.message, "err");
                              }
                            },
                          }, st.charAt(0).toUpperCase() + st.slice(1));
                        }),
                        h("button", {
                          type: "button",
                          class: "btn btn-sm",
                          onclick: async function () {
                            try {
                              await api("/api/memos/" + encodeURI(m.metaKey), { method: "PATCH", body: { notes: notesEl.value } });
                              m.notes = notesEl.value;
                              showToast("Notes saved", "ok");
                            } catch (err) {
                              showToast(err.message, "err");
                            }
                          },
                        }, "Save Notes"),
                      ]),
                      h("div", { style: "display:flex;gap:6px;" }, [
                        mailHref ? h("a", { class: "btn btn-sm", href: mailHref }, "Email Reply") : null,
                        h("button", {
                          type: "button",
                          class: "btn btn-sm btn-danger",
                          onclick: async function () {
                            if (!window.confirm("Permanently delete this voice memo and its audio from R2?")) return;
                            try {
                              await api("/api/memos/" + encodeURI(m.metaKey), { method: "DELETE" });
                              showToast("Voice memo deleted", "ok");
                              await loadOverview(false);
                            } catch (err) {
                              showToast(err.message, "err");
                            }
                          },
                        }, "Delete"),
                      ]),
                    ]),
                  ]);
                })),
          ]);
        }

        async function selectIssue(issueNumber) {
          state.selectedIssueNumber = issueNumber;
          state.issueDetail = null;
          state.issueDetailLoading = true;
          render();
          try {
            var data = await api("/api/ama/issues/" + issueNumber);
            state.issueDetail = data;
          } catch (err) {
            showToast(err.message, "err");
          } finally {
            state.issueDetailLoading = false;
            render();
          }
        }

        function renderAma() {
          var data = (state.overview && state.overview.ama) || { summary: {}, issues: [] };
          var all = data.issues || [];
          var filtered = all.filter(function (i) {
            if (state.amaFilter === "open") return i.state === "open";
            if (state.amaFilter === "needsReply") return i.needsReply;
            if (state.amaFilter === "closed") return i.state === "closed";
            if (state.amaFilter === "video") return i.number === 1;
            if (state.amaFilter === "portfolio") return i.number === 2;
            return true;
          });

          var detail = state.issueDetail;
          var replyBox = h("textarea", {
            class: "textarea",
            placeholder: "Write a public reply on GitHub as @" + (USER.login || "amrsekilly") + "...",
            "aria-label": "Reply to GitHub AMA issue",
            oninput: function (e) { state.replyDraft = e.target.value; },
          }, state.replyDraft);

          var filterBtns = [
            ["all", "All (" + all.length + ")"],
            ["open", "Open (" + (data.summary.open || 0) + ")"],
            ["needsReply", "Needs Reply (" + (data.summary.needsReply || 0) + ")"],
            ["closed", "Closed (" + (data.summary.closed || 0) + ")"],
            ["video", "Video #1 (" + (data.summary.videoRequestsComments || 0) + ")"],
            ["portfolio", "Portfolio #2 (" + (data.summary.portfolioReviewsComments || 0) + ")"],
          ];

          return h("div", { class: "list-stack", style: "gap:16px;" }, [
            h("section", { class: "card panel", style: "padding:16px 20px;" }, [
              h("div", { class: "panel-head", style: "margin-bottom:10px;" }, [
                h("div", {}, [
                  h("span", { class: "eyebrow" }, CFG.amaRepo || "amrsekilly/AMA"),
                  h("h2", { class: "panel-title" }, "GitHub AMA Triage"),
                ]),
                h("a", { class: "btn btn-sm", href: "https://github.com/" + (CFG.amaRepo || "amrsekilly/AMA") + "/issues", target: "_blank", rel: "noopener noreferrer" }, "Open on GitHub ↗"),
              ]),
              h("div", { class: "filter-row", style: "margin-bottom:0;" }, filterBtns.map(function (pair) {
                return h("button", {
                  type: "button",
                  class: "filter-pill",
                  "aria-pressed": state.amaFilter === pair[0] ? "true" : "false",
                  onclick: function () { state.amaFilter = pair[0]; render(); },
                }, pair[1]);
              })),
            ]),

            data.error ? h("div", { class: "alert-err" }, data.error) : null,

            h("div", { class: "grid-ama" }, [
              h("section", { class: "card panel" }, [
                h("h3", { class: "panel-title", style: "margin-bottom:12px;" }, "Issues (" + filtered.length + ")"),
                filtered.length === 0
                  ? h("div", { class: "empty-box" }, "No issues match this filter.")
                  : h("div", { class: "list-stack" }, filtered.map(function (issue) {
                      var active = state.selectedIssueNumber === issue.number;
                      return h("button", {
                        type: "button",
                        class: "row-card row-card-interactive" + (active ? " row-card-active" : ""),
                        onclick: function () { selectIssue(issue.number); },
                      }, [
                        h("div", { style: "display:flex;justify-content:space-between;gap:8px;width:100%;align-items:center;" }, [
                          h("span", { class: "mono", style: "font-size:11.5px;color:var(--text-muted);" }, "#" + issue.number + " · @" + issue.author),
                          issue.needsReply
                            ? h("span", { class: "pill pill-accent" }, "Needs Reply")
                            : h("span", { class: "pill " + (issue.state === "open" ? "pill-good" : "") }, issue.state),
                        ]),
                        h("strong", { style: "font-size:13.5px;" }, issue.title),
                        h("span", { class: "mono", style: "font-size:11px;color:var(--text-muted);" }, issue.commentsCount + " comment(s) · " + fmtRel(issue.updatedAt)),
                      ]);
                    })),
              ]),

              h("section", { class: "card panel" }, [
                state.issueDetailLoading
                  ? h("div", { class: "empty-box" }, "Loading thread...")
                  : !detail
                    ? h("div", { class: "empty-box" }, "Select an AMA issue on the left to read the thread, reply as @" + (USER.login || "amrsekilly") + ", or close/reopen it.")
                    : h("div", { class: "list-stack", style: "gap:14px;" }, [
                        h("div", { style: "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:10px;" }, [
                          h("div", {}, [
                            h("div", { style: "display:flex;align-items:center;gap:7px;margin-bottom:4px;" }, [
                              h("span", { class: "mono pill" }, "#" + detail.issue.number),
                              h("span", { class: "pill " + (detail.issue.state === "open" ? "pill-good" : "") }, detail.issue.state),
                            ]),
                            h("h3", { class: "panel-title", style: "font-size:17px;" }, detail.issue.title),
                            h("span", { style: "font-size:12px;color:var(--text-muted);" }, "Opened by @" + detail.issue.author + " · " + fmtRel(detail.issue.createdAt)),
                          ]),
                          h("div", { style: "display:flex;gap:8px;flex-wrap:wrap;" }, [
                            h("button", {
                              type: "button",
                              class: "btn btn-sm",
                              onclick: async function () {
                                var nextState = detail.issue.state === "open" ? "closed" : "open";
                                try {
                                  var updated = await api("/api/ama/issues/" + detail.issue.number, { method: "PATCH", body: { state: nextState } });
                                  state.issueDetail.issue = updated.issue;
                                  showToast("Issue #" + detail.issue.number + " marked " + nextState, "ok");
                                  await loadOverview(false);
                                } catch (err) {
                                  showToast(err.message, "err");
                                }
                              },
                            }, detail.issue.state === "open" ? "Close Issue" : "Reopen Issue"),
                            h("a", { class: "btn btn-sm", href: detail.issue.htmlUrl, target: "_blank", rel: "noopener noreferrer" }, "View ↗"),
                          ]),
                        ]),

                        h("div", { class: "issue-body" }, detail.issue.body || "(No description provided.)"),

                        h("h4", { style: "margin:4px 0 0;font-size:13px;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;" }, "Comments (" + detail.comments.length + ")"),

                        detail.comments.length === 0
                          ? h("div", { class: "empty-box", style: "padding:14px;" }, "No comments yet.")
                          : h("div", { class: "list-stack" }, detail.comments.map(function (c) {
                              return h("div", { class: "row-card" }, [
                                h("div", { style: "display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted);" }, [
                                  h("strong", { style: "color:var(--text-primary);" }, "@" + c.author),
                                  h("span", { class: "mono" }, fmtRel(c.createdAt)),
                                ]),
                                h("div", { style: "white-space:pre-wrap;word-break:break-word;font-size:13px;" }, c.body),
                              ]);
                            })),

                        h("form", {
                          class: "list-stack",
                          onsubmit: async function (e) {
                            e.preventDefault();
                            var text = replyBox.value.trim();
                            if (!text || state.replyBusy) return;
                            state.replyBusy = true;
                            render();
                            try {
                              var created = await api("/api/ama/issues/" + detail.issue.number + "/comments", {
                                method: "POST",
                                body: { body: text },
                              });
                              state.issueDetail.comments.push(created.comment);
                              state.replyDraft = "";
                              showToast("Reply posted to GitHub #" + detail.issue.number, "ok");
                              await loadOverview(false);
                            } catch (err) {
                              showToast(err.message, "err");
                            } finally {
                              state.replyBusy = false;
                              render();
                            }
                          },
                        }, [
                          replyBox,
                          h("div", { style: "display:flex;justify-content:flex-end;" }, [
                            h("button", { type: "submit", class: "btn btn-primary btn-sm", disabled: state.replyBusy }, state.replyBusy ? "Posting..." : "Reply on GitHub"),
                          ]),
                        ]),
                      ]),
              ]),
            ]),
          ]);
        }

        function renderAnalytics() {
          var ov = state.overview;
          var globalAnalytics = ov.analytics || {};
          var health = ov.health || { services: [], divelogSummary: null };
          var activeCountryInfo = state.selectedCountry ? formatCountry(state.selectedCountry) : null;
          var activeAnalytics = state.selectedCountry && state.countryAnalytics ? state.countryAnalytics : globalAnalytics;
          var loadingCls = state.countryLoading ? " analytics-loading" : "";

          var globalTotalPv = (globalAnalytics.totals && globalAnalytics.totals.pageviews) || 0;
          var globalCountryRow = state.selectedCountry
            ? (globalAnalytics.byCountry || []).find(function (r) { return (r.code || r.label) === state.selectedCountry; })
            : null;
          var bannerPv = state.countryAnalytics && state.countryAnalytics.totals
            ? state.countryAnalytics.totals.pageviews
            : (globalCountryRow ? globalCountryRow.pageviews : null);
          var bannerVisits = state.countryAnalytics && state.countryAnalytics.totals
            ? state.countryAnalytics.totals.visits
            : (globalCountryRow ? globalCountryRow.visits : null);
          var bannerShare = (bannerPv !== null && globalTotalPv > 0) ? (bannerPv / globalTotalPv) * 100 : null;
          var bannerLcp = state.countryAnalytics && state.countryAnalytics.totals
            ? state.countryAnalytics.totals.medianLcpMs
            : null;

          return h("div", { class: "list-stack", style: "gap:18px;" }, [
            activeCountryInfo ? h("div", { class: "card country-banner", role: "region", "aria-label": "Country filter" }, [
              h("div", { style: "display:flex;flex-wrap:wrap;align-items:center;gap:10px;" }, [
                h("span", { style: "font-size:24px;line-height:1;", "aria-hidden": "true" }, activeCountryInfo.flag),
                h("div", {}, [
                  h("div", { style: "display:flex;align-items:center;gap:8px;flex-wrap:wrap;" }, [
                    h("strong", { style: "font-size:15.5px;" }, activeCountryInfo.name),
                    h("span", { class: "pill mono" }, activeCountryInfo.code),
                    state.countryLoading ? h("span", { class: "pill pill-ocean" }, "Loading...") : null,
                  ]),
                  h("div", { class: "mono", style: "font-size:12px;color:var(--text-secondary);margin-top:2px;" }, [
                    bannerPv !== null ? bannerPv + " views" : "— views",
                    bannerShare !== null ? " (" + fmtSharePct(bannerShare) + " of total)" : "",
                    " · ",
                    bannerVisits !== null ? bannerVisits + " visits" : "— visits",
                    bannerLcp !== null ? " · P75 LCP " + bannerLcp + " ms" : "",
                  ]),
                ]),
              ]),
              h("button", {
                type: "button",
                class: "btn btn-sm",
                onclick: function () { selectCountry(null); },
              }, [
                "Clear filter",
                h("span", { class: "mono", style: "color:var(--text-muted);font-size:10.5px;" }, "Esc"),
              ]),
            ]) : null,

            state.countryError && state.selectedCountry ? h("div", { class: "alert-err", style: "margin-top:0;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;" }, [
              h("span", {}, state.countryError),
              h("button", {
                type: "button",
                class: "btn btn-sm",
                onclick: function () { selectCountry(state.selectedCountry, { force: true }); },
              }, "Retry"),
            ]) : null,

            h("section", { class: "card panel" + loadingCls }, [
              h("div", { class: "panel-head" }, [
                h("div", {}, [
                  h("span", { class: "eyebrow" }, "Cloudflare RUM · GraphQL"),
                  h("h2", { class: "panel-title" }, "Traffic Overview" + (activeCountryInfo ? " · " + activeCountryInfo.flag + " " + activeCountryInfo.name : "") + " (" + state.range + ")"),
                ]),
                activeAnalytics.totals ? h("span", { class: "mono pill pill-accent" }, activeAnalytics.totals.pageviews + " views · " + activeAnalytics.totals.visits + " visits") : null,
              ]),
              activeAnalytics.error
                ? h("div", { class: "alert-err" }, activeAnalytics.error)
                : buildTrafficChart(activeAnalytics.timeseries),
            ]),

            h("div", { class: "grid-2" }, [
              h("div", { class: loadingCls.trim() }, [buildBreakdownCard("Top Pages", activeAnalytics.topPages, false)]),
              buildCountriesCard(globalAnalytics.byCountry, globalTotalPv),
              h("div", { class: loadingCls.trim() }, [buildBreakdownCard("Top Referrers", activeAnalytics.byReferer, false)]),
              h("div", { class: loadingCls.trim() }, [buildBreakdownCard("Devices", activeAnalytics.byDevice, true)]),
              h("div", { class: loadingCls.trim() }, [buildBreakdownCard("Browsers", activeAnalytics.byBrowser, false)]),
              h("div", { class: loadingCls.trim() }, [buildBreakdownCard("Operating Systems", activeAnalytics.byOS, true)]),
            ]),

            h("section", { class: "card panel" + loadingCls }, [
              h("h2", { class: "panel-title", style: "margin-bottom:12px;" }, "Real-User Core Web Vitals (p75)" + (activeCountryInfo ? " · " + activeCountryInfo.flag + " " + activeCountryInfo.name : "")),
              !activeAnalytics.vitals || activeAnalytics.vitals.length === 0
                ? h("div", { class: "empty-box" }, activeCountryInfo
                    ? "No real-user Web Vitals samples yet for " + activeCountryInfo.name + " in this range."
                    : "No real-user Web Vitals samples yet for this range.")
                : h("div", { class: "table-wrap" }, [
                    h("table", { class: "data-table" }, [
                      h("thead", {}, [
                        h("tr", {}, [
                          h("th", {}, "Path"),
                          h("th", {}, "Samples"),
                          h("th", {}, "LCP p75"),
                          h("th", {}, "FCP p75"),
                          h("th", {}, "INP p75"),
                          h("th", {}, "CLS p75"),
                        ]),
                      ]),
                      h("tbody", {}, activeAnalytics.vitals.map(function (v) {
                        return h("tr", {}, [
                          h("td", { class: "mono" }, v.path),
                          h("td", { class: "mono" }, String(v.samples)),
                          h("td", {}, vitalPill("lcp", v.lcpMs)),
                          h("td", {}, vitalPill("fcp", v.fcpMs)),
                          h("td", {}, vitalPill("inp", v.inpMs)),
                          h("td", {}, vitalPill("cls", v.cls)),
                        ]);
                      })),
                    ]),
                  ]),
            ]),

            h("div", { class: "grid-2" }, [
              h("section", { class: "card panel" }, [
                h("div", { class: "panel-head" }, [
                  h("h2", { class: "panel-title" }, "System Health"),
                  h("span", { class: "pill " + (health.onlineCount === health.totalCount ? "pill-good" : "pill-warn") }, health.onlineCount + "/" + health.totalCount + " online"),
                ]),
                h("div", { class: "list-stack" }, (health.services || []).map(function (s) {
                  return h("div", { class: "row-card", style: "flex-direction:row;align-items:center;justify-content:space-between;" }, [
                    h("div", {}, [
                      h("strong", { style: "font-size:13.5px;display:block;" }, s.label),
                      h("span", { class: "mono", style: "font-size:11px;color:var(--text-muted);" }, s.url),
                    ]),
                    h("div", { style: "display:flex;align-items:center;gap:8px;" }, [
                      h("span", { class: "mono", style: "font-size:11.5px;color:var(--text-muted);" }, s.latencyMs + " ms"),
                      h("span", { class: "pill " + (s.ok ? "pill-good" : "pill-bad") }, s.ok ? "OK " + s.status : "ERR " + s.status),
                    ]),
                  ]);
                })),
                health.divelogSummary ? h("div", { class: "row-card", style: "margin-top:10px;flex-direction:row;justify-content:space-between;align-items:center;" }, [
                  h("div", {}, [
                    h("strong", { style: "font-size:13.5px;display:block;" }, "Dive Log Telemetry (R2)"),
                    h("span", { style: "font-size:12px;color:var(--text-secondary);" }, health.divelogSummary.scubaDives + " scuba · " + health.divelogSummary.totalHoursUnderwater + "h · max " + health.divelogSummary.maxScubaDepthM + " m"),
                  ]),
                  h("button", { type: "button", class: "btn btn-sm", onclick: function () { state.tab = "divelog"; window.location.hash = "divelog"; render(); } }, "Upload →"),
                ]) : null,
              ]),

              h("section", { class: "card panel" }, [
                h("h2", { class: "panel-title", style: "margin-bottom:8px;" }, "Google Analytics 4 Events"),
                h("p", { style: "margin:0 0 12px;font-size:13px;color:var(--text-secondary);" }, "Active measurement ID " + (CFG.gaId || "G-8DJJT8024V") + " tracks these custom events client-side:"),
                h("div", { style: "display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;" }, [
                  "article_read_complete",
                  "command_palette_open",
                  "voice_memo_sent",
                  "web_vitals",
                ].map(function (ev) {
                  return h("span", { class: "pill mono" }, ev);
                })),
                h("a", { class: "btn btn-primary btn-sm", href: "https://analytics.google.com/", target: "_blank", rel: "noopener noreferrer" }, "Open GA4 Property ↗"),
              ]),
            ]),
          ]);
        }

        function renderDivelog() {
          var health = (state.overview && state.overview.health) || {};
          var dl = health.divelogSummary || null;
          var uploads = (dl && Array.isArray(dl.recentUploads)) ? dl.recentUploads : [];

          var kpis = [
            { label: "Scuba Dives", val: dl ? dl.scubaDives : "—", sub: dl ? dl.totalSessions + " total w/ snorkel" : "Synced from R2" },
            { label: "Hours Underwater", val: dl ? dl.totalHoursUnderwater + " h" : "—", sub: "Logged bottom time" },
            { label: "Max Depth", val: dl ? dl.maxScubaDepthM + " m" : "—", sub: "Deepest logged dive" },
            { label: "Dive Sites", val: dl ? (dl.totalSites || "—") : "—", sub: dl && dl.updatedAt ? "Synced " + fmtRel(dl.updatedAt) : "Red Sea atlas" },
          ];

          var fileInput = h("input", {
            type: "file",
            accept: ".zip,.uddf,.xml,.json,.csv",
            class: "input",
            required: true,
            "aria-label": "Oceanic+ export file",
          });

          var formEl = h("form", {
            class: "list-stack",
            style: "gap:12px;",
            onsubmit: async function (e) {
              e.preventDefault();
              var file = fileInput.files && fileInput.files[0];
              if (!file || state.diveUploading) return;
              state.diveUploading = true;
              state.diveStatus = null;
              render();
              try {
                var fd = new FormData();
                fd.append("file", file);
                var data = await api("/api/divelog/upload", { method: "POST", body: fd });
                state.diveStatus = {
                  kind: "ok",
                  text: "Synced! Added " + data.added + " new, updated " + data.updated + ". Total: " + data.scubaDives + " scuba across " + data.totalSites + " sites (" + data.totalSessions + " sessions).",
                };
                showToast("Dive log synced!", "ok");
                await loadOverview(false);
              } catch (err) {
                state.diveStatus = { kind: "err", text: err.message || "Upload failed." };
                showToast(state.diveStatus.text, "err");
              } finally {
                state.diveUploading = false;
                render();
              }
            },
          }, [
            h("label", { style: "display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;" }, [
              "Oceanic+ Export File (.zip, .uddf, .xml, .json, or .csv — max 15 MB)",
              fileInput,
            ]),
            h("div", { style: "display:flex;flex-wrap:wrap;gap:10px;align-items:center;" }, [
              h("button", { type: "submit", class: "btn btn-primary", disabled: state.diveUploading }, state.diveUploading ? "Uploading & merging..." : "Upload & Merge Dives"),
              h("a", { class: "btn", href: (CFG.siteUrl || "https://amrsekilly.com") + "/off-screen/", target: "_blank", rel: "noopener noreferrer" }, "Open /off-screen/ ↗"),
            ]),
          ]);

          return h("div", { class: "list-stack", style: "gap:18px;" }, [
            h("div", { class: "kpi-grid" }, kpis.map(function (k) {
              return h("div", { class: "card kpi-card" }, [
                h("div", { class: "kpi-label" }, k.label),
                h("div", { class: "kpi-value" }, String(k.val)),
                h("div", { class: "kpi-sub" }, k.sub),
              ]);
            })),

            h("div", { class: "grid-2" }, [
              h("section", { class: "card panel" }, [
                h("div", { class: "card-accent-bar", "aria-hidden": "true" }),
                h("div", { class: "panel-head" }, [
                  h("div", {}, [
                    h("span", { class: "eyebrow" }, "Oceanic+ → Cloudflare R2"),
                    h("h2", { class: "panel-title" }, "Sync Dive Log"),
                  ]),
                  h("span", { class: "pill pill-good mono" }, "OAuth Protected"),
                ]),
                h("p", { style: "margin:0 0 14px;font-size:13.5px;color:var(--text-secondary);" },
                  "Upload your Oceanic+ iPhone export to merge new dives, update the Red Sea map, and refresh depth/temperature curves. Secured by your @" + (USER.login || "amrsekilly") + " session over an internal Cloudflare Service Binding — no passphrase stored in browser localStorage."
                ),
                state.diveStatus
                  ? h("div", {
                      role: "status",
                      class: state.diveStatus.kind === "ok" ? "pill-good" : "alert-err",
                      style: state.diveStatus.kind === "ok"
                        ? "margin-bottom:14px;padding:11px 13px;border-radius:10px;border:1px solid color-mix(in srgb, var(--good) 40%, transparent);font-size:13px;"
                        : "margin-bottom:14px;margin-top:0;",
                    }, state.diveStatus.text)
                  : null,
                formEl,
              ]),

              h("section", { class: "card panel" }, [
                h("div", { class: "panel-head" }, [
                  h("div", {}, [
                    h("span", { class: "eyebrow" }, "amr-divelogs · uploads/"),
                    h("h2", { class: "panel-title" }, "Recent Upload Archives (" + uploads.length + ")"),
                  ]),
                ]),
                uploads.length === 0
                  ? h("div", { class: "empty-box" }, "No raw export archives found under uploads/ yet. Upload your next Oceanic+ export to see it listed here.")
                  : h("div", { class: "list-stack" }, uploads.map(function (u) {
                      return h("div", { class: "row-card", style: "flex-direction:row;align-items:center;justify-content:space-between;gap:10px;" }, [
                        h("div", { style: "min-width:0;" }, [
                          h("strong", { class: "mono", style: "font-size:12px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" }, u.name),
                          h("span", { class: "mono", style: "font-size:11px;color:var(--text-muted);" }, fmtRel(u.uploadedAt)),
                        ]),
                        h("span", { class: "pill mono" }, fmtBytes(u.sizeBytes)),
                      ]);
                    })),
              ]),
            ]),
          ]);
        }

        function render() {
          renderTopbar();
          var app = document.getElementById("app");
          if (!app) return;
          clear(app);

          if (!state.overview) {
            app.appendChild(
              state.error
                ? h("div", { class: "card panel alert-err" }, state.error)
                : h("div", { class: "card panel" }, "Loading live analytics, voice memos, and GitHub AMA...")
            );
            return;
          }

          var newMemos = (state.overview.memos && state.overview.memos.summary && state.overview.memos.summary.newCount) || 0;
          var needsReply = (state.overview.ama && state.overview.ama.summary && state.overview.ama.summary.needsReply) || 0;

          var tabs = [
            { id: "overview", label: "Overview", badge: 0 },
            { id: "memos", label: "Voice Memos", badge: newMemos },
            { id: "ama", label: "GitHub AMA", badge: needsReply },
            { id: "analytics", label: "Analytics & Vitals", badge: 0 },
            { id: "divelog", label: "Dive Log", badge: 0 },
          ];

          app.appendChild(
            h("div", { class: "toolbar" }, [
              h("div", { class: "nav-tabs", role: "tablist", "aria-label": "Admin sections" }, tabs.map(function (t) {
                return h("button", {
                  type: "button",
                  role: "tab",
                  class: "tab-btn",
                  "aria-selected": state.tab === t.id ? "true" : "false",
                  onclick: function () { state.tab = t.id; syncHash(); render(); },
                }, [
                  t.label,
                  t.badge > 0 ? h("span", { class: "tab-badge mono" }, String(t.badge)) : null,
                ]);
              })),

              h("div", { style: "display:flex;align-items:center;gap:10px;flex-wrap:wrap;" }, [
                state.lastRefreshed ? h("span", { class: "mono", style: "font-size:11.5px;color:var(--text-muted);" }, "Updated " + fmtRel(state.lastRefreshed)) : null,
                h("div", { class: "segmented", role: "group", "aria-label": "Analytics date range" }, ["24h", "7d", "30d"].map(function (r) {
                  return h("button", {
                    type: "button",
                    class: "seg-btn",
                    "aria-pressed": state.range === r ? "true" : "false",
                    onclick: function () {
                      if (state.range === r) return;
                      state.range = r;
                      loadOverview(false);
                    },
                  }, r);
                })),
              ]),
            ])
          );

          if (state.error) {
            app.appendChild(h("div", { class: "alert-err", style: "margin-bottom:16px;" }, state.error));
          }

          if (state.tab === "overview") app.appendChild(renderOverview());
          else if (state.tab === "memos") app.appendChild(renderMemos());
          else if (state.tab === "ama") app.appendChild(renderAma());
          else if (state.tab === "analytics") app.appendChild(renderAnalytics());
          else if (state.tab === "divelog") app.appendChild(renderDivelog());
        }

        async function loadOverview(toastOnSuccess) {
          state.loading = true;
          state.error = "";
          if (toastOnSuccess) {
            state.countryCache = {};
          }
          renderTopbar();
          try {
            var data = await api("/api/overview?range=" + encodeURIComponent(state.range));
            state.overview = data;
            state.lastRefreshed = new Date().toISOString();
            if (toastOnSuccess) showToast("Dashboard refreshed", "ok");
            if (state.selectedCountry) {
              selectCountry(state.selectedCountry, { force: Boolean(toastOnSuccess) });
            }
          } catch (err) {
            state.error = err.message || "Failed to load dashboard data.";
            showToast(state.error, "err");
          } finally {
            state.loading = false;
            render();
          }
        }

        render();
        loadOverview(false);
      })();
    </script>
  </body>
</html>`;
}
