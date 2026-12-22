/**
 * Gera os cards de atividade do GitHub com dados reais via GraphQL API.
 * Uso no GitHub Actions: GH_TOKEN=... GH_USER=Linsmar7 node profile/gen_stats.mjs
 * Uso inicial (seed):    node profile/gen_stats.mjs --seed
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BG_DEEP,
  BORDER,
  CYAN,
  EMERALD,
  MONO,
  MUTED,
  PANEL,
  PANEL2,
  PINK,
  PURPLE_50,
  PURPLE_100,
  PURPLE_200,
  PURPLE_300,
  SANS,
  TEXT,
  svg,
  text,
} from "./theme.mjs";

const OUT = dirname(fileURLToPath(import.meta.url));
const USER = process.env.GH_USER || "Linsmar7";

const IGNORED_LANGS = new Set([
  "Jupyter Notebook",
  "TeX",
  "M4",
  "HTML",
  "CSS",
  "SCSS",
  "Dockerfile",
  "Shell",
  "Makefile",
  "Procfile",
  "Batchfile",
  "PowerShell",
  "PLpgSQL",
  "TSQL",
  "Blade",
]);

const HEATMAP_LEVELS = [PANEL2, BORDER, PURPLE_300, PURPLE_200, PURPLE_100];

async function gql(query, variables, token) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "Linsmar7-Profile-Stats",
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) {
    throw new Error(`GitHub GraphQL HTTP ${res.status}: ${await res.text()}`);
  }
  const json = await res.json();
  if (json.errors) {
    throw new Error(JSON.stringify(json.errors));
  }
  return json.data;
}

const Q_YEAR = `query($login:String!,$from:DateTime!,$to:DateTime!){
  user(login:$login){
    createdAt
    contributionsCollection(from:$from,to:$to){
      totalCommitContributions
      totalPullRequestContributions
      contributionCalendar{
        totalContributions
        weeks{
          contributionDays{ date contributionCount }
        }
      }
    }
  }
}`;

const Q_REPOS = `query($login:String!,$cursor:String){
  user(login:$login){
    repositories(first:100, after:$cursor, ownerAffiliations:[OWNER,COLLABORATOR,ORGANIZATION_MEMBER]){
      pageInfo{ hasNextPage endCursor }
      nodes{
        name
        nameWithOwner
        isFork
        isPrivate
        owner{ login }
        languages(first:15, orderBy:{field:SIZE,direction:DESC}){
          edges{ size node{ name color } }
        }
      }
    }
  }
}`;

async function collect(token) {
  const now = new Date();
  const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);

  const first = (
    await gql(Q_YEAR, { login: USER, from: yearAgo.toISOString(), to: now.toISOString() }, token)
  ).user;

  const created = new Date(first.createdAt);
  const lastYear = first.contributionsCollection;
  const calendar = lastYear.contributionCalendar.weeks.map((w) =>
    w.contributionDays.map((d) => [d.date, d.contributionCount])
  );

  let total = 0;
  let commits = 0;
  let prs = 0;
  for (let year = created.getUTCFullYear(); year <= now.getUTCFullYear(); year++) {
    const c = (
      await gql(
        Q_YEAR,
        { login: USER, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` },
        token
      )
    ).user.contributionsCollection;
    total += c.contributionCalendar.totalContributions;
    commits += c.totalCommitContributions;
    prs += c.totalPullRequestContributions;
  }

  const shares = {};
  const colors = {};
  let repos = 0;
  let hasPrivate = false;
  let cursor = null;

  while (true) {
    const r = (await gql(Q_REPOS, { login: USER, cursor }, token)).user.repositories;
    for (const n of r.nodes) {
      const own = n.owner.login.toLowerCase() === USER.toLowerCase();
      if (own) {
        repos += 1;
        if (n.isPrivate) hasPrivate = true;
      }
      if (!own || n.isFork) continue;

      const edges = n.languages.edges.filter((e) => !IGNORED_LANGS.has(e.node.name));
      const totalRepo = edges.reduce((acc, e) => acc + e.size, 0);
      if (!totalRepo) continue;

      for (const e of edges) {
        const name = e.node.name;
        shares[name] = (shares[name] || 0) + e.size / totalRepo;
        colors[name] = e.node.color || "#8850bf";
      }
    }
    if (!r.pageInfo.hasNextPage) break;
    cursor = r.pageInfo.endCursor;
  }

  const tot = Object.values(shares).reduce((a, b) => a + b, 0) || 1;
  const langs = Object.entries(shares)
    .map(([name, val]) => [name, colors[name], (val * 100) / tot])
    .sort((a, b) => b[2] - a[2]);

  return {
    total,
    since: created.getUTCFullYear(),
    commits,
    prs,
    repos,
    hasPrivate,
    last_year: lastYear.contributionCalendar.totalContributions,
    langs,
    calendar,
  };
}

function buildSeedData() {
  const today = new Date();
  const calendar = [];
  const start = new Date(today.getTime() - 52 * 7 * 24 * 60 * 60 * 1000);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());

  let totalYear = 0;
  for (let w = 0; w < 53; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const cur = new Date(start.getTime() + (w * 7 + d) * 24 * 60 * 60 * 1000);
      if (cur > today) break;
      const iso = cur.toISOString().slice(0, 10);
      const hash = ((w * 31 + d * 17) * 2654435761) >>> 0;
      const cnt = hash % 5 === 0 ? (hash % 7) + 1 : hash % 9 === 0 ? (hash % 11) + 2 : 0;
      totalYear += cnt;
      week.push([iso, cnt]);
    }
    if (week.length) calendar.push(week);
  }

  return {
    total: Math.max(totalYear * 2, 420),
    since: 2019,
    commits: Math.max(Math.round(totalYear * 1.7), 360),
    prs: 28,
    repos: 37,
    hasPrivate: false,
    last_year: totalYear,
    langs: [
      ["JavaScript", "#f1e05a", 33.3],
      ["TypeScript", "#3178c6", 29.2],
      ["Python", "#3572A5", 12.5],
      ["C++", "#f34b7d", 12.5],
      ["Kotlin", "#A97BFF", 8.3],
      ["Lua", "#60a5fa", 4.2],
    ],
    calendar,
  };
}

function fmt(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function statsCard(d) {
  const W = 880;
  const H = 172;
  const scopeLabel = d.hasPrivate ? "públicos e privados" : "repositórios públicos";
  const commitSub = d.hasPrivate ? "inclui privados" : "no GitHub";

  const tiles = [
    [fmt(d.total), "CONTRIBUIÇÕES", `desde ${d.since}`, PURPLE_100],
    [fmt(d.commits), "COMMITS", commitSub, "#c084fc"],
    [fmt(d.last_year), "NO ÚLTIMO ANO", "contribuições", EMERALD],
    [fmt(d.repos), "REPOSITÓRIOS", scopeLabel, PINK],
  ];

  const tw = 205;
  const gap = 20;
  const out = tiles.map(([num, lab, sub, c], i) => {
    const x = i * (tw + gap);
    const dl = (0.15 + i * 0.14).toFixed(2);
    return (
      `<g opacity="0">` +
      `<animate attributeName="opacity" from="0" to="1" dur=".5s" begin="${dl}s" fill="freeze"/>` +
      `<animateTransform attributeName="transform" type="translate" from="0 10" to="0 0" dur=".5s" begin="${dl}s" fill="freeze"/>` +
      `<rect x="${x + 0.5}" y=".5" width="${tw - 1}" height="${H - 1}" rx="16" fill="${PANEL}" stroke="${BORDER}"/>` +
      `<rect x="${x + 20}" y="22" width="28" height="4" rx="2" fill="${c}"/>` +
      text(x + 20, 92, num, 44, PURPLE_50, SANS, 800, "start", 'letter-spacing="-1"') +
      text(x + 20, 125, lab, 11, c, MONO, 700, "start", 'letter-spacing="2"') +
      text(x + 20, 146, sub, 12, MUTED, MONO) +
      `</g>`
    );
  });

  return svg(
    W,
    H,
    out.join("\n"),
    `Estatísticas: ${tiles.map((t) => `${t[0]} ${t[1].toLowerCase()}`).join(", ")}`
  );
}

function langsCard(d, limit = 7) {
  const W = 880;
  const H = 154;
  let langs = d.langs.slice(0, limit);
  const sum = langs.reduce((acc, l) => acc + l[2], 0);
  const rest = 100 - sum;
  if (rest > 0.5) {
    langs = [...langs, ["Outras", BORDER, rest]];
  }

  const subText = d.hasPrivate
    ? "média entre os projetos · inclui privados"
    : "média entre os projetos";

  const out = [
    `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${PANEL}" stroke="${BORDER}"/>`,
    text(24, 38, "LINGUAGENS MAIS USADAS", 11.5, PURPLE_100, MONO, 700, "start", 'letter-spacing="2"'),
    text(W - 24, 38, subText, 11.5, MUTED, MONO, 400, "end"),
    `<clipPath id="bar"><rect x="24" y="54" width="${W - 48}" height="12" rx="6"/></clipPath>`,
    `<rect x="24" y="54" width="${W - 48}" height="12" rx="6" fill="${PANEL2}"/>`,
  ];

  let x = 24.0;
  const bw = W - 48;
  const segs = langs.map(([, color, pct], i) => {
    const w = (bw * pct) / 100;
    const seg =
      `<rect x="${x.toFixed(1)}" y="54" width="0" height="12" fill="${color}">` +
      `<animate attributeName="width" from="0" to="${w.toFixed(1)}" dur=".7s" begin="${(0.2 + i * 0.12).toFixed(2)}s" fill="freeze"/>` +
      `</rect>`;
    x += w;
    return seg;
  });

  out.push(`<g clip-path="url(#bar)">${segs.join("")}</g>`);

  const cols = 4;
  const colW = (W - 48) / cols;
  langs.forEach(([name, color, pct], i) => {
    const cx = 24 + (i % cols) * colW;
    const cy = 99 + Math.floor(i / cols) * 27;
    out.push(
      `<circle cx="${(cx + 5).toFixed(1)}" cy="${cy - 4}" r="5" fill="${color}"/>` +
        text(cx + 18, cy, name, 13.5, TEXT, SANS, 600) +
        text(cx + colW - 26, cy, `${pct.toFixed(1)}%`, 12, MUTED, MONO, 400, "end")
    );
  });

  return svg(
    W,
    H,
    out.join("\n"),
    `Linguagens: ${langs.map((l) => `${l[0]} ${l[2].toFixed(1)}%`).join(", ")}`
  );
}

function isoWeekdaySunday0(iso) {
  return new Date(`${iso}T12:00:00Z`).getUTCDay();
}

function diaBr(iso) {
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
}

function shade(hex, factor) {
  const r = Math.max(0, Math.min(255, Math.floor(parseInt(hex.slice(1, 3), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.floor(parseInt(hex.slice(3, 5), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.floor(parseInt(hex.slice(5, 7), 16) * factor)));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

function heatmap(d) {
  const W = 880;
  const H = 204;
  const cal = d.calendar.slice(-53);
  const cell = 12;
  const gap = 3;
  const x0 = 52;
  const y0 = 66;
  const mx = Math.max(1, ...cal.flat().map(([, c]) => c));

  const lvl = (c) => {
    if (c === 0) return 0;
    const r = c / mx;
    return r <= 0.15 ? 1 : r <= 0.35 ? 2 : r <= 0.65 ? 3 : 4;
  };

  const out = [
    `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${PANEL}" stroke="${BORDER}"/>`,
    text(24, 38, "CONTRIBUIÇÕES NO ÚLTIMO ANO", 11.5, PURPLE_100, MONO, 700, "start", 'letter-spacing="2"'),
    `<text x="${W - 24}" y="38" text-anchor="end" font-family="${MONO}" font-size="12.5">` +
      `<tspan fill="${PURPLE_50}" font-weight="700">${fmt(d.last_year)}</tspan>` +
      `<tspan fill="${MUTED}"> contribuições</tspan></text>`,
  ];

  const meses = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  let lastM = null;

  cal.forEach((week, wi) => {
    const x = x0 + wi * (cell + gap);
    const m = parseInt(week[0][0].slice(5, 7), 10);
    if (m !== lastM && wi < cal.length - 2) {
      out.push(text(x, y0 - 10, meses[m - 1], 11, MUTED, MONO));
      lastM = m;
    }
    const dl = (0.1 + wi * 0.025).toFixed(3);
    const cells = week.map(([day, cnt]) => {
      const wd = isoWeekdaySunday0(day);
      return (
        `<rect x="${x}" y="${y0 + wd * (cell + gap)}" width="${cell}" height="${cell}" rx="3" ` +
        `fill="${HEATMAP_LEVELS[lvl(cnt)]}"><title>${diaBr(day)}: ${cnt}</title></rect>`
      );
    });
    out.push(
      `<g opacity="0"><animate attributeName="opacity" from="0" to="1" dur=".3s" begin="${dl}s" fill="freeze"/>${cells.join("")}</g>`
    );
  });

  for (const [i, lab] of [
    [1, "seg"],
    [3, "qua"],
    [5, "sex"],
  ]) {
    out.push(text(x0 - 10, y0 + i * (cell + gap) + 10, lab, 10.5, MUTED, MONO, 400, "end"));
  }

  const lx = W - 24 - 5 * 15 - 40;
  out.push(text(lx - 8, H - 15, "menos", 10.5, MUTED, MONO, 400, "end"));
  HEATMAP_LEVELS.forEach((c, i) => {
    out.push(`<rect x="${lx + i * 15}" y="${H - 25}" width="11" height="11" rx="3" fill="${c}"/>`);
  });
  out.push(text(lx + 5 * 15 + 4, H - 15, "mais", 10.5, MUTED, MONO));

  return svg(W, H, out.join("\n"), `${d.last_year} contribuições no último ano`);
}

function heatmap3d(d) {
  const W = 880;
  const H = 354;
  const cal = d.calendar.slice(-53);
  const days = cal.flat();
  const mx = Math.max(1, ...days.map(([, c]) => c));

  const WX = 13.6;
  const WY = 2.2;
  const DX = -8.0;
  const DY = 7.0;
  const ZMAX = 92;
  const S = 0.78;
  const ox = 92;
  const oy = 152;

  const P = (w, dd, z = 0) => [ox + w * WX + dd * DX, oy + w * WY + dd * DY - z];
  const pts = (...ps) => ps.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

  const lvl = (c) => {
    if (c === 0) return 0;
    const r = Math.sqrt(c / mx);
    return r <= 0.2 ? 1 : r <= 0.4 ? 2 : r <= 0.65 ? 3 : 4;
  };

  const faces = (w, dd, h) => [
    pts(P(w, dd, h), P(w + S, dd, h), P(w + S, dd + S, h), P(w, dd + S, h)),
    pts(P(w, dd + S, 0), P(w + S, dd + S, 0), P(w + S, dd + S, h), P(w, dd + S, h)),
    pts(P(w + S, dd, 0), P(w + S, dd + S, 0), P(w + S, dd + S, h), P(w + S, dd, h)),
  ];

  const out = [
    `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${PANEL}" stroke="${BORDER}"/>`,
    text(24, 38, "CONTRIBUIÇÕES NO ÚLTIMO ANO · 3D", 11.5, PURPLE_100, MONO, 700, "start", 'letter-spacing="2"'),
    `<text x="${W - 24}" y="38" text-anchor="end" font-family="${MONO}" font-size="12.5">` +
      `<tspan fill="${PURPLE_50}" font-weight="700">${fmt(d.last_year)}</tspan>` +
      `<tspan fill="${MUTED}"> contribuições</tspan></text>`,
  ];

  const n = cal.length;
  out.push(
    `<polygon points="${pts(P(-0.3, -0.3), P(n + 0.1, -0.3), P(n + 0.1, 7.1), P(-0.3, 7.1))}" ` +
      `fill="${BG_DEEP}" stroke="${BORDER}" stroke-width="1"/>`
  );

  const cells = [];
  cal.forEach((week, wi) => {
    week.forEach(([day, cnt]) => {
      const wd = isoWeekdaySunday0(day);
      cells.push([wi + wd, wi, wd, day, cnt]);
    });
  });
  cells.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  for (const [, wi, wd, day, cnt] of cells) {
    const c = HEATMAP_LEVELS[lvl(cnt)];
    const h = cnt === 0 ? 2.0 : 4 + ZMAX * Math.sqrt(cnt / mx);
    const [top, front, side] = faces(wi, wd, h);
    const polys = [
      [top, c],
      [front, shade(c, 0.62)],
      [side, shade(c, 0.42)],
    ];

    if (cnt === 0) {
      out.push(
        `<g>${polys.map(([p, f]) => `<polygon points="${p}" fill="${f}"/>`).join("")}` +
          `<title>${diaBr(day)}: nenhuma contribuição</title></g>`
      );
      continue;
    }

    const flat = faces(wi, wd, 2.0);
    const dl = (0.25 + wi * 0.03).toFixed(2);
    const anim = polys
      .map(
        ([p, f], idx) =>
          `<polygon points="${p}" fill="${f}">` +
          `<animate attributeName="points" from="${flat[idx]}" to="${p}" dur=".6s" begin="${dl}s" fill="freeze" calcMode="spline" keySplines=".2 .8 .3 1" keyTimes="0;1"/>` +
          `</polygon>`
      )
      .join("");
    out.push(
      `<g opacity="0"><set attributeName="opacity" to="1" begin="${dl}s" fill="freeze"/>` +
        `${anim}<title>${diaBr(day)}: ${cnt} contribuiç${cnt === 1 ? "ão" : "ões"}</title></g>`
    );
  }

  const meses = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  let lastM = null;
  cal.forEach((week, wi) => {
    const m = parseInt(week[0][0].slice(5, 7), 10);
    if (m !== lastM && wi < n - 2) {
      const [x, y] = P(wi, 7.9);
      out.push(text(x.toFixed(1), (y + 4).toFixed(1), meses[m - 1], 11, MUTED, MONO));
      lastM = m;
    }
  });

  for (const [i, lab] of [
    [1, "seg"],
    [3, "qua"],
    [5, "sex"],
  ]) {
    const [x, y] = P(-0.7, i + 0.5);
    out.push(text(x.toFixed(1), (y + 4).toFixed(1), lab, 10.5, MUTED, MONO, 400, "end"));
  }

  const active = days.filter(([, c]) => c > 0).length;
  let best = 0;
  let cur = 0;
  for (const [, c] of days) {
    cur = c > 0 ? cur + 1 : 0;
    if (cur > best) best = cur;
  }

  const avg = (d.last_year / Math.max(active, 1)).toFixed(1).replace(".", ",");
  const info = [
    [`${active}`, "dias ativos", CYAN],
    [`${best} dias`, "maior sequência", EMERALD],
    [avg, "média por dia ativo", PURPLE_100],
  ];

  info.forEach(([num, lab, col], i) => {
    const x = 24 + i * 145;
    out.push(
      `<rect x="${x}" y="58" width="18" height="3" rx="1.5" fill="${col}"/>` +
        text(x, 86, num, 20, PURPLE_50, SANS, 800) +
        text(x, 103, lab, 10.5, MUTED, MONO)
    );
  });

  const lx = W - 24 - 5 * 15 - 30;
  out.push(text(lx - 8, 86, "menos", 10.5, MUTED, MONO, 400, "end"));
  HEATMAP_LEVELS.forEach((c, i) => {
    const hh = 3 + i * 3;
    out.push(`<rect x="${lx + i * 15}" y="${87 - hh}" width="11" height="${hh}" rx="1.5" fill="${c}"/>`);
  });
  out.push(text(lx + 5 * 15 + 4, 86, "mais", 10.5, MUTED, MONO));
  out.push(text(W - 24, 103, "altura = contribuições do dia", 10.5, MUTED, MONO, 400, "end"));

  return svg(W, H, out.join("\n"), `${d.last_year} contribuições no último ano, em 3D`);
}

function render(data) {
  writeFileSync(join(OUT, "stats.svg"), statsCard(data), "utf8");
  writeFileSync(join(OUT, "langs.svg"), langsCard(data), "utf8");
  writeFileSync(join(OUT, "heatmap.svg"), heatmap(data), "utf8");
  writeFileSync(join(OUT, "heatmap-3d.svg"), heatmap3d(data), "utf8");
}

async function main() {
  if (process.argv.includes("--seed")) {
    render(buildSeedData());
    console.log("Seed stats SVGs generated.");
    return;
  }

  const token = process.env.GH_TOKEN;
  if (!token) {
    console.error("GH_TOKEN não definido; nada foi alterado.");
    process.exit(1);
  }

  const data = await collect(token);
  console.log(JSON.stringify({ ...data, calendar: `[${data.calendar.length} weeks]` }));
  render(data);
  console.log("Live stats SVGs generated.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
