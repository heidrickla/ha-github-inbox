// GitHub Inbox panel. A web component with no build step: it subscribes to
// github_inbox/subscribe and redraws from each snapshot. Bodies arrive already
// sanitised by the integration; everything else is escaped here.

const LAYOUT = `
:host{display:block;height:100%}
.inbox{position:relative;isolation:isolate;height:100%;min-height:0;overflow:hidden;background-attachment:scroll}
.inbox-background{position:absolute;inset:0;contain:paint;pointer-events:none}
.inbox-scroll{position:relative;height:100%;overflow:auto}
.wrap{max-width:80rem}
.top{margin-bottom:var(--sp-4)}
.top h1{margin:0}
.lede{margin:var(--sp-1) 0 0;color:var(--dim)}
.actions{margin-left:auto}
.statusline{margin-bottom:var(--sp-4)}
.statusline>h2{margin:0}
.status{min-width:0}
.status .pill{white-space:normal;overflow-wrap:anywhere}
.tiles{grid-template-columns:repeat(12,minmax(0,1fr))}
.tiles>.tile{grid-column:span 3}
.tiles>.tile:nth-child(n+5){grid-column:span 4}
.tile{flex-direction:row;align-items:center;text-align:left}
button.tile{justify-content:flex-start;font:inherit;color:var(--text);text-transform:none;letter-spacing:normal;white-space:normal}
button.tile:hover,.tile[aria-pressed=true]{border-color:var(--accent)}
.tile[aria-pressed=true]{box-shadow:inset 3px 0 0 var(--accent)}
.tile .txt{display:grid;grid-template-columns:minmax(0,1fr);min-width:0;flex:1}
.tile-label{font:600 var(--fs-base)/1.25 var(--mono);overflow-wrap:anywhere}
[data-theme=default] .tile-label{font-family:var(--sans)}
.tile .l{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tile .ico{flex:none;width:36px;height:36px;border-radius:var(--r-md);display:grid;place-items:center;background:var(--track)}
.inbox-charts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(21rem,100%),1fr));gap:var(--sp-3);margin-top:var(--sp-3)}
.wide{margin-top:var(--sp-4)}
.small{font-size:var(--fs-md)}
.chart-legend{margin-top:var(--sp-2)}
.chart-legend span{display:inline-flex;align-items:center;gap:var(--sp-1)}
.sw{display:inline-block;width:10px;height:10px;border-radius:var(--r-xs)}
.bars{display:grid;gap:var(--sp-2)}
.brow{display:grid;grid-template-columns:minmax(6rem,11rem) minmax(0,1fr) 2rem;gap:10px;align-items:center;cursor:pointer;border-radius:var(--r-sm);padding:1px 4px;margin:0 -4px}
.brow:hover,.brow.on{background:var(--hover)}
.brow.on{box-shadow:inset 3px 0 0 var(--accent)}
.brow .n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.brow .t{text-align:right;color:var(--dim)}
.brow .bar{height:12px;margin:0}
.brow .seg{height:100%;margin:0}
.brow .seg>span{height:100%}
.cols{display:flex;align-items:flex-end;gap:6px;height:140px;padding-top:16px;border-bottom:1px solid var(--line)}
.col{flex:1;display:flex;flex-direction:column-reverse;gap:2px;height:100%;position:relative;min-width:0}
.col>i{display:block;width:100%;min-height:2px}
.col>i:last-of-type{border-radius:var(--r-xs) var(--r-xs) 0 0}
.col .tot{position:absolute;left:0;right:0;text-align:center;font-size:var(--fs-sm);color:var(--dim)}
.xl{display:flex;gap:6px;margin-top:var(--sp-1)}
.xl span{flex:1;text-align:center;font-size:var(--fs-sm);color:var(--dim);white-space:nowrap;overflow:hidden}
.cols.days,.xl.days{gap:3px}
.split{display:flex;gap:var(--sp-4);align-items:center}
.split .ring{width:68px;height:68px}
.wl{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;flex:1;min-width:0}
.wl a{display:flex;gap:var(--sp-2);align-items:center;cursor:pointer;min-width:0}
.wl .tt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
.toolbar{margin-bottom:var(--sp-2)}
.toolbar select{width:auto;max-width:100%}
.toolbar #q{flex:1;min-width:min(10rem,100%)}
.item{border-top:1px solid var(--line)}
.item:first-child{border-top:0}
.item-row{display:grid;grid-template-columns:14px 18px minmax(0,1fr) auto;gap:10px;align-items:start;padding:10px 6px;cursor:pointer;border-radius:var(--r-md)}
.item-row:hover{background:var(--hover)}
.item-row .gl{padding-top:2px}
.caret{transition:transform .15s;padding-top:3px;color:var(--dim)}
.item.open .caret{transform:rotate(90deg)}
.title{font-weight:600;overflow-wrap:anywhere}
.title .num{font-weight:400}
.meta{font-size:var(--fs-md);display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:2px;align-items:center}
.labels{display:flex;flex-wrap:wrap;gap:var(--sp-1);margin-top:5px}
.labels .badge{white-space:normal;overflow-wrap:anywhere;max-width:100%}
.badge>.dot{margin-right:var(--sp-1);vertical-align:baseline}
.side{display:flex;gap:10px;align-items:center;font-size:var(--fs-md);white-space:nowrap}
.side .cm{display:inline-flex;gap:var(--sp-1);align-items:center}
.av{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;background:var(--track);color:var(--dim);font-size:var(--fs-xs);font-weight:700;flex:none;border:1px solid var(--line)}
.av.bot{border-radius:var(--r-xs)}
.av.me{border-color:var(--accent);color:var(--text)}
.detail{padding:0 6px 12px 48px}
.ldg{color:var(--dim);padding:6px 0}
.box{border:1px solid var(--line);border-radius:var(--r-md);margin-top:var(--sp-2);overflow:hidden}
.ehead{display:flex;gap:var(--sp-2);align-items:center;padding:7px 10px;background:var(--track);min-width:0}
.ehead[data-act]{cursor:pointer}
.ehead[data-act]:hover{background:var(--hover)}
.ehead .who{font-weight:600;overflow-wrap:anywhere}
.ehead .what{color:var(--dim);min-width:0;overflow-wrap:anywhere}
.ehead .pv{color:var(--dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0}
.ehead .when{color:var(--dim);white-space:nowrap;margin-left:auto}
.entry.open .pv{visibility:hidden}
.ebody{display:none;padding:2px 14px 10px}
.entry.open .ebody,.desc .ebody{display:block}
.dactions{margin-top:10px}
.md{overflow-wrap:anywhere;line-height:1.55}
.md blockquote{margin:6px 0;padding:0 12px;border-left:3px solid var(--line);color:var(--dim)}
.md table{display:block;overflow-x:auto}
.md h1,.md h2,.md h3,.md h4{margin:10px 0 4px}
.md p,.md ul,.md ol,.md details{margin:6px 0}
.md ul,.md ol{padding-left:22px}
.md summary{cursor:pointer;color:var(--dim)}
.feed{display:grid;gap:2px}
.fe{display:grid;grid-template-columns:18px minmax(0,1fr) auto;gap:10px;align-items:center;padding:5px 4px;border-radius:var(--r-sm);cursor:pointer}
.fe:hover{background:var(--hover)}
.fe .tx{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tip{right:auto;bottom:auto;pointer-events:none;max-width:min(22rem,calc(100% - 16px));white-space:pre-line}
.ci-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-3);margin-bottom:var(--sp-4)}
.ci-row{display:grid;grid-template-columns:7rem minmax(9rem,1fr) minmax(0,2fr) auto;gap:10px;align-items:start;padding:9px 0;border-top:1px solid var(--line)}
.ci-row:first-child{border-top:0}
.ci-row .repo-name{font-weight:600;overflow-wrap:anywhere}
.ci-row>.badge{justify-self:start;white-space:normal}
.ci-workflows{display:flex;gap:5px 12px;flex-wrap:wrap;overflow-wrap:anywhere}
@media (max-width:900px){
  .tiles>.tile{grid-column:span 6}
  .tiles>.tile:nth-child(n+5){grid-column:span 4}
}
@media (max-width:640px){
  .ci-row{grid-template-columns:auto minmax(0,1fr) auto}
  .ci-workflows{grid-column:2/-1}
  .tiles>.tile,.tiles>.tile:nth-child(n+5){grid-column:span 6}
  .detail{padding-left:6px}
  .item-row{grid-template-columns:12px 18px minmax(0,1fr)}
  .side{grid-column:3}
  .brow{grid-template-columns:minmax(5rem,8rem) minmax(0,1fr) 1.6rem}
  .top{align-items:flex-start}
  .ehead{flex-wrap:wrap}
  .ehead .pv{flex-basis:100%;order:1}
  .entry.open .pv{display:none}
}
@media (max-width:420px){
  .tiles>.tile:nth-child(n+5){grid-column:span 12}
  .ci-tiles{grid-template-columns:1fr}
  .actions{margin-left:0}
}
`;

const layoutSheet = new CSSStyleSheet();
layoutSheet.replaceSync(LAYOUT);
let themeSheetPromise;

async function loadTheme() {
  const moduleUrl = new URL(import.meta.url);
  const url = new URL("airgap-theme/theme.css", moduleUrl);
  url.search = moduleUrl.search;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Airgap theme stylesheet returned ${response.status}`);
  const css = await response.text();
  // Retarget the document rules to the panel, keeping the fixed grid and scan in its background layer.
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css
    .replace(/:root\b/g, ".inbox")
    .replace(/^html(?=\s*\{)/gm, ".inbox-scroll")
    .replace(/^body::before(?=\s*\{)/gm, ".inbox-background::before")
    .replace(/^body(?=\s*\{)/gm, ".inbox"));
  return sheet;
}

const AGE_LABELS = ["< 1 day", "< 1 week", "< 1 month", "< 3 months", "< 1 year", "older"];
const ACT = [
  ["opened", "Opened", "--teal"],
  ["commented", "Comments", "--amber"],
  ["reviewed", "Reviews", "--violet"],
  ["closed", "Closed or merged", "--blue"],
];
const REVIEW = {
  approved: ["approved", "--ok"],
  changes_requested: ["requested changes", "--attention"],
  commented: ["reviewed", "--faint"],
  dismissed: ["review dismissed", "--faint"],
};
const SYNC = {
  ok: ["live", "ok"],
  syncing: ["syncing", "warn"],
  pending: ["starting", "warn"],
  failed: ["sync failed", "bad"],
  lost: ["app uninstalled or suspended", "bad"],
};
const CI = {
  failing: ["Failing", "bad"],
  running: ["Running", "warn"],
  passing: ["Passing", "ok"],
  no_ci: ["No CI", "unk"],
  cancelled: ["Cancelled", "unk"],
  action_required: ["Action required", "warn"],
};
const THEME_KEY = "github-inbox-theme";
// The Airgap Theme toggle's cycle, names and labels; the first mode is the first-visit default.
const THEMES = ["dark", "light", "default"];
const THEME_NAMES = { dark: "dark", light: "light", default: "Home Assistant default" };
const THEME_LABELS = { dark: "Dark theme", light: "Light theme", default: "HA default" };
const nextTheme = (mode) => THEMES[(THEMES.indexOf(mode) + 1) % THEMES.length];

const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const cv = (name) => `var(${name})`;
const short = (repo) => String(repo).split("/").pop();
const githubLink = (url) => /^https:\/\/github\.com\/[A-Za-z0-9_.\/-]+(?:#[A-Za-z0-9_.-]+)?$/.test(String(url || "")) ? String(url) : "";

function ago(iso, now = Date.now()) {
  const t = Date.parse(iso);
  if (!t) return "never";
  const s = Math.max(0, (now - t) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 60) return `${Math.floor(s / 86400)} d ago`;
  return `${Math.floor(s / (86400 * 30))} mo ago`;
}
function span(iso, now = Date.now()) {
  const t = Date.parse(iso);
  if (!t) return "-";
  const d = Math.floor((now - t) / 86400000);
  return d < 1 ? "today" : d < 365 ? `${d} d` : `${(d / 365).toFixed(1)} y`;
}
const when = (iso) => {
  const t = Date.parse(iso);
  return t ? new Date(t).toLocaleString() : "";
};

// Glyphs: drawn here, 16 px, colour from the caller.
const svg = (body, color = "currentColor", size = 16) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 16 16" aria-hidden="true" style="color:${color};flex:none;display:block">${body}</svg>`;
const G = {
  issue: (c) => svg(`<circle cx="8" cy="8" r="6.2" style="fill:none;stroke:currentColor;stroke-width:1.6"/><circle cx="8" cy="8" r="1.7" style="fill:currentColor"/>`, c),
  pr: (c, draft = false) =>
    svg(
      `<circle cx="4" cy="3.5" r="1.8" style="fill:none;stroke:currentColor;stroke-width:1.5"/><circle cx="4" cy="12.5" r="1.8" style="fill:none;stroke:currentColor;stroke-width:1.5"/>` +
        `<circle cx="12" cy="12.5" r="1.8" style="fill:none;stroke:currentColor;stroke-width:1.5"/><path d="M4 5.3v5.4" style="fill:none;stroke:currentColor;stroke-width:1.5"/>` +
        `<path d="M12 10.7V6.5a2 2 0 0 0-2-2H7.2" style="fill:none;stroke:currentColor;stroke-width:1.5${draft ? ";stroke-dasharray:1.6 1.6" : ""}"/>` +
        `<path d="M8.6 2.9 7 4.5l1.6 1.6" style="fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round"/>`,
      c,
    ),
  comment: (c) => svg(`<path d="M2.5 3.5h11v7h-6l-3 2.6v-2.6h-2z" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-linejoin:round"/>`, c),
  review: (c) => svg(`<path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8s-2.4 4.5-6.5 4.5S1.5 8 1.5 8z" style="fill:none;stroke:currentColor;stroke-width:1.4"/><circle cx="8" cy="8" r="2" style="fill:currentColor"/>`, c),
  closed: (c) => svg(`<circle cx="8" cy="8" r="6.2" style="fill:none;stroke:currentColor;stroke-width:1.6"/><path d="M5.3 8.2l1.8 1.8 3.6-3.8" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"/>`, c),
  merged: (c) => svg(`<circle cx="4" cy="3.5" r="1.8" style="fill:none;stroke:currentColor;stroke-width:1.5"/><circle cx="4" cy="12.5" r="1.8" style="fill:none;stroke:currentColor;stroke-width:1.5"/><circle cx="12" cy="8" r="1.8" style="fill:none;stroke:currentColor;stroke-width:1.5"/><path d="M4 5.3v5.4M4 5.3c0 2.2 2.4 2.7 6.2 2.7" style="fill:none;stroke:currentColor;stroke-width:1.5"/>`, c),
  caret: () => svg(`<path d="M6 4l4 4-4 4" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"/>`, "currentColor", 12),
  clock: (c) => svg(`<circle cx="8" cy="8" r="6.2" style="fill:none;stroke:currentColor;stroke-width:1.5"/><path d="M8 4.5V8l2.4 1.6" style="fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round"/>`, c),
  pulse: (c) => svg(`<path d="M1.5 8.5h3l1.6-4 3 8 1.8-5h3.6" style="fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round"/>`, c),
  repo: (c) => svg(`<path d="M3.5 2.5h8.5v9.5H5a1.5 1.5 0 0 0-1.5 1.5zM3.5 13.5A1.5 1.5 0 0 1 5 12h7v1.5H5" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-linejoin:round"/>`, c),
};

// The brand mark: an inbox tray with an issue ring and a pull request dropping in.
const LOGO = `<svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
<path d="M4 18 7.5 7.5h17L28 18v7.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" style="fill:var(--track);stroke:var(--dim);stroke-width:1.6;stroke-linejoin:round"/>
<path d="M4 18h6.5l1.5 3h8l1.5-3H28" style="fill:none;stroke:var(--dim);stroke-width:1.6;stroke-linejoin:round"/>
<circle cx="12" cy="12.6" r="3.2" style="fill:none;stroke:var(--cyan);stroke-width:1.8"/><circle cx="12" cy="12.6" r="1" style="fill:var(--cyan)"/>
<path d="M20 9.2v6.4M20 9.2c0-1 .8-1.6 1.8-1.6" style="fill:none;stroke:var(--amber);stroke-width:1.8;stroke-linecap:round"/></svg>`;

function glyph(item) {
  if (item.kind === "pr") return item.draft ? G.pr(cv("--faint"), true) : G.pr(cv("--amber"));
  return G.issue(cv("--cyan"));
}
// Whether a login is one of yours for an item's account; GitHub logins are case-insensitive.
function isMe(i) {
  const me = (i.me && i.me.length ? i.me : [i.account || ""]).map((l) => String(l).toLowerCase());
  return (login) => me.includes(String(login || "").toLowerCase());
}
function avatar(login, bot, me) {
  const name = String(login || "?").replace(/\[bot\]$/, "");
  const ini = name.split(/[-_ .]/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "?";
  return `<span class="av${bot ? " bot" : ""}${me ? " me" : ""}" data-tip="${esc(login)}${bot ? " (bot)" : ""}">${esc(ini.slice(0, 2))}</span>`;
}
function labelChips(labels) {
  return (labels || [])
    .map((l) => `<span class="badge unk" data-tip="label ${esc(l.name)}"><span class="dot" style="background:#${esc(l.color)}"></span>${esc(l.name)}</span>`)
    .join("");
}
function ring(part, whole) {
  const r = 26, c = 2 * Math.PI * r;
  const pct = whole > 0 ? part / whole : null;
  const arc = pct === null ? 0 : c * Math.min(1, Math.max(0, pct));
  const text = pct === null ? "-" : `${Math.round(pct * 100)}%`;
  const arcEl = arc === 0 ? "" : `<circle class="arc warn" cx="34" cy="34" r="${r}" stroke-linecap="round" stroke-dasharray="${arc.toFixed(2)} ${c.toFixed(2)}"/>`;
  return `<svg class="ring" width="68" height="68" viewBox="0 0 68 68" role="img" aria-label="${part} of ${whole}">
<circle class="track" cx="34" cy="34" r="${r}"/>${arcEl}
<text x="34" y="38.5" text-anchor="middle" style="fill:var(--text);font-size:13px;font-weight:600">${text}</text></svg>`;
}

class GitHubInboxPanel extends HTMLElement {
  constructor() {
    super();
    this._snap = null;
    this._filter = "all";
    this._repo = "";
    this._query = "";
    this._sort = "updated";
    this._open = new Set();
    this._openEntries = new Set();
    this._details = new Map();
    this._loading = new Set();
    this._error = "";
    let theme = null;
    try {
      theme = localStorage.getItem(THEME_KEY);
    } catch (_e) {
      /* storage blocked: default */
    }
    this._theme = THEMES.includes(theme) ? theme : THEMES[0];
    try {
      this._deepLink = new URLSearchParams(window.location.search).get("item");
    } catch (_e) {
      this._deepLink = null;
    }
    this.attachShadow({ mode: "open" });
    this._skeleton();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (this._menu) this._menu.hass = hass;
    if (this._surface) this._renderScheme();
    if (first && this.isConnected) this._subscribe();
  }
  get hass() {
    return this._hass;
  }
  set narrow(value) {
    this._narrow = !!value;
    if (this._menu) {
      this._menu.narrow = this._narrow;
      this._menu.style.display = this._narrow ? "" : "none";
    }
  }
  set panel(_value) {}

  connectedCallback() {
    if (this._hass && !this._unsub) this._subscribe();
    this._ticker = setInterval(() => { this._renderStatus(); this._renderCI(); }, 30000);
  }
  disconnectedCallback() {
    clearInterval(this._ticker);
    if (this._unsub) {
      this._unsub.then((stop) => stop()).catch(() => {});
      this._unsub = null;
    }
  }

  _subscribe() {
    this._unsub = this._hass.connection.subscribeMessage((msg) => this._onSnapshot(msg.snapshot), {
      type: "github_inbox/subscribe",
    });
    this._unsub.catch((err) => {
      this._unsub = null;
      this._error = err && err.message ? err.message : String(err);
      this._render();
    });
  }

  _skeleton() {
    const root = this.shadowRoot;
    root.adoptedStyleSheets = [layoutSheet];
    themeSheetPromise ??= loadTheme().catch((error) => {
      themeSheetPromise = undefined;
      console.error(error);
    });
    themeSheetPromise.then((sheet) => {
      if (sheet) root.adoptedStyleSheets = [sheet, layoutSheet];
    });
    root.innerHTML = `<div class="inbox" data-theme="${this._theme}">
<div class="inbox-background" aria-hidden="true"><div class="scan"></div></div>
<div class="inbox-scroll"><main class="wrap">
<header class="header top"><span id="menu"></span><div class="logo">${LOGO}<div><h1>GitHub Inbox</h1><p class="lede">Issues, pull requests and CI across your repositories</p></div></div>
<div class="btns actions"><button class="primary" data-act="sync" data-tip="Read every open item from GitHub again">Sync now</button>
<button data-act="seen-all">Mark all seen</button><button class="ghost" data-act="theme" id="theme">Light theme</button></div></header>
<div class="card row statusline" role="status"><h2><i></i>Connection and freshness</h2><div class="row status" id="status"></div></div>
<section class="tiles" id="tiles"></section>
<section class="card wide" id="ci"><h2><i></i>GitHub Actions CI</h2><div id="ci-content"></div></section>
<section class="inbox-charts" id="charts"></section>
<section class="card wide" id="listcard"><h2><i></i><span>Open issues and pull requests</span><small class="r" id="count"></small></h2>
<div class="row toolbar"><div class="chips" id="seg"></div>
<select id="repo" aria-label="Repository"></select>
<input id="q" type="search" placeholder="Filter by title, number, author or label" aria-label="Filter">
<select id="sort" aria-label="Sort"><option value="updated">Recently updated</option><option value="created">Newest</option><option value="oldest">Oldest</option><option value="repo">Repository</option></select></div>
<div id="list"></div></section>
<section class="card wide" id="recent"></section>
</main><div class="toast tip" id="tip" hidden></div></div></div>`;
    this._surface = root.querySelector(".inbox");
    this._tip = root.getElementById("tip");
    const menu = document.createElement("ha-menu-button");
    menu.style.display = "none";
    root.getElementById("menu").appendChild(menu);
    this._menu = menu;
    root.getElementById("q").addEventListener("input", (e) => {
      this._query = e.target.value.trim().toLowerCase();
      this._renderList();
    });
    root.getElementById("repo").addEventListener("change", (e) => {
      this._repo = e.target.value;
      this._renderCharts();
      this._renderList();
    });
    root.getElementById("sort").addEventListener("change", (e) => {
      this._sort = e.target.value;
      this._renderList();
    });
    root.addEventListener("click", (e) => this._onClick(e));
    root.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-act][tabindex]")) {
        e.preventDefault();
        this._onClick(e);
      }
    });
    root.addEventListener("pointerover", (e) => this._showTip(e));
    root.addEventListener("pointermove", (e) => this._moveTip(e));
    root.addEventListener("pointerout", (e) => {
      if (e.target.closest && e.target.closest("[data-tip]")) this._tip.hidden = true;
    });
    this._renderTheme();
  }

  _showTip(e) {
    const el = e.target.closest && e.target.closest("[data-tip]");
    if (!el) return;
    this._tip.textContent = el.getAttribute("data-tip");
    this._tip.hidden = false;
    this._moveTip(e);
  }
  _moveTip(e) {
    if (this._tip.hidden) return;
    const pad = 14, w = this._tip.offsetWidth, h = this._tip.offsetHeight;
    let x = e.clientX + pad, y = e.clientY + pad;
    if (x + w > window.innerWidth - 8) x = e.clientX - w - pad;
    if (y + h > window.innerHeight - 8) y = e.clientY - h - pad;
    this._tip.style.left = `${Math.max(8, x)}px`;
    this._tip.style.top = `${Math.max(8, y)}px`;
  }

  _onSnapshot(snap) {
    const before = new Map((this._snap ? this._snap.items : []).map((i) => [i.key, i.rev]));
    this._snap = snap;
    this._error = "";
    for (const key of [...this._open]) {
      const item = snap.items.find((i) => i.key === key);
      if (!item) {
        this._open.delete(key);
        this._details.delete(key);
      } else if (before.get(key) !== item.rev) {
        this._fetch(key, false);
      }
    }
    if (this._deepLink && snap.items.some((i) => i.key === this._deepLink)) {
      const key = this._deepLink;
      this._deepLink = null;
      this._toggle(key, true);
      requestAnimationFrame(() => {
        const el = this.shadowRoot.querySelector(`.item[data-key="${CSS.escape(key)}"]`);
        if (el) el.scrollIntoView({ block: "start", behavior: "smooth" });
      });
    }
    this._render();
  }

  _render() {
    this._renderStatus();
    this._renderTiles();
    this._renderCI();
    this._renderCharts();
    this._renderToolbar();
    this._renderList();
    this._renderRecent();
  }

  _renderTheme() {
    const next = nextTheme(this._theme);
    const button = this.shadowRoot.getElementById("theme");
    this._surface.setAttribute("data-theme", this._theme);
    button.textContent = THEME_LABELS[next];
    button.title = `Switch to the ${THEME_NAMES[next]} theme`;
    button.setAttribute("aria-label", `Theme: ${THEME_NAMES[this._theme]}. Switch to the ${THEME_NAMES[next]} theme`);
    button.dataset.themeNext = next;
    this._renderScheme();
  }

  // The default mode paints with the HA variables the panel inherits; HA's dark flag picks the native controls' scheme.
  _renderScheme() {
    const dark = this._hass && this._hass.themes ? this._hass.themes.darkMode : undefined;
    this._surface.style.colorScheme = this._theme === "default" && dark !== undefined ? (dark ? "dark" : "light") : "";
  }

  _renderStatus() {
    const el = this.shadowRoot.getElementById("status");
    if (!el) return;
    if (this._error) {
      el.innerHTML = `<span class="pill bad"><span class="dot bad"></span>${esc(this._error)}</span>${this._snap ? '<span class="small t-warn">Last snapshot retained; data may be stale</span>' : '<span class="small dim">Inbox unavailable</span>'}`;
      return;
    }
    const snap = this._snap;
    if (!snap) {
      el.innerHTML = `<span class="pill warn"><span class="dot warn"></span>connecting</span>`;
      return;
    }
    el.innerHTML = snap.sync
      .map((s) => {
        const [word, tone] = SYNC[s.state] || [s.state, "warn"];
        const delivery = s.last_delivery ? "unk" : "warn";
        const tip = [
          `${s.account}: ${word}`,
          s.error ? `error: ${s.error}` : "",
          `last delivery: ${s.last_delivery ? when(s.last_delivery) : "none yet"}`,
          `last sync: ${s.last_sync ? when(s.last_sync) : "none yet"}`,
        ].filter(Boolean).join("\n");
        return `<span class="pill ${tone}" data-tip="${esc(tip)}">${tone === "ok" ? '<i class="live"></i>' : `<span class="dot ${tone}"></span>`}${esc(s.account)} ${esc(word)}</span>
<span class="pill ${delivery}" data-tip="${esc(tip)}">${G.pulse(s.last_delivery ? cv("--dim") : cv("--attention"))}delivery ${esc(ago(s.last_delivery))}</span>`;
      })
      .join("");
  }

  _renderTiles() {
    const el = this.shadowRoot.getElementById("tiles");
    const snap = this._snap;
    if (!snap) {
      const state = this._error ? "Unavailable" : "Connecting";
      el.innerHTML = ["Open issues", "Open pull requests", "Unseen", "Waiting on you"]
        .map((label) => `<div class="tile stat"><div class="txt"><h3>${label}</h3><div class="v">—</div><div class="l">${state}</div></div></div>`).join("");
      return;
    }
    const t = snap.totals;
    const open = t.issues + t.prs;
    const days = snap.days.slice(-14);
    const max = Math.max(1, ...days.map((d) => d.opened + d.commented + d.reviewed + d.closed));
    const spark = `<span style="display:flex;align-items:flex-end;gap:2px;height:26px;margin-top:3px">${days
      .map((d) => {
        const n = d.opened + d.commented + d.reviewed + d.closed;
        return `<i class="${n ? "f-warn" : ""}" data-tip="${esc(d.date)}: ${n}" style="flex:1;height:${Math.max(2, (26 * n) / max)}px;${n ? "" : "background:var(--track)"}"></i>`;
      })
      .join("")}</span>`;
    const oldest = snap.oldest;
    const tile = (icon, k, v, sub, extra = "", act = "") => {
      const tag = act ? "button" : "div";
      return `<${tag} class="tile stat"${act}${act ? ' type="button"' : ""}><span class="ico">${icon}</span><span class="txt"><strong class="tile-label">${k}</strong><span class="v">${v}</span>${sub ? `<span class="l">${sub}</span>` : ""}${extra}</span></${tag}>`;
    };
    const btn = (act, tip, more = "") => ` data-act="${act}" aria-label="${esc(tip)}" data-tip="${esc(tip)}"${more}`;
    const show = (filter, what) => btn("show", `Show ${what} in the list`, ` data-filter="${filter}" aria-pressed="${this._filter === filter}"`);
    el.innerHTML = [
      tile(G.issue(cv("--cyan")), "Open issues", t.issues, `${esc(snap.by_repo.filter((r) => r.issues).length)} repositories`, "", show("issue", "open issues")),
      tile(G.pr(cv("--amber")), "Open pull requests", t.prs, t.drafts ? `${t.drafts} draft${t.drafts === 1 ? "" : "s"}` : "no drafts", "", show("pr", "open pull requests")),
      tile('<span class="dot warn"></span>', "Unseen", t.unseen, `of ${open} open`, "", show("unseen", "unseen items")),
      tile(G.comment(cv("--amber")), "Waiting on you", t.waiting, "last word from someone else", "", show("waiting", "items waiting on you")),
      tile(G.repo("var(--dim)"), "Repositories", t.repos, `with open items, of ${t.repos_installed} installed`, "", btn("by-repo", "List every open item by repository")),
      tile(G.clock("var(--dim)"), "Oldest open", oldest ? span(oldest.created_at) : "-", oldest ? esc(oldest.key.split("/").pop()) : "nothing open", "",
        oldest ? btn("goto", `Open ${oldest.key}`, ` data-key="${esc(oldest.key)}"`) : ""),
      tile(G.pulse(cv("--amber")), "Activity, 7 days", t.activity_7d, "", spark, btn("recent", "Go to recent activity")),
    ].join("");
  }

  _renderCI() {
    const el = this.shadowRoot.getElementById("ci-content");
    const snap = this._snap;
    if (!snap) { el.innerHTML = `<div class="empty">${this._error ? "CI status unavailable" : "Loading CI status"}</div>`; return; }
    const counts = snap.ci_totals || {};
    const tiles = ["failing", "running", "passing"]
      .map((state) => {
        const [label, tone] = CI[state];
        return `<div class="tile stat ${tone}"><span class="dot ${tone}"></span><div class="txt"><h3>${state === "failing" ? "Failing CI" : label}</h3><div class="v">${Number(counts[state] || 0)}</div></div></div>`;
      }).join("");
    const permissions = (snap.ci_permissions || []).map((p) => {
      const settings = githubLink(p.settings_url), installation = githubLink(p.installation_url);
      return `<div class="banner stale"><div>${esc(p.account)}: Open the ${settings ? `<a href="${esc(settings)}" target="_blank" rel="noopener noreferrer">GitHub App settings</a>` : "GitHub App settings"} and add Actions read under Repository permissions and tick Workflow run under Subscribe to events. Then open the ${installation ? `<a href="${esc(installation)}" target="_blank" rel="noopener noreferrer">installation</a>` : "installation"} and accept the new permission. Sync GitHub Inbox afterward.</div></div>`;
    }).join("");
    const rows = (snap.ci || []).map((r) => {
      const [label, tone] = CI[r.state] || [r.state, "warn"];
      const workflows = (r.workflows || []).map((w) => {
        const link = githubLink(w.html_url);
        const word = w.status === "completed" ? w.conclusion : w.status;
        const title = `${w.name} (${String(word || "unknown").replaceAll("_", " ")})`;
        return link ? `<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a>` : `<span>${esc(title)}</span>`;
      }).join("");
      return `<div class="ci-row"><span class="badge ${tone}">${esc(label)}</span><span class="repo-name">${esc(r.repo)}${r.unreadable ? ' <span class="small t-warn">(unreadable)</span>' : ""}</span><span class="ci-workflows">${workflows || `<span class="dim">No runs</span>`}</span><span class="dim small">${r.newest_at ? esc(ago(r.newest_at)) : "-"}</span></div>`;
    }).join("");
    el.innerHTML = `${permissions}<div class="ci-tiles">${tiles}</div>${rows || `<div class="dim small">No installed repositories.</div>`}`;
  }

  _markTiles() {
    for (const el of this.shadowRoot.querySelectorAll('.tile[data-act="show"]')) {
      el.setAttribute("aria-pressed", String(el.getAttribute("data-filter") === this._filter));
    }
  }

  // Tile and chart counts span every repository, so a jump to the list drops the repository and text filters.
  _reset(filter, sort = this._sort) {
    const root = this.shadowRoot;
    this._filter = filter;
    this._sort = sort;
    this._repo = "";
    this._query = "";
    root.getElementById("q").value = "";
    root.getElementById("sort").value = sort;
    this._markTiles();
    this._renderToolbar();
    this._renderCharts();
    this._renderList();
  }

  _scrollTo(el) {
    if (el) el.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  _renderCharts() {
    const el = this.shadowRoot.getElementById("charts");
    const snap = this._snap;
    if (!snap) {
      el.innerHTML = `<div class="card wide"><div class="empty">${this._error ? "Inbox charts unavailable" : "Loading the inbox"}</div></div>`;
      return;
    }
    if (!snap.sync.length) {
      el.innerHTML = `<div class="card wide"><div class="empty">${LOGO}<div>No GitHub Inbox is set up. Add it under Settings, Devices &amp; services.</div></div></div>`;
      return;
    }
    el.innerHTML = [this._chartRepos(), this._chartWaiting(), this._chartAges(), this._chartDays()].join("");
  }

  _chartRepos() {
    const rows = this._snap.by_repo;
    if (!rows.length) return `<div class="card"><h2><i></i>By repository</h2><div class="empty">Nothing open.</div></div>`;
    const top = rows.slice(0, 10);
    const max = Math.max(...top.map((r) => r.issues + r.prs + r.drafts));
    const bars = top
      .map((r) => {
        const total = r.issues + r.prs + r.drafts;
        const tip = `${r.repo}\n${r.issues} issues, ${r.prs} pull requests${r.drafts ? `, ${r.drafts} drafts` : ""}${r.unseen ? `\n${r.unseen} unseen` : ""}`;
        const seg = (n, cls) => n ? `<span style="flex:${n}"><b class="${cls}" style="width:100%"></b></span>` : "";
        return `<div class="brow${this._repo === r.repo ? " on" : ""}" data-act="repo" data-repo="${esc(r.repo)}" tabindex="0" data-tip="${esc(tip)}">
<span class="n">${esc(short(r.repo))}</span><div class="bar"><div class="seg" style="width:${(100 * total) / max}%">${seg(r.issues, "f-ok")}${seg(r.prs, "f-warn")}${seg(r.drafts, "f-unk")}</div></div>
<span class="t">${total}</span></div>`;
      })
      .join("");
    const more = rows.length > top.length ? `<div class="small dim" style="margin-top:6px">and ${rows.length - top.length} more repositories</div>` : "";
    const t = this._snap.totals;
    return `<div class="card"><h2><i></i>By repository <small class="r">select one to filter</small></h2><div class="bars">${bars}</div>${more}
<div class="legend inline chart-legend"><span><i class="sw f-ok"></i>Issues <b>${t.issues}</b></span><span><i class="sw f-warn"></i>Pull requests <b>${t.prs - t.drafts}</b></span><span><i class="sw f-unk"></i>Drafts <b>${t.drafts}</b></span></div></div>`;
  }

  _chartWaiting() {
    const items = this._snap.items.filter((i) => i.waiting);
    const open = this._snap.items.length;
    items.sort((a, b) => String(a.last_at).localeCompare(String(b.last_at)));
    const list = items
      .slice(0, 6)
      .map((i) => `<a data-act="goto" data-key="${esc(i.key)}" tabindex="0">${glyph(i)}<span class="tt">${esc(i.title)}</span><span class="dim small">${esc(ago(i.last_at))}</span></a>`)
      .join("");
    return `<div class="card"><h2><i></i>Waiting on you <small class="r">oldest first</small></h2><div class="split">${ring(items.length, open)}
<div class="wl">${list || `<span class="dim small">Every open item has your last word.</span>`}</div></div>
<div class="legend inline chart-legend"><span><i class="dot warn"></i>Last word from someone else <b>${items.length}</b> of ${open}</span></div></div>`;
  }

  _chartAges() {
    const ages = this._snap.ages;
    const max = Math.max(1, ...ages.map((a) => a.issues + a.prs));
    const cols = ages
      .map((a, i) => {
        const total = a.issues + a.prs;
        const h = (n) => `${(100 * n) / max}%`;
        const tip = `${AGE_LABELS[i]}: ${a.issues} issues, ${a.prs} pull requests`;
        return `<div class="col" data-tip="${esc(tip)}">${a.issues ? `<i class="f-ok" style="height:${h(a.issues)}"></i>` : ""}${a.prs ? `<i class="f-warn" style="height:${h(a.prs)}"></i>` : ""}
${total ? `<span class="tot" style="bottom:calc(${h(total)} + 3px)">${total}</span>` : ""}</div>`;
      })
      .join("");
    return `<div class="card"><h2><i></i>Age of open items <small class="r">since opened</small></h2><div class="cols">${cols}</div>
<div class="xl">${AGE_LABELS.map((l) => `<span>${l}</span>`).join("")}</div>
<div class="legend inline chart-legend"><span><i class="sw f-ok"></i>Issues</span><span><i class="sw f-warn"></i>Pull requests</span></div></div>`;
  }

  _chartDays() {
    const days = this._snap.days;
    const max = Math.max(1, ...days.map((d) => ACT.reduce((s, [k]) => s + d[k], 0)));
    const sums = Object.fromEntries(ACT.map(([k]) => [k, days.reduce((s, d) => s + d[k], 0)]));
    const cols = days
      .map((d) => {
        const total = ACT.reduce((s, [k]) => s + d[k], 0);
        const date = new Date(`${d.date}T12:00:00`);
        const tip = [date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }), ...ACT.map(([k, label]) => `${label}: ${d[k]}`)].join("\n");
        const segs = ACT.map(([k, , color]) => (d[k] ? `<i style="height:${(100 * d[k]) / max}%;background:var(${color})"></i>` : "")).join("");
        return `<div class="col" data-tip="${esc(tip)}">${segs}${total ? `<span class="tot" style="bottom:calc(${(100 * total) / max}% + 3px)">${total}</span>` : ""}</div>`;
      })
      .join("");
    const labels = days
      .map((d, i) => {
        const date = new Date(`${d.date}T12:00:00`);
        return `<span>${i % 2 === days.length % 2 ? "" : date.toLocaleDateString(undefined, { month: "numeric", day: "numeric" })}</span>`;
      })
      .join("");
    return `<div class="card"><h2><i></i>Activity <small class="r">last 14 days</small></h2><div class="cols days">${cols}</div><div class="xl days">${labels}</div>
<div class="legend inline chart-legend">${ACT.map(([k, label, color]) => `<span><i class="sw" style="background:var(${color})"></i>${label} <b>${sums[k]}</b></span>`).join("")}</div></div>`;
  }

  _renderToolbar() {
    const snap = this._snap;
    const seg = this.shadowRoot.getElementById("seg");
    const repoSel = this.shadowRoot.getElementById("repo");
    if (!snap) return;
    const t = snap.totals;
    const opts = [
      ["all", "All", t.issues + t.prs],
      ["issue", "Issues", t.issues],
      ["pr", "Pull requests", t.prs],
      ["unseen", "Unseen", t.unseen],
      ["waiting", "Waiting on you", t.waiting],
    ];
    seg.innerHTML = opts.map(([k, label, n]) => `<button data-act="filter" data-filter="${k}" aria-pressed="${this._filter === k}">${label}<b class="n">${n}</b></button>`).join("");
    const repos = [...new Set(snap.items.map((i) => i.repo))].sort();
    if (this._repo && !repos.includes(this._repo)) this._repo = "";
    repoSel.innerHTML = `<option value="">All repositories</option>${repos.map((r) => `<option value="${esc(r)}"${r === this._repo ? " selected" : ""}>${esc(r)}</option>`).join("")}`;
  }

  _visible() {
    const q = this._query;
    let items = this._snap.items.filter((i) => {
      if (this._repo && i.repo !== this._repo) return false;
      if (this._filter === "issue" && i.kind !== "issue") return false;
      if (this._filter === "pr" && i.kind !== "pr") return false;
      if (this._filter === "unseen" && !i.unseen) return false;
      if (this._filter === "waiting" && !i.waiting) return false;
      if (!q) return true;
      const hay = [i.title, `#${i.number}`, i.repo, i.author, ...(i.labels || []).map((l) => l.name)].join(" ").toLowerCase();
      return hay.includes(q);
    });
    const by = {
      updated: (a, b) => b.updated_at.localeCompare(a.updated_at),
      created: (a, b) => b.created_at.localeCompare(a.created_at),
      oldest: (a, b) => a.created_at.localeCompare(b.created_at),
      repo: (a, b) => a.repo.localeCompare(b.repo) || b.number - a.number,
    }[this._sort];
    return items.sort(by);
  }

  _renderList() {
    const el = this.shadowRoot.getElementById("list");
    const count = this.shadowRoot.getElementById("count");
    if (!this._snap) {
      el.innerHTML = `<div class="empty">${this._error ? "Inbox unavailable" : "Loading open items"}</div>`;
      return;
    }
    const items = this._visible();
    count.textContent = `${items.length} shown`;
    if (!items.length) {
      const none = this._snap.items.length
        ? "Nothing matches the filter."
        : `Nothing open across ${this._snap.totals.repos_installed} repositories.`;
      el.innerHTML = `<div class="empty block">${G.closed("var(--ok)")}<div>${none}</div></div>`;
      return;
    }
    el.innerHTML = items.map((i) => this._itemHtml(i)).join("");
  }

  _itemHtml(i) {
    const open = this._open.has(i.key);
    const mine = isMe(i);
    const pr = i.pr
      ? `<span data-tip="${esc(`${i.pr.head} into ${i.pr.base}\n${i.pr.changed_files} files changed`)}">+${i.pr.additions} −${i.pr.deletions}</span>`
      : "";
    const draft = i.draft ? '<span class="badge unk">draft</span>' : "";
    const fresh = i.unseen ? '<span class="badge warn">new</span>' : "";
    const review = i.last?.kind === "review" ? REVIEW[i.last.state] || ["reviewed"] : null;
    const reviewTone = review?.[1] === "--attention" ? ' class="t-warn"' : "";
    const last = i.last
      ? `<span>${avatar(i.last.author, false, mine(i.last.author))} <span${reviewTone}>${esc(review?.[0] || "commented")}</span> ${esc(ago(i.last.at))}</span>`
      : "";
    return `<div class="item${open ? " open" : ""}" data-key="${esc(i.key)}">
<div class="item-row" data-act="toggle" data-key="${esc(i.key)}" tabindex="0" role="button" aria-expanded="${open}">
<span class="caret">${G.caret()}</span><span class="gl" data-tip="${i.kind === "pr" ? (i.draft ? "draft pull request" : "pull request") : "issue"}">${glyph(i)}</span>
<div class="main"><div class="title">${esc(i.title)} <span class="num dim">#${i.number}</span></div>
<div class="meta dim"><span>${esc(short(i.repo))}</span><span>${avatar(i.author, i.author_bot, mine(i.author))} ${esc(i.author)} opened ${esc(ago(i.created_at))}</span>${last}${draft}</div>
${i.labels && i.labels.length ? `<div class="labels">${labelChips(i.labels)}</div>` : ""}</div>
<div class="side dim">${fresh}${pr}<span class="cm" data-tip="${i.comments} comments and reviews">${G.comment("var(--dim)")}${i.comments}</span></div></div>
${open ? `<div class="detail">${this._detailHtml(i, mine)}</div>` : ""}</div>`;
  }

  _detailHtml(i, mine) {
    const d = this._details.get(i.key);
    if (!d) return `<div class="ldg">${this._loading.has(i.key) ? "Loading" : "Not loaded"}</div>`;
    const seenAt = d.seen_at || "";
    const desc = `<div class="box desc"><div class="ehead">${avatar(d.author, d.author_bot, mine(d.author))}<span class="who">${esc(d.author)}</span><span class="what">opened this ${i.kind === "pr" ? "pull request" : "issue"}</span><span class="when" data-tip="${esc(when(d.created_at))}">${esc(ago(d.created_at))}</span></div>
<div class="ebody md">${d.body_html || `<p class="dim">No description.</p>`}</div></div>`;
    const entries = (d.timeline || [])
      .map((e) => {
        const link = githubLink(e.url);
        const isOpen = this._openEntries.has(e.id);
        const isNew = e.at > seenAt && !mine(e.author);
        let what = "commented";
        let mark = G.comment("var(--dim)");
        if (e.kind === "review") {
          const [word, color] = REVIEW[e.state] || ["reviewed", "--faint"];
          what = word;
          mark = `<span class="dot" style="background:var(${color})"></span>`;
        } else if (e.kind === "review_comment") {
          what = `on <span class="mono">${esc(e.path)}${e.line ? `:${e.line}` : ""}</span>`;
          mark = G.review("var(--dim)");
        }
        return `<div class="box entry${isOpen ? " open" : ""}" data-id="${esc(e.id)}">
<div class="ehead" data-act="entry" data-key="${esc(i.key)}" data-id="${esc(e.id)}" tabindex="0" role="button" aria-expanded="${isOpen}">${mark}${avatar(e.author, e.author_bot, mine(e.author))}<span class="who">${esc(e.author)}</span><span class="what">${e.kind === "review_comment" ? what : esc(what)}</span>
${isNew ? '<span class="badge warn">new</span>' : ""}<span class="pv">${esc(e.preview)}</span><span class="when" data-tip="${esc(when(e.at))}">${esc(ago(e.at))}</span></div>
<div class="ebody md">${e.body_html || `<p class="dim">No text.</p>`}${link ? `<p class="small"><a href="${esc(link)}" target="_blank" rel="noopener noreferrer">Open this on GitHub</a></p>` : ""}</div></div>`;
      })
      .join("");
    const n = (d.timeline || []).length;
    const link = githubLink(i.url);
    return `${desc}${entries || `<div class="ldg">No comments.</div>`}
<div class="btns dactions">${n ? `<button data-act="expand" data-key="${esc(i.key)}">Expand all ${n}</button><button data-act="collapse" data-key="${esc(i.key)}">Collapse all</button>` : ""}
${link ? `<a class="btn" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Open on GitHub</a>` : ""}</div>`;
  }

  _renderRecent() {
    const el = this.shadowRoot.getElementById("recent");
    const snap = this._snap;
    if (!snap || !snap.sync.length) {
      el.hidden = true;
      return;
    }
    el.hidden = false;
    const icon = (a) =>
      ({
        opened: a.kind === "pr" ? G.pr(cv("--teal")) : G.issue(cv("--teal")),
        reopened: a.kind === "pr" ? G.pr(cv("--teal")) : G.issue(cv("--teal")),
        commented: G.comment(cv("--amber")),
        reviewed: G.review(cv(REVIEW[a.state]?.[1] === "--attention" ? "--attention" : "--violet")),
        closed: G.closed(cv("--blue")),
        merged: G.merged(cv("--blue")),
      })[a.type] || G.pulse("var(--dim)");
    const verb = (a) =>
      a.type === "reviewed" ? (REVIEW[a.state] || ["reviewed"])[0] : a.type === "opened" || a.type === "reopened" ? `${a.type} ${a.kind === "pr" ? "pull request" : "issue"}` : a.type;
    const rows = snap.recent
      .map(
        (a) => `<div class="fe" data-act="goto" data-key="${esc(a.key)}" tabindex="0" data-tip="${esc(a.preview || a.title)}">${icon(a)}
<span class="tx"><b>${esc(a.actor)}</b> ${esc(verb(a))} <span class="dim">${esc(short(a.repo))}#${a.number}</span> ${esc(a.title)}</span><span class="dim small" data-tip="${esc(when(a.at))}">${esc(ago(a.at))}</span></div>`,
      )
      .join("");
    el.innerHTML = `<h2><i></i>Recent activity <small class="r">newest first</small></h2><div class="feed">${rows || `<div class="empty">No activity yet. It appears as GitHub delivers it.</div>`}</div>`;
  }

  async _fetch(key, markSeen) {
    this._loading.add(key);
    try {
      const detail = await this._hass.callWS({ type: "github_inbox/item", key });
      this._details.set(key, detail);
    } catch (_err) {
      this._details.delete(key);
    } finally {
      this._loading.delete(key);
    }
    this._renderItem(key);
    if (markSeen) {
      this._hass.callWS({ type: "github_inbox/mark_seen", keys: [key] }).catch(() => {});
    }
  }

  _renderItem(key) {
    const el = this.shadowRoot.querySelector(`.item[data-key="${CSS.escape(key)}"]`);
    const item = this._snap && this._snap.items.find((i) => i.key === key);
    if (!el || !item) return;
    const tpl = document.createElement("template");
    tpl.innerHTML = this._itemHtml(item);
    el.replaceWith(tpl.content.firstElementChild);
  }

  _toggle(key, force) {
    const open = force === undefined ? !this._open.has(key) : force;
    if (open) {
      this._open.add(key);
      this._fetch(key, true);
    } else {
      this._open.delete(key);
    }
    this._renderItem(key);
  }

  _onClick(e) {
    const el = e.target.closest("[data-act]");
    if (!el || (e.target.closest("a[href]") && !el.matches("a[data-act]"))) return;
    const act = el.getAttribute("data-act");
    const key = el.getAttribute("data-key");
    if (act === "toggle") this._toggle(key);
    else if (act === "entry") {
      const id = el.getAttribute("data-id");
      if (this._openEntries.has(id)) this._openEntries.delete(id);
      else this._openEntries.add(id);
      const box = el.closest(".entry");
      box.classList.toggle("open", this._openEntries.has(id));
      el.setAttribute("aria-expanded", String(this._openEntries.has(id)));
    } else if (act === "expand" || act === "collapse") {
      const d = this._details.get(key);
      for (const entry of (d && d.timeline) || []) {
        if (act === "expand") this._openEntries.add(entry.id);
        else this._openEntries.delete(entry.id);
      }
      this._renderItem(key);
    } else if (act === "filter") {
      this._filter = el.getAttribute("data-filter");
      this._markTiles();
      this._renderToolbar();
      this._renderList();
    } else if (act === "show") {
      const filter = el.getAttribute("data-filter");
      this._reset(this._filter === filter ? "all" : filter);
      this._scrollTo(this.shadowRoot.getElementById("listcard"));
    } else if (act === "by-repo") {
      this._reset("all", "repo");
      this._scrollTo(this.shadowRoot.getElementById("listcard"));
    } else if (act === "recent") {
      this._scrollTo(this.shadowRoot.getElementById("recent"));
    } else if (act === "repo") {
      const repo = el.getAttribute("data-repo");
      this._repo = this._repo === repo ? "" : repo;
      this._renderCharts();
      this._renderToolbar();
      this._renderList();
    } else if (act === "goto") {
      this._reset("all");
      this._toggle(key, true);
      this._scrollTo(this.shadowRoot.querySelector(`.item[data-key="${CSS.escape(key)}"]`));
    } else if (act === "sync") {
      this._hass.callWS({ type: "github_inbox/resync" }).catch(() => {});
    } else if (act === "seen-all") {
      this._hass.callWS({ type: "github_inbox/mark_seen", all: true }).catch(() => {});
    } else if (act === "theme") {
      this._theme = nextTheme(this._theme);
      try {
        localStorage.setItem(THEME_KEY, this._theme);
      } catch (_e) {
        /* storage blocked: the choice lasts this visit */
      }
      this._renderTheme();
    }
  }
}

if (!customElements.get("github-inbox-panel")) {
  customElements.define("github-inbox-panel", GitHubInboxPanel);
}
