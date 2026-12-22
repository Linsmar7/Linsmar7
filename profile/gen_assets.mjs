/**
 * Generates static profile SVGs (header, section titles, about, journey, projects, footer).
 * Usage: node profile/gen_assets.mjs
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BG,
  BORDER,
  CYAN,
  EMERALD,
  GOLD,
  MONO,
  MUTED,
  ORANGE,
  PANEL,
  PANEL2,
  PINK,
  PURPLE_50,
  PURPLE_100,
  PURPLE_200,
  PURPLE_300,
  SANS,
  TEXT,
  TEXT_SUB,
  chips,
  corners,
  esc,
  svg,
  text,
  wrap,
} from "./theme.mjs";

const OUT = dirname(fileURLToPath(import.meta.url));

function save(name, content) {
  writeFileSync(join(OUT, name), content, "utf8");
}

function header() {
  const W = 1200;
  const H = 370;

  const phrases = [
    "building scalable systems at Chuva Inc.",
    "coding with React, Angular, TypeScript & PHP",
    "exploring Drupal, Laravel, CI/CD & AI",
    "producing music & playing Grand Theft Auto VI",
  ];

  const slot = 3.8;
  const total = slot * phrases.length;

  const typerClips = [];
  const typerTexts = [];

  phrases.forEach((p, i) => {
    const a = (i * slot) / total;
    const b = (i * slot + 1.35) / total;
    const c = (i * slot + slot - 0.35) / total;
    const d = (i * slot + slot) / total;
    const wfull = p.length * 10.7 + 8;
    const kt = [...new Set([0, a, b, c, d, 1])].sort((x, y) => x - y);
    const vals = kt.map((k) => {
      if (k < a || k >= d) return 0;
      if (k < b) return k === a ? 0 : wfull;
      if (k <= c) return wfull;
      return 0;
    });

    typerClips.push(
      `<clipPath id="ty${i}"><rect x="88" y="232" height="32" width="0">` +
        `<animate attributeName="width" dur="${total.toFixed(2)}s" repeatCount="indefinite" calcMode="linear" ` +
        `keyTimes="${kt.map((k) => k.toFixed(4)).join(";")}" values="${vals.map((v) => v.toFixed(1)).join(";")}"/>` +
        `</rect></clipPath>`
    );

    typerTexts.push(
      `<g clip-path="url(#ty${i})">${text(88, 255, p, 17.5, TEXT, MONO, 400)}</g>`
    );
  });

  const code = [
    { type: "open" },
    { k: "  location", v: '"Salvador, BA · Brazil"', vc: EMERALD },
    { k: "  degree", v: '"B.Sc. Computer Science · UFBA"', vc: EMERALD },
    { k: "  role", v: '"Full-Stack Dev · Chuva Inc."', vc: EMERALD },
    { k: "  learning", v: '["Drupal", "Angular", "CI/CD"]', vc: PURPLE_100 },
    { k: "  favoriteGame", v: '"Grand Theft Auto VI"', vc: GOLD },
    { k: "  music", v: '"soundcloud.com/linsmar"', vc: ORANGE },
    { type: "close" },
  ];

  const codeLines = code
    .map((line, i) => {
      const y = 114 + i * 24;
      const delay = (0.55 + i * 0.2).toFixed(2);
      let spans = "";
      if (line.type === "open") {
        spans =
          `<tspan fill="${PURPLE_100}">const</tspan>` +
          `<tspan fill="${PURPLE_50}"> linsmar</tspan>` +
          `<tspan fill="${MUTED}"> = {</tspan>`;
      } else if (line.type === "close") {
        spans = `<tspan fill="${MUTED}">};</tspan>`;
      } else {
        spans =
          `<tspan fill="#c084fc">${esc(line.k)}</tspan>` +
          `<tspan fill="${MUTED}">: </tspan>` +
          `<tspan fill="${line.vc}">${esc(line.v)}</tspan>` +
          `<tspan fill="${MUTED}">,</tspan>`;
      }

      return (
        `<text x="720" y="${y}" font-family="${MONO}" font-size="12.5" opacity="0" xml:space="preserve">${spans}` +
        `<animate attributeName="opacity" from="0" to="1" dur=".35s" begin="${delay}s" fill="freeze"/></text>` +
        `<text x="702" y="${y}" font-family="${MONO}" font-size="11" fill="#5e448a" text-anchor="end">${i + 1}</text>`
      );
    })
    .join("");

  const body = `
<defs>
  <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse">
    <circle cx="2" cy="2" r="1.15" fill="${PURPLE_200}" fill-opacity=".14"/>
  </pattern>
  <radialGradient id="glow1" cx=".18" cy=".22" r=".55">
    <stop offset="0" stop-color="${PURPLE_300}" stop-opacity=".42"/>
    <stop offset="1" stop-color="${PURPLE_300}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="glow2" cx=".86" cy=".85" r=".52">
    <stop offset="0" stop-color="${PURPLE_200}" stop-opacity=".24"/>
    <stop offset="1" stop-color="${PURPLE_200}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="nameGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#9d64dc"/>
    <stop offset=".5" stop-color="#c084fc"/>
    <stop offset="1" stop-color="#ebd4ff"/>
  </linearGradient>
  <linearGradient id="barGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${PURPLE_300}"/>
    <stop offset=".55" stop-color="${PURPLE_200}"/>
    <stop offset="1" stop-color="${PURPLE_100}"/>
  </linearGradient>
  <clipPath id="rv">
    <rect x="0" y="0" width="0" height="${H}">
      <animate attributeName="width" from="0" to="660" dur="1.25s" begin=".12s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".2 .7 .2 1"/>
    </rect>
  </clipPath>
  <style>@keyframes bl{50%{opacity:0}} .cur{animation:bl 1s steps(1) infinite}</style>
  ${typerClips.join("\n  ")}
</defs>

<rect width="${W}" height="${H}" rx="16" fill="${BG}"/>
<rect width="${W}" height="${H}" rx="16" fill="url(#dots)"/>
<rect width="${W}" height="${H}" rx="16" fill="url(#glow1)"/>
<rect width="${W}" height="${H}" rx="16" fill="url(#glow2)"/>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="none" stroke="${BORDER}"/>

<!-- Portfolio-style status badge -->
<rect x="58" y="38" width="380" height="28" rx="14" fill="${PANEL2}" fill-opacity=".88" stroke="${BORDER}"/>
<circle cx="75" cy="52" r="4" fill="${EMERALD}">
  <animate attributeName="opacity" values="1;.25;1" dur="1.8s" repeatCount="indefinite"/>
</circle>
${text(89, 56, "FULL-STACK DEVELOPER  ·  SALVADOR, BR", 11, PURPLE_100, MONO, 600, "start", 'letter-spacing="0.9"')}

<!-- Portfolio-style hero heading -->
<g clip-path="url(#rv)">
  <text x="58" y="148" font-family="${SANS}" font-size="72" font-weight="800" letter-spacing="-2">
    <tspan fill="url(#nameGrad)">LINSMAR</tspan><tspan fill="${PURPLE_50}"> VITAL</tspan>
  </text>
</g>

<rect x="60" y="168" width="0" height="4" rx="2" fill="url(#barGrad)">
  <animate attributeName="width" from="0" to="142" dur=".85s" begin=".85s" fill="freeze"/>
</rect>
<rect x="210" y="168" width="0" height="4" rx="2" fill="${PURPLE_100}">
  <animate attributeName="width" from="0" to="34" dur=".55s" begin="1.25s" fill="freeze"/>
</rect>

${text(60, 206, "COMPUTER SCIENCE · UFBA   /   CHUVA INC.", 13.5, PURPLE_100, MONO, 600, "start", 'letter-spacing="2.2"')}

${text(60, 255, "›", 22, EMERALD, MONO, 700)}
${typerTexts.join("\n")}

<g transform="translate(60 304)">
  ${text(0, 0, "FULL-STACK · FRONTEND · BACKEND · CI/CD · MUSIC", 11.5, MUTED, MONO, 500, "start", 'letter-spacing="2.2"')}
</g>
<g transform="translate(60 332)">
  ${text(0, 0, "~/Linsmar7  ·  linsmarvital.com", 11.5, "#a78bfa", MONO, 500, "start", 'letter-spacing="1.2"')}
</g>

<!-- Glass code card -->
<g>
  <rect x="664" y="46" width="486" height="278" rx="14" fill="${PANEL}" stroke="${BORDER}"/>
  <path d="M664 60 a14 14 0 0 1 14 -14 h458 a14 14 0 0 1 14 14 v18 h-486z" fill="${PANEL2}"/>
  <line x1="664" y1="78" x2="1150" y2="78" stroke="${BORDER}" stroke-opacity=".6"/>
  <circle cx="686" cy="62" r="5.2" fill="#ff5f57"/>
  <circle cx="704" cy="62" r="5.2" fill="#febc2e"/>
  <circle cx="722" cy="62" r="5.2" fill="#28c840"/>
  ${text(907, 66, "linsmar.ts", 12, PURPLE_100, MONO, 500, "middle")}
  ${codeLines}
  <rect x="742" y="${114 + 7 * 24 - 12}" width="8.5" height="15" fill="${PURPLE_100}" class="cur" opacity="0">
    <animate attributeName="opacity" from="0" to="1" dur=".1s" begin="2.2s" fill="freeze"/>
  </rect>
</g>`;

  save(
    "header.svg",
    svg(W, H, body, "Linsmar Vital — Computer Science Graduate (UFBA) & Full-Stack Developer at Chuva Inc.")
  );
}

function title(slug, num, cmd, tag) {
  const W = 880;
  const H = 52;
  const promptPrefix = "linsmar@github:~$ ";
  const cursorX = (54 + (promptPrefix.length + cmd.length) * 8.95 + 4).toFixed(1);

  const body = `
<defs>
  <linearGradient id="accent-${slug}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${PURPLE_100}"/>
    <stop offset="1" stop-color="${PURPLE_300}"/>
  </linearGradient>
</defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="${PANEL}" stroke="${BORDER}"/>
<rect x="0" y="10" width="4" height="32" rx="2" fill="url(#accent-${slug})"/>
${text(22, 31, num, 13, PURPLE_100, MONO, 700)}
<text x="54" y="31" font-family="${MONO}" font-size="14.8"><tspan fill="${EMERALD}">linsmar@github</tspan><tspan fill="${MUTED}">:</tspan><tspan fill="${PURPLE_100}">~</tspan><tspan fill="${MUTED}">$ </tspan><tspan fill="${PURPLE_50}" font-weight="700">${esc(cmd)}</tspan></text>
<rect x="${cursorX}" y="18" width="8.5" height="17" fill="${PURPLE_200}">
  <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.5;.5;1" dur="1.1s" repeatCount="indefinite"/>
</rect>
${text(W - 22, 31, tag, 11, MUTED, MONO, 600, "end", 'letter-spacing="2"')}`;

  save(`title-${slug}.svg`, svg(W, H, body, `${num} / ${tag}`));
}

function about() {
  const W = 880;
  const H = 382;

  const para = [
    "Computer Science graduate from UFBA and Full-Stack Developer at Chuva Inc.,",
    "building scalable web systems that impact thousands of users in academia",
    "and exploring new ideas through personal projects. I want to build impactful solutions!",
  ];

  const rows = [
    ["CURRENTLY", "Full-Stack Developer at Chuva Inc. + personal projects", PURPLE_100],
    ["EDUCATION", "B.Sc. in Computer Science · UFBA (2019–2026)", "#c084fc"],
    ["LEARNING", "Drupal, Angular, CI/CD, web architecture & AI", EMERALD],
    ["FUN FACT", "My favorite game is Grand Theft Auto VI ⚡", GOLD],
    ["MUSIC", "I also love music! Check out my tracks on SoundCloud 🎵", ORANGE],
  ];

  const out = [
    `<defs>`,
    `  <clipPath id="ac"><rect width="${W}" height="${H}" rx="16"/></clipPath>`,
    `  <radialGradient id="aglow" cx=".92" cy=".92" r=".5">`,
    `    <stop offset="0" stop-color="${PURPLE_200}" stop-opacity=".20"/>`,
    `    <stop offset="1" stop-color="${PURPLE_200}" stop-opacity="0"/>`,
    `  </radialGradient>`,
    `  <linearGradient id="asc" x1="0" y1="0" x2="0" y2="1">`,
    `    <stop offset="0" stop-color="${PURPLE_200}" stop-opacity="0"/>`,
    `    <stop offset="1" stop-color="${PURPLE_200}" stop-opacity=".09"/>`,
    `  </linearGradient>`,
    `  <linearGradient id="adiv" x1="0" y1="0" x2="1" y2="0">`,
    `    <stop offset="0" stop-color="${PURPLE_300}"/>`,
    `    <stop offset=".6" stop-color="${PURPLE_200}"/>`,
    `    <stop offset="1" stop-color="${PURPLE_100}"/>`,
    `  </linearGradient>`,
    `</defs>`,
    `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${PANEL}" stroke="${BORDER}"/>`,
    `<rect width="${W}" height="${H}" rx="16" fill="url(#aglow)"/>`,
    corners(W, H),
    `<g clip-path="url(#ac)"><rect x="0" y="-70" width="${W}" height="70" fill="url(#asc)"><animateTransform attributeName="transform" type="translate" values="0 0;0 ${H + 70}" dur="7.5s" repeatCount="indefinite"/></rect></g>`,
    text(40, 48, "Hello World 👋 — how can I help you change the world?", 19.5, PURPLE_100, SANS, 700),
  ];

  para.forEach((line, i) => {
    out.push(text(40, 80 + i * 25, line, 15.5, TEXT_SUB, SANS, 400));
  });

  out.push(
    `<line x1="40" y1="154" x2="${W - 40}" y2="154" stroke="${BORDER}" stroke-opacity=".75"/>`,
    `<rect x="40" y="152" width="0" height="4" rx="2" fill="url(#adiv)"><animate attributeName="width" from="0" to="72" dur="1s" begin=".25s" fill="freeze"/></rect>`
  );

  rows.forEach(([k, v, c], i) => {
    const y = 192 + i * 34;
    const d = (0.35 + i * 0.14).toFixed(2);
    out.push(
      `<g opacity="0">` +
        `<animate attributeName="opacity" from="0" to="1" dur=".4s" begin="${d}s" fill="freeze"/>` +
        `<rect x="42" y="${y - 10}" width="8" height="8" fill="${c}" transform="rotate(45 46 ${y - 6})"/>` +
        text(64, y - 1, k, 11.5, c, MONO, 700, "start", 'letter-spacing="2"') +
        text(204, y, v, 15.5, TEXT, SANS, 400) +
        `</g>`
    );
  });

  out.push(
    text(W - 40, H - 24, "LET'S CODE! 🎇", 12, PURPLE_100, MONO, 700, "end", 'letter-spacing="2"')
  );

  save("about-card.svg", svg(W, H, out.join("\n"), "About Linsmar Vital"));
}

function experience() {
  const W = 880;
  const H = 205;
  const cards = [
    [
      "DEV",
      "2022 – PRESENT",
      "Chuva Inc.",
      "Full-Stack & Frontend",
      "Building scalable web apps with Angular, React, PHP, Laravel and Drupal for academia.",
      "#c084fc",
    ],
    [
      "B.Sc",
      "2019 – 2026",
      "UFBA",
      "Computer Science",
      "B.Sc. focused on software engineering, databases, algorithms and architecture.",
      PURPLE_100,
    ],
    [
      "JE",
      "2019 – 2022",
      "InfoJr UFBA",
      "Frontend & People",
      "Web development and people management at UFBA's Computer Science junior enterprise.",
      EMERALD,
    ],
  ];

  const cw = 280;
  const gap = 20;
  const out = [];

  cards.forEach(([big, period, org, role, desc, color], i) => {
    const x = i * (cw + gap);
    const d = (0.18 + i * 0.18).toFixed(2);
    const wrapped = wrap(desc, 33).slice(0, 3);

    out.push(
      `<g opacity="0">` +
        `<animate attributeName="opacity" from="0" to="1" dur=".5s" begin="${d}s" fill="freeze"/>` +
        `<animateTransform attributeName="transform" type="translate" from="0 12" to="0 0" dur=".5s" begin="${d}s" fill="freeze"/>` +
        `<rect x="${x + 0.5}" y=".5" width="${cw - 1}" height="${H - 1}" rx="16" fill="${PANEL}" stroke="${BORDER}"/>` +
        `<rect x="${x + 16}" y="0" width="${cw - 32}" height="3.5" rx="2" fill="${color}"/>` +
        `<circle cx="${x + 50}" cy="62" r="28" fill="${color}" fill-opacity=".13" stroke="${color}" stroke-opacity=".65" stroke-width="1.8"/>` +
        `<circle cx="${x + 50}" cy="62" r="34" fill="none" stroke="${color}" stroke-opacity=".28" stroke-dasharray="3 5">` +
        `<animateTransform attributeName="transform" type="rotate" from="0 ${x + 50} 62" to="360 ${x + 50} 62" dur="16s" repeatCount="indefinite"/>` +
        `</circle>` +
        text(x + 50, 68, big, big.length > 3 ? 16 : 18, color, MONO, 700, "middle") +
        text(x + 96, 52, period, 10.5, color, MONO, 700, "start", 'letter-spacing="1.6"') +
        text(x + 96, 76, org, 18.5, PURPLE_50, SANS, 800) +
        text(x + 22, 118, role, 12.5, PURPLE_100, MONO, 600) +
        wrapped.map((ln, j) => text(x + 22, 144 + j * 19, ln, 13, TEXT_SUB, SANS, 400)).join("") +
        `</g>`
    );
  });

  save(
    "experience.svg",
    svg(W, H, out.join("\n"), "Journey: Chuva Inc., B.Sc. in Computer Science at UFBA, and InfoJr UFBA")
  );
}

function project(slug, kicker, name, desc, stack, color, status, badge = null) {
  const W = 430;
  const H = 236;
  const lines = wrap(desc, 49).slice(0, 4);
  const stColor =
    status === "LIVE" ? EMERALD : status === "PUBLIC" ? PURPLE_100 : ORANGE;
  const stw = Math.ceil(status.length * 7.2 + 28);

  const out = [
    `<defs>`,
    `  <linearGradient id="sweep-${slug}" x1="0" x2="1">`,
    `    <stop offset="0" stop-color="${color}" stop-opacity="0"/>`,
    `    <stop offset=".5" stop-color="${color}"/>`,
    `    <stop offset="1" stop-color="${color}" stop-opacity="0"/>`,
    `  </linearGradient>`,
    `  <clipPath id="clip-${slug}"><rect width="${W}" height="${H}" rx="16"/></clipPath>`,
    `  <radialGradient id="gl-${slug}" cx="1" cy="0" r=".9">`,
    `    <stop offset="0" stop-color="${color}" stop-opacity=".18"/>`,
    `    <stop offset="1" stop-color="${color}" stop-opacity="0"/>`,
    `  </radialGradient>`,
    `</defs>`,
    `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${PANEL}" stroke="${BORDER}"/>`,
    `<rect width="${W}" height="${H}" rx="16" fill="url(#gl-${slug})"/>`,
    `<g clip-path="url(#clip-${slug})"><rect x="-160" y="0" width="160" height="3" fill="url(#sweep-${slug})"><animate attributeName="x" values="-160;${W};${W}" keyTimes="0;.62;1" dur="4.2s" repeatCount="indefinite"/></rect></g>`,
    text(24, 36, kicker, 10.5, color, MONO, 700, "start", 'letter-spacing="2.2"'),
    text(24, 71, name, 24, PURPLE_50, SANS, 800),
    `<rect x="${W - 24 - stw}" y="20" width="${stw}" height="22" rx="11" fill="${stColor}" fill-opacity=".14" stroke="${stColor}" stroke-opacity=".5"/>`,
    `<circle cx="${W - 24 - stw + 12}" cy="31" r="3.5" fill="${stColor}"><animate attributeName="opacity" values="1;.3;1" dur="1.7s" repeatCount="indefinite"/></circle>`,
    text(W - 24 - stw / 2 + 6, 35, status, 10, stColor, MONO, 700, "middle", 'letter-spacing="1"'),
  ];

  if (badge) {
    const bx = Math.round(24 + name.length * 14.4 + 14);
    const bw = Math.ceil(badge.length * 7.2 + 24);
    out.push(
      `<g transform="translate(${bx} 52)">` +
        `<rect width="${bw}" height="23" rx="11.5" fill="${PURPLE_200}" fill-opacity=".22" stroke="${PURPLE_100}" stroke-opacity=".7"/>` +
        text(bw / 2, 15.5, badge, 10, PURPLE_100, MONO, 700, "middle", 'letter-spacing="1"') +
        `</g>`
    );
  }

  lines.forEach((line, i) => {
    out.push(text(24, 102 + i * 21, line, 14, TEXT_SUB, SANS, 400));
  });

  out.push(chips(24, H - 44, stack, color, 7, 11));

  save(`project-${slug}.svg`, svg(W, H, out.join("\n"), `${name}: ${desc}`));
}

const PROJECTS = [
  [
    "rankedly",
    "FULL-STACK · CURATION",
    "RankedLy",
    "Full-stack platform to curate, rank and share custom lists (games, movies & music) with IGDB, TMDB, Deezer and Better-Auth.",
    ["React Router", "TypeScript", "PostgreSQL", "Docker"],
    PURPLE_100,
    "LIVE",
    "★ FEATURED",
  ],
  [
    "tga",
    "FULL-STACK · REAL-TIME",
    "TGA Winners",
    "The Game Awards prediction pool with live SSE scoring, 5×5 Bingo, predictions, 2014–2025 archive and anti-spoiler quiz.",
    ["React", "Node.js", "SQLite", "SSE"],
    GOLD,
    "PUBLIC",
    null,
  ],
  [
    "aurora",
    "OPEN SOURCE · LOCAL-FIRST",
    "Aurora Finance",
    "100% local personal finance platform with OFX/CSV/PDF import, hybrid categorization with optional AI and local SQLite.",
    ["Next.js", "TypeScript", "Drizzle", "SQLite"],
    EMERALD,
    "PUBLIC",
    null,
  ],
  [
    "gridvideo",
    "FRONTEND · ZERO-DEPS",
    "GridVideo",
    "Lightweight zero-dependency multi-stream video matrix player in vanilla JavaScript with sync, playlists and freeform windows.",
    ["JavaScript", "HTML5", "CSS3"],
    CYAN,
    "PUBLIC",
    null,
  ],
  [
    "links",
    "FULL-STACK · SSR",
    "Links",
    "Minimalist bookmarking wall for web links and media with automatic rich previews, tags, people and full-text search.",
    ["React Router", "TypeScript", "Postgres", "Drizzle"],
    "#c084fc",
    "PUBLIC",
    null,
  ],
  [
    "portfolio",
    "WEB · BILINGUAL EN/PT",
    "Portfolio",
    "Personal portfolio featuring a dark purple glassmorphism design, dark/light mode, i18n internationalization and smooth motion.",
    ["Next.js", "Tailwind CSS", "i18n"],
    PINK,
    "LIVE",
    null,
  ],
];

function footer() {
  const W = 1200;
  const H = 156;
  const body = `
<defs>
  <linearGradient id="waveGrad" x1="0" x2="1">
    <stop offset="0" stop-color="${PURPLE_300}"/>
    <stop offset=".5" stop-color="${PURPLE_200}"/>
    <stop offset="1" stop-color="${PURPLE_100}"/>
  </linearGradient>
</defs>
<path fill="url(#waveGrad)" fill-opacity=".22" d="M0 74 C 220 34 420 112 620 74 S 1000 34 1200 74 V156 H0Z">
  <animate attributeName="d" dur="9s" repeatCount="indefinite" values="M0 74 C 220 34 420 112 620 74 S 1000 34 1200 74 V156 H0Z;M0 84 C 220 114 420 34 620 84 S 1000 114 1200 64 V156 H0Z;M0 74 C 220 34 420 112 620 74 S 1000 34 1200 74 V156 H0Z"/>
</path>
<path fill="url(#waveGrad)" fill-opacity=".38" d="M0 104 C 250 82 450 132 650 104 S 1000 82 1200 108 V156 H0Z">
  <animate attributeName="d" dur="7s" repeatCount="indefinite" values="M0 104 C 250 82 450 132 650 104 S 1000 82 1200 108 V156 H0Z;M0 110 C 250 130 450 88 650 112 S 1000 128 1200 98 V156 H0Z;M0 104 C 250 82 450 132 650 104 S 1000 82 1200 108 V156 H0Z"/>
</path>
<text x="600" y="34" text-anchor="middle" font-family="${MONO}" font-size="14">
  <tspan fill="${EMERALD}">✓</tspan><tspan fill="${MUTED}">  &lt;Linsmar Vital /&gt; · </tspan><tspan fill="${PURPLE_50}" font-weight="700">LET'S CODE! 🎇</tspan><tspan fill="${PURPLE_100}"> ▌</tspan>
</text>`;

  save("footer.svg", svg(W, H, body, "Linsmar Vital — LET'S CODE!"));
}

header();

for (const [slug, num, cmd, tag] of [
  ["about", "01", "whoami", "ABOUT"],
  ["experience", "02", "cat journey.log", "JOURNEY"],
  ["projects", "03", "ls projects/ --featured", "PROJECTS"],
  ["stack", "04", "cat stack.json", "TECH STACK"],
  ["stats", "05", "git log --stat --all", "ACTIVITY"],
  ["contact", "06", "./contact.sh", "CONTACT"],
]) {
  title(slug, num, cmd, tag);
}

about();
experience();

for (const p of PROJECTS) {
  project(...p);
}

footer();
console.log("Static English profile SVGs generated successfully.");
