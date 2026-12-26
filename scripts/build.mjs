// Draws the README's banner and stats card as SVGs in assets/, from live GitHub data.
// Run: GITHUB_TOKEN=$(gh auth token) node scripts/build.mjs
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";

const USER = "Khushal-ag";
const W = 840;
const out = new URL("../assets/", import.meta.url);
const font = (file) => `url(data:font/woff2;base64,${readFileSync(new URL(`fonts/${file}-latin.woff2`, import.meta.url)).toString("base64")})`;
// Typed out in turn under the name. The first one is what people see with motion turned off.
const lines = ["Full-stack software engineer", "AI, SaaS and mobile products", "React, Node.js and Go"];

// GitHub's own colours, so the art sits in the page like the contribution graph does.
const themes = {
  dark: { text: "#f0f6fc", muted: "#9198a1", line: "#3d444d", levels: ["#151b23", "#033a16", "#196c2e", "#2ea043", "#56d364"] },
  light: { text: "#1f2328", muted: "#59636e", line: "#d1d9e0", levels: ["#eff2f5", "#aceebb", "#4ac26b", "#2da44e", "#116329"] },
};
// Markup, scripts and notebooks drown out the languages that matter.
const hiddenLanguages = new Set(["HTML", "CSS", "SCSS", "EJS", "Shell", "Makefile", "Jupyter Notebook"]);

// Every animation loops over a complete still frame, which is what reduced motion shows.
const svg = (h, title, css, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img"><title>${title}</title><style>@font-face{font-family:Geist;font-weight:100 900;src:${font("geist")}}text{font-family:Geist,system-ui,sans-serif}${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>${body}</svg>\n`;

/** Name and typed lines beside the last months of the real contribution graph. */
function banner(t, { weeks }) {
  const H = 210, pitch = 30, shown = weeks.slice(-11);
  const cells = shown.flatMap((week, x) => week.map((d) =>
    `<rect class="c" style="animation-delay:${((x + d.weekday) * 0.11 - 5).toFixed(2)}s" x="${W - (shown.length - x) * pitch + 2}" y="${d.weekday * pitch + 2}" width="26" height="26" rx="5" fill="${t.levels[d.level]}"/>`)).join("");
  // Geist Mono is 0.6em wide per character, so the typing steps land exactly between letters.
  const size = 27, char = size * 0.6, slot = 100 / lines.length;
  const at = (i, part) => (i * slot + part * slot).toFixed(2);
  const css = `@font-face{font-family:GeistMono;font-weight:100 900;src:${font("geist-mono")}}
.m{font-family:GeistMono,ui-monospace,monospace}.c{transform-box:fill-box;transform-origin:center;animation:c 5s ease-in-out infinite}@keyframes c{0%,22%,100%{transform:none}10%{transform:scale(.78);fill:${t.levels[4]}}}
.t,.k{animation-duration:12s;animation-delay:-1.4s;animation-iteration-count:infinite}.k{opacity:0;animation-name:k}${lines.map((l, i) => `.t${i}{transform:scaleX(${i ? 0 : 1});animation-name:t${i}}@keyframes t${i}{0%,${at(i, 0)}%{transform:scaleX(0);animation-timing-function:steps(${l.length})}${at(i, 0.32)}%,${at(i, 0.84)}%{transform:scaleX(1);animation-timing-function:steps(${l.length})}${at(i, 0.97)}%,100%{transform:scaleX(0)}}`).join("")}
@keyframes k{${lines.map((l, i) => `${at(i, 0)}%{opacity:1;transform:none;animation-timing-function:steps(${l.length})}${at(i, 0.32)}%,${at(i, 0.84)}%{opacity:1;transform:translateX(${(l.length * char).toFixed(1)}px);animation-timing-function:steps(${l.length})}${at(i, 0.97)}%{opacity:1;transform:none}`).join("")}100%{opacity:1;transform:none}}`;
  const typed = lines.map((l, i) =>
    `<clipPath id="l${i}"><rect class="t t${i}" y="116" width="${(l.length * char).toFixed(1)}" height="46"/></clipPath><g clip-path="url(#l${i})"><text class="m" y="148" font-size="${size}" fill="${t.muted}">${l}</text></g>`).join("");
  return svg(H, "Khushal Agarwal, full-stack software engineer", css, `<defs><linearGradient id="f"><stop offset=".56" stop-color="#000"/><stop offset=".85" stop-color="#fff"/></linearGradient><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#f)"/></mask></defs><g mask="url(#m)">${cells}</g>
<text x="0" y="104" font-size="64" font-weight="700" letter-spacing="-2.5" fill="${t.text}">Khushal Agarwal</text>${typed}<rect class="k" x="3" y="125" width="3" height="29" fill="${t.levels[3]}"/>`);
}

const days = (n) => `${n} day${n === 1 ? "" : "s"}`;

function stats(t, { total, current, longest, languages }) {
  const H = 206;
  const facts = [[total.toLocaleString("en-US"), "contributions in a year"], [days(current), "current streak"], [days(longest), "longest streak"]];
  const numbers = facts.map(([value, label], i) =>
    `${i === 1 ? `<g transform="translate(${34 + i * 276} 85)" fill="${t.levels[3]}"><circle class="p" r="6"/><circle r="6"/></g>` : ""}<text x="${28 + i * 276}" y="62" font-size="38" font-weight="700" letter-spacing="-1" fill="${t.text}">${value}</text><text x="${28 + i * 276 + (i === 1 ? 20 : 0)}" y="92" font-size="22" fill="${t.muted}">${label}</text>`).join("");
  let x = 28;
  const bar = languages.map((l) => { const w = l.share * (W - 56), part = `<rect x="${x.toFixed(1)}" y="122" width="${Math.max(2, w - 2).toFixed(1)}" height="12" fill="${l.color}"/>`; x += w; return part; }).join("");
  // SVG can't measure text here, so label widths are estimated from their length.
  const labels = languages.map((l) => ({ ...l, percent: `${Math.round(l.share * 100)}%`, width: 20 + 11.4 * (l.name.length + 4) }));
  const gap = (W - 56 - labels.reduce((s, l) => s + l.width, 0)) / Math.max(1, labels.length - 1);
  x = 28;
  const legend = labels.map((l) => {
    const part = `<circle cx="${(x + 6).toFixed(1)}" cy="169" r="6" fill="${l.color}"/><text x="${(x + 20).toFixed(1)}" y="177" font-size="22" fill="${t.text}">${l.name} <tspan fill="${t.muted}">${l.percent}</tspan></text>`;
    x += l.width + gap;
    return part;
  }).join("");
  return svg(H, `${total} contributions in the last year, current streak ${current} days, longest streak ${longest} days. Languages: ${languages.map((l) => `${l.name} ${Math.round(l.share * 100)}%`).join(", ")}`,
    `.p{animation:p 2s ease-out infinite}@keyframes p{0%{transform:none;opacity:.7}100%{transform:scale(2.6);opacity:0}}.s{animation:s 4s ease-in-out infinite}@keyframes s{0%{transform:translateX(-200px)}60%,100%{transform:translateX(${W + 40}px)}}`,
    `<defs><linearGradient id="g"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="r"><rect x="28" y="122" width="${W - 56}" height="12" rx="6"/></clipPath></defs><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="10" fill="none" stroke="${t.line}"/>${numbers}<g clip-path="url(#r)">${bar}<rect class="s" x="-180" y="122" width="180" height="12" fill="url(#g)"/></g>${legend}`);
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
for (const [mode, t] of Object.entries(themes)) {
  writeFileSync(new URL(`banner-${mode}.svg`, out), banner(t, data));
  writeFileSync(new URL(`stats-${mode}.svg`, out), stats(t, data));
}
console.log(`Wrote banner and stats: ${data.total} contributions, streak ${data.current}/${data.longest}, ${data.languages.map((l) => l.name).join(", ")}`);
