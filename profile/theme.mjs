/**
 * Paleta e helpers compartilhados pelos geradores de SVG do perfil.
 * Identidade visual baseada no portfólio linsmarvital.com (dark purple glassmorphism).
 */

export const BG = "#07030e";
export const BG_DEEP = "#080411";
export const PANEL = "#0f081d";
export const PANEL2 = "#190f26";
export const BORDER = "#392259";
export const BORDER_SOFT = "#261540";

export const PURPLE_300 = "#5a378c";
export const PURPLE_200 = "#8850bf";
export const PURPLE_100 = "#d6acf2";
export const PURPLE_50 = "#fbf7ff";

export const TEXT = "#f1f5f9";
export const TEXT_SUB = "#cbd5e1";
export const MUTED = "#94a3b8";

export const EMERALD = "#34d399";
export const CYAN = "#38bdf8";
export const GOLD = "#facc15";
export const PINK = "#f472b6";
export const ORANGE = "#fb923c";

export const SANS = "'Inter','Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
export const MONO = "'JetBrains Mono','Cascadia Code',Consolas,'SF Mono',Menlo,monospace";

export function esc(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function svg(w, h, body, title = "") {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">\n` +
    `<title>${esc(title)}</title>\n` +
    `${body}\n` +
    `</svg>\n`
  );
}

export function text(
  x,
  y,
  str,
  size = 16,
  fill = TEXT,
  font = SANS,
  weight = 400,
  anchor = "start",
  extra = ""
) {
  const extraAttr = extra ? ` ${extra}` : "";
  return (
    `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" ` +
    `fill="${fill}" text-anchor="${anchor}"${extraAttr}>${esc(str)}</text>`
  );
}

export function chip(x, y, label, color = PURPLE_100, size = 11) {
  const w = Math.ceil(label.length * size * 0.65) + 20;
  const body =
    `<rect x="${x}" y="${y}" width="${w}" height="24" rx="12" fill="${color}" fill-opacity=".14" ` +
    `stroke="${color}" stroke-opacity=".48"/>` +
    text(x + w / 2, y + 16, label, size, color, MONO, 600, "middle");
  return { body, width: w };
}

export function chips(x, y, labels, color = PURPLE_100, gap = 7, size = 11) {
  let cx = x;
  const out = [];
  for (const label of labels) {
    const c = chip(cx, y, label, color, size);
    out.push(c.body);
    cx += c.width + gap;
  }
  return out.join("");
}

export function corners(w, h, pad = 12, len = 14, color = BORDER) {
  return (
    `<path d="M${pad} ${pad + len} V${pad} H${pad + len} ` +
    `M${w - pad - len} ${pad} H${w - pad} V${pad + len} ` +
    `M${pad} ${h - pad - len} V${h - pad} H${pad + len} ` +
    `M${w - pad - len} ${h - pad} H${w - pad} V${h - pad - len}" ` +
    `fill="none" stroke="${color}" stroke-width="1.5" stroke-opacity=".85"/>`
  );
}

export function wrap(str, maxChars) {
  const words = str.split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if (cur && cur.length + w.length + 1 > maxChars) {
      lines.push(cur);
      cur = w;
    } else {
      cur = cur ? `${cur} ${w}` : w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
