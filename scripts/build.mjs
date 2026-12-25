// Generates every SVG in assets/. Run: GITHUB_TOKEN=$(gh auth token) node scripts/build.mjs
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const USER = "Khushal-ag";
const W = 840;
const here = new URL("./", import.meta.url);
const out = new URL("../assets/", here);

/* ---------- edit your details here ---------- */
const me = {
  status: "Open to full-time, contract and freelance work",
  name: ["Khushal", "Agarwal"],
  role: "Full-Stack Software Engineer",
  code: [
    ["role", '"Full-Stack Engineer"'],
    ["now", '"Kreeda Labs"'],
    ["stack", '"TypeScript · Go"'],
    ["focus", '"Search · AI"'],
    ["base", '"Pune, India"'],
    ["fuel", '"coffee"'],
  ],
};
const marquee = [
  "typescript react nextjs nodejs go nestjs hono expo tailwind graphql rust dotnet",
  "postgresql redis mongodb drizzle docker aws actions openai huggingface solidity solana stripe",
].map((row) => row.split(" "));
const buttons = ["globe", "file", "linkedin", "x", "mail"];
const profiles = ["leetcode", "gfg", "codeforces", "codechef", "hackerrank", "devto", "instagram"];
const projects = [
  { id: "vyloo", name: "Vyloo", tech: ["nextjs", "hono", "mongodb", "aws"] },
  { id: "billbook", name: "BillBook", tech: ["nextjs", "express", "postgresql", "aws"] },
  { id: "git-control", name: "GitControl", tech: ["nextjs", "typescript", "tailwind"] },
  { id: "mera-coach", name: "Mera Coach", tech: ["expo", "nextjs", "dotnet", "razorpay"] },
];
// Icons without an entry are black or white logos and take the theme's text color.
const brand = {
  typescript: "#3178c6", react: "#22b8dc", nodejs: "#5fa04e", go: "#00add8", nestjs: "#e0234e", hono: "#ff5b11",
  tailwind: "#06b6d4", graphql: "#e10098", dotnet: "#7b5cf0", postgresql: "#5a8fd0", redis: "#ff4438",
  mongodb: "#47a248", drizzle: "#8fb800", docker: "#2496ed", aws: "#ff9900", actions: "#2088ff",
  huggingface: "#f5a800", rust: "#d9673a", solana: "#9945ff", stripe: "#7a73ff", razorpay: "#2f83f7",
  leetcode: "#ffa116", gfg: "#35a853", codeforces: "#3b9be0", codechef: "#b98a68", hackerrank: "#00c853",
  instagram: "#ff3d6e",
};
// Markup, scripts and notebooks drown out the languages that matter.
const hiddenLanguages = new Set(["HTML", "CSS", "SCSS", "EJS", "Shell", "Makefile", "Jupyter Notebook"]);

const themes = {
  dark: {
    bg: "#0f0f10", panel: "#1c1c1f", border: "#2e2e33", grid: "#ffffff0d",
    text: "#ededed", muted: "#a9a9ad", accent: "#3ecf8e", accent2: "#2dd4e6",
    keyword: "#c678dd", string: "#98c379", glow: 0.2,
    levels: ["#232327", "#1d5c43", "#2a9468", "#3ecf8e", "#2dd4e6"],
  },
  light: {
    bg: "#f7f7f8", panel: "#ffffff", border: "#d9dadd", grid: "#0000000e",
    text: "#18181b", muted: "#55555c", accent: "#0a7a52", accent2: "#0b8aa6",
    keyword: "#8e2fc0", string: "#3d7a1c", glow: 0.13,
    levels: ["#e4e6e9", "#a9dcc6", "#5dbd95", "#1b9467", "#0b8aa6"],
  },
};

/* ---------- helpers ---------- */
const icons = JSON.parse(readFileSync(new URL("icons.json", here)));
const font = (file) => readFileSync(new URL(`fonts/${file}`, here)).toString("base64");
const face = (name, file) =>
  `@font-face{font-family:${name};font-weight:100 900;src:url(data:font/woff2;base64,${font(file)})}`;
const SANS = face("Geist", "geist-latin.woff2");
const MONO = face("GeistMono", "geist-mono-latin.woff2");
const BASE = `text{font-family:Geist,system-ui,sans-serif}.m{font-family:GeistMono,ui-monospace,Menlo,Consolas,monospace}`;
// Animations only ever run on top of a complete, readable still frame.
const STILL = `@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const n = (x) => +x.toFixed(1);
const icon = (key, x, y, size, color) =>
  `<svg x="${n(x)}" y="${n(y)}" width="${size}" height="${size}" viewBox="${icons[key].viewBox}" fill="${color}">${icons[key].body}</svg>`;
const logo = (key, x, y, size, t) => icon(key, x, y, size, brand[key] ?? t.text);
const shade = (hex, by) =>
  "#" + hex.slice(1).match(/../g).map((c) => Math.round(parseInt(c, 16) * by).toString(16).padStart(2, "0")).join("");
const svg = (w, h, title, css, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${esc(title)}</title><style>${css}${STILL}</style>${body}</svg>\n`;
const gradient = (t) =>
  `<linearGradient id="g"><stop stop-color="${t.accent}"/><stop offset="1" stop-color="${t.accent2}"/></linearGradient>`;
const card = (t, h) =>
  `<defs>${gradient(t)}<clipPath id="card"><rect width="${W}" height="${h}" rx="18"/></clipPath>
<pattern id="grid" width="42" height="42" patternUnits="userSpaceOnUse"><path d="M42 0H0V42" fill="none" stroke="${t.grid}"/></pattern>
<radialGradient id="a"><stop stop-color="${t.accent}" stop-opacity="${t.glow}"/><stop offset="1" stop-color="${t.accent}" stop-opacity="0"/></radialGradient>
<radialGradient id="b"><stop stop-color="${t.accent2}" stop-opacity="${t.glow}"/><stop offset="1" stop-color="${t.accent2}" stop-opacity="0"/></radialGradient></defs>
<g clip-path="url(#card)"><rect width="${W}" height="${h}" fill="${t.bg}"/><rect width="${W}" height="${h}" fill="url(#grid)"/><circle cx="90" cy="30" r="330" fill="url(#a)"/><circle cx="780" cy="${h}" r="330" fill="url(#b)"/></g>
<rect x=".5" y=".5" width="${W - 1}" height="${h - 1}" rx="18" fill="none" stroke="${t.border}"/>`;

/* ---------- cards ---------- */
function hero(t) {
  const H = 400, wx = 446, wy = 62, ww = 358, wh = 278, lh = 27;
  const lines = [
    `<tspan fill="${t.keyword}">const</tspan> <tspan fill="${t.accent}">dev</tspan> <tspan fill="${t.keyword}">=</tspan> {`,
    ...me.code.map(([k, v]) => `  ${k}: <tspan fill="${t.string}">${esc(v)}</tspan>,`),
    `};`,
  ];
  const line = (l, i, attrs) =>
    `<text ${attrs} x="${wx + 22}" y="${wy + 66 + i * lh}" font-size="16.5" fill="${t.text}" xml:space="preserve">${l}</text>`;
  // Faint copy under the typed one, so viewers that freeze animation still show the code.
  const code = lines.map((l, i) =>
    line(l, i, `class="m" opacity=".3"`) + line(l, i, `class="m type" style="animation-delay:${n(0.5 + i * 0.45)}s"`)).join("\n");
  const css = `${SANS}${MONO}${BASE}
.type{animation:type .45s steps(24) both}@keyframes type{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.ping{transform-box:fill-box;transform-origin:center;animation:ping 1.8s ease-out infinite}@keyframes ping{from{opacity:.6}to{transform:scale(2.6);opacity:0}}
.caret{animation:blink 1.1s steps(1) infinite}@keyframes blink{50%{opacity:0}}
.float{animation:float 7s ease-in-out infinite}@keyframes float{50%{transform:translateY(-7px)}}`;
  return svg(W, H, `${me.name.join(" ")}, ${me.role}. ${me.status}.`, css, `${card(t, H)}
<circle class="ping" cx="47" cy="85" r="5" fill="${t.accent}"/><circle cx="47" cy="85" r="5" fill="${t.accent}"/>
<text class="m" x="64" y="90" font-size="18" fill="${t.muted}">Open to work</text>
<text x="36" y="186" font-size="92" font-weight="700" letter-spacing="-4.5" fill="${t.text}">${me.name[0]}</text>
<text x="36" y="274" font-size="92" font-weight="700" letter-spacing="-4.5" fill="url(#g)">${me.name[1]}</text>
<text x="40" y="326" font-size="25" fill="${t.muted}">${me.role}</text>
<g class="float"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="12" fill="${t.panel}" stroke="${t.border}"/>
<path d="M${wx} ${wy + 38}h${ww}" stroke="${t.border}"/>
${["#ff5f57", "#febc2e", "#28c840"].map((c, i) => `<circle cx="${wx + 22 + i * 18}" cy="${wy + 19}" r="5.5" fill="${c}"/>`).join("")}
<text class="m" x="${wx + 80}" y="${wy + 24}" font-size="14" fill="${t.muted}">intro.ts</text>
${code}<rect class="caret" x="${wx + 46}" y="${wy + 51 + (lines.length - 1) * lh}" width="9" height="19" fill="${t.accent}"/></g>`);
}

function stack(t) {
  const h = 56, gap = 14, H = h * 2 + gap + 4;
  const rows = marquee.map((keys, r) => {
    let x = 0;
    const pills = keys.map((k) => {
      const { label } = icons[k];
      const w = 66 + label.length * 13.2 + 20, at = x;
      x += w + gap;
      return `<g transform="translate(${n(at)} 0)"><rect width="${n(w)}" height="${h}" rx="${h / 2}" fill="${t.panel}" stroke="${t.border}"/>${logo(k, 24, 15, 26, t)}<text class="m" x="62" y="36" font-size="22" fill="${t.text}">${esc(label)}</text></g>`;
    }).join("");
    return { width: n(x), body: `<g transform="translate(0 ${2 + r * (h + gap)})"><g class="r${r}"><g>${pills}</g><g transform="translate(${n(x)} 0)">${pills}</g></g></g>` };
  });
  const css = `${MONO}${BASE}${rows.map(({ width }, r) =>
    `.r${r}{animation:s${r} ${Math.round(width / 38)}s linear infinite${r ? " reverse" : ""}}@keyframes s${r}{to{transform:translateX(-${width}px)}}`).join("")}`;
  return svg(W, H, `Tech stack: ${marquee.flat().map((k) => icons[k].label).join(", ")}`, css,
    `<defs><linearGradient id="f"><stop stop-color="#000"/><stop offset=".08" stop-color="#fff"/><stop offset=".92" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="fade"><rect width="${W}" height="${H}" fill="url(#f)"/></mask></defs><g mask="url(#fade)">${rows.map((r) => r.body).join("")}</g>`);
}

function skyline(t, { weeks, total, current, longest, languages }) {
  const H = 560, u = [13.1, 4.9], v = [-9.2, 6.2], fill = 0.86, ox = 100, oy = 104;
  const max = Math.max(1, ...weeks.flat().map((d) => d.count));
  const pt = (x, y) => `${n(x)} ${n(y)}`;
  const city = weeks.map((days, i) => {
    const bars = days.map(({ count, level, weekday }) => {
      const x = ox + i * u[0] + weekday * v[0], y = oy + i * u[1] + weekday * v[1];
      const h = count ? 8 + 74 * Math.sqrt(count / max) : 2;
      const [ux, uy, vx, vy] = [...u, ...v].map((c) => c * fill);
      const c = t.levels[level];
      return `<path fill="${shade(c, 0.62)}" d="M${pt(x + ux, y + uy - h)}l${pt(vx, vy)}v${n(h)}l${pt(-vx, -vy)}z"/><path fill="${shade(c, 0.8)}" d="M${pt(x + vx, y + vy - h)}l${pt(ux, uy)}v${n(h)}l${pt(-ux, -uy)}z"/><path fill="${c}" d="M${pt(x, y - h)}l${pt(ux, uy)}l${pt(vx, vy)}l${pt(-ux, -uy)}z"/>`;
    }).join("");
    return `<g class="w" style="animation-delay:${n(i * 0.05)}s">${bars}</g>`;
  }).join("\n");
  const stat = (x, y, value, label, anchor = "start", paint = t.text) =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="50" font-weight="700" letter-spacing="-1.5" fill="${paint}">${value}</text><text class="m" x="${x}" y="${y + 27}" text-anchor="${anchor}" font-size="19" fill="${t.muted}">${label}</text>`;
  let bx = 36, lx = 36;
  const bar = languages.map((l) => {
    const w = l.share * (W - 72), seg = `<rect x="${n(bx)}" y="482" width="${n(w)}" height="10" fill="${l.color}"/>`;
    bx += w;
    return seg;
  }).join("");
  const legend = languages.map((l) => {
    const label = `${l.name} ${Math.round(l.share * 100)}%`;
    const item = `<circle cx="${n(lx + 6)}" cy="519" r="6" fill="${l.color}"/><text class="m" x="${n(lx + 19)}" y="525" font-size="16" fill="${t.muted}">${esc(label)}</text>`;
    lx += 19 + label.length * 9.6 + 22;
    return item;
  }).join("");
  const css = `${SANS}${MONO}${BASE}.w{animation:wave 7s ease-in-out infinite}@keyframes wave{0%,24%,100%{transform:none}12%{transform:translateY(-9px)}}`;
  return svg(W, H, `${total} contributions in the last year, current streak ${current} days, longest streak ${longest} days`, css,
    `${card(t, H)}<defs><clipPath id="bar"><rect x="36" y="482" width="${W - 72}" height="10" rx="5"/></clipPath></defs>
${stat(W - 36, 78, total.toLocaleString("en-US"), "contributions this past year", "end", "url(#g)")}
${city}
${stat(36, 338, `${current}d`, "current streak")}${stat(36, 420, `${longest}d`, "longest this year")}
<g clip-path="url(#bar)">${bar}</g>${legend}`);
}

function button(key, primary) {
  const { label } = icons[key], w = Math.round(46 + label.length * 9.6 + 18), H = 40;
  const [bg, line, fg] = primary ? ["#3ecf8e", "#3ecf8e", "#0f0f10"] : ["#1c1c1f", "#3a3a40", "#ededed"];
  return svg(w, H, label, `${MONO}${BASE}`,
    `<rect x=".5" y=".5" width="${w - 1}" height="${H - 1}" rx="9" fill="${bg}" stroke="${line}"/>${icon(key, 18, 12, 16, primary ? fg : "#3ecf8e")}<text class="m" x="44" y="25.5" font-size="16" font-weight="500" fill="${fg}">${label}</text>`);
}

function project(t, { id, name, tech }) {
  const w = 600, shot = 375, H = 463;
  const jpg = readFileSync(new URL(`projects/${id}.jpg`, here)).toString("base64");
  const logos = tech.map((k, i) => logo(k, w - 28 - 34 - (tech.length - 1 - i) * 50, shot + 27, 34, t)).join("");
  return svg(w, H, name, `${SANS}${BASE}`,
    `<defs><clipPath id="card"><rect width="${w}" height="${H}" rx="20"/></clipPath></defs><g clip-path="url(#card)"><rect width="${w}" height="${H}" fill="${t.panel}"/><image width="${w}" height="${shot}" preserveAspectRatio="xMidYMin slice" href="data:image/jpeg;base64,${jpg}"/><path d="M0 ${shot}h${w}" stroke="${t.border}" stroke-width="2"/></g>
<rect x="1" y="1" width="${w - 2}" height="${H - 2}" rx="19" fill="none" stroke="${t.border}" stroke-width="2"/>
<text x="28" y="${shot + 57}" font-size="38" font-weight="650" letter-spacing="-1" fill="${t.text}">${name}</text>${logos}`);
}

function profile(key) {
  return svg(48, 48, icons[key].label, "",
    `<rect x=".5" y=".5" width="47" height="47" rx="12" fill="#1c1c1f" stroke="#3a3a40"/>${logo(key, 12, 12, 24, themes.dark)}`);
}

/* ---------- data ---------- */
/** Today may still be empty without breaking the current streak. */
export function streaks(counts) {
  let run = 0, longest = 0;
  for (const c of counts) longest = Math.max(longest, (run = c ? run + 1 : 0));
  const past = counts.at(-1) ? counts : counts.slice(0, -1);
  const gap = past.findLastIndex((c) => !c);
  return { current: past.length - 1 - gap, longest };
}
assert.deepEqual(streaks([1, 1, 1, 0, 1, 2]), { current: 2, longest: 3 });
assert.deepEqual(streaks([0, 1, 1, 0]), { current: 2, longest: 2 });
assert.deepEqual(streaks([1, 0, 0]), { current: 0, longest: 1 });

async function load() {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({
      variables: { login: USER },
      // shortcut: first 100 public repos only, paginate past that
      query: `query($login:String!){user(login:$login){
        contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount contributionLevel weekday}}}}
        repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){nodes{languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}}}}`,
    }),
  });
  const { data, errors, message } = await res.json();
  if (!data?.user) throw new Error(`GitHub API ${res.status}: ${message ?? JSON.stringify(errors)}`);

  const calendar = data.user.contributionsCollection.contributionCalendar;
  const levels = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];
  const weeks = calendar.weeks.map((w) => w.contributionDays.map((d) =>
    ({ count: d.contributionCount, level: levels.indexOf(d.contributionLevel), weekday: d.weekday })));

  const sizes = new Map();
  for (const { size, node } of data.user.repositories.nodes.flatMap((r) => r.languages.edges)) {
    if (hiddenLanguages.has(node.name)) continue;
    const l = sizes.get(node.name) ?? { name: node.name, color: node.color ?? "#888888", size: 0 };
    l.size += size;
    sizes.set(node.name, l);
  }
  const top = [...sizes.values()].sort((a, b) => b.size - a.size).slice(0, 5);
  const sum = top.reduce((s, l) => s + l.size, 0);
  return {
    weeks, total: calendar.totalContributions, ...streaks(weeks.flat().map((d) => d.count)),
    languages: top.map((l) => ({ ...l, share: l.size / sum })),
  };
}

/* ---------- write (only after the API call succeeded) ---------- */
const data = await load();
mkdirSync(out, { recursive: true });
const write = (name, body) => writeFileSync(new URL(name, out), body);
for (const [name, t] of Object.entries(themes)) {
  write(`hero-${name}.svg`, hero(t));
  write(`stack-${name}.svg`, stack(t));
  write(`skyline-${name}.svg`, skyline(t, data));
  for (const p of projects) write(`project-${p.id}-${name}.svg`, project(t, p));
}
for (const key of buttons) write(`btn-${key}.svg`, button(key, key === "globe"));
for (const key of profiles) write(`at-${key}.svg`, profile(key));
console.log(`Wrote assets: ${data.total} contributions, streak ${data.current}/${data.longest}, ${data.languages.map((l) => l.name).join(", ")}`);
