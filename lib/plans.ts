const FONT = "var(--font-sans), Inter, sans-serif";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function frame(inner: string, caption: string): string {
  return `<svg viewBox="0 0 600 420" xmlns="http://www.w3.org/2000/svg">
  <rect width="600" height="420" fill="#f7f5f0"/>
  ${inner}
  <g fill="#1d1d1b" font-family="${FONT}" font-size="11">
    <text x="40" y="390">${escapeXml(caption)}</text>
    <line x1="430" y1="386" x2="550" y2="386" stroke="#1d1d1b"/>
    <text x="430" y="404">0     2     4 m</text>
  </g>
  <polygon points="560,48 570,78 550,78" fill="#1d1d1b"/>
  <text x="555" y="94" fill="#1d1d1b" font-family="${FONT}" font-size="11">N</text>
</svg>`;
}

const label = (x: number, y: number, text: string) =>
  `<text x="${x}" y="${y}" fill="#9a4e30" font-family="${FONT}" font-size="13" letter-spacing="1">${escapeXml(text)}</text>`;

export const planIds = [
  "quatre-vents",
  "grange",
  "paquier",
  "bout-du-lac",
  "fruitiere",
  "semnoz",
  "mediatheque",
  "aravis",
] as const;

export type PlanId = (typeof planIds)[number];

const plans: Record<PlanId, string> = {
  "quatre-vents": frame(
    `<g stroke="#1d1d1b" stroke-width="6" fill="none"><rect x="40" y="40" width="520" height="300"/><line x1="260" y1="40" x2="260" y2="220"/><line x1="260" y1="260" x2="260" y2="340"/><line x1="400" y1="40" x2="400" y2="160"/><line x1="400" y1="200" x2="400" y2="340"/><line x1="400" y1="200" x2="560" y2="200"/></g>
    <g stroke="#1d1d1b" stroke-width="1.5" fill="none"><path d="M260 220 A40 40 0 0 1 300 260"/><path d="M400 160 A40 40 0 0 1 440 200"/><rect x="70" y="80" width="150" height="90" stroke-dasharray="4 4"/><rect x="300" y="70" width="70" height="50"/><circle cx="480" cy="270" r="30"/></g>
    ${label(80, 300, "SÉJOUR · 42 m²")}${label(285, 300, "CUISINE")}${label(420, 110, "CHAMBRE 1")}${label(420, 330, "ATELIER")}`,
    "PLAN RDC — 1:100",
  ),
  grange: frame(
    `<g stroke="#1d1d1b" stroke-width="6" fill="none"><rect x="50" y="36" width="500" height="320"/><line x1="50" y1="210" x2="360" y2="210"/><line x1="360" y1="36" x2="360" y2="356"/><line x1="360" y1="180" x2="550" y2="180"/></g>
    <g stroke="#1d1d1b" stroke-width="1.5" fill="none"><path d="M320 210 A40 40 0 0 0 360 250"/><line x1="80" y1="70" x2="330" y2="70" stroke-dasharray="3 6"/></g>
    ${label(90, 140, "GRANGE · SÉJOUR")}${label(90, 290, "CHAMBRES")}${label(390, 110, "MEZZANINE")}${label(385, 280, "ENTRÉE")}`,
    "PLAN RDC — 1:200",
  ),
  paquier: frame(
    `<g stroke="#1d1d1b" stroke-width="6" fill="none"><rect x="40" y="50" width="250" height="280"/><rect x="310" y="50" width="250" height="280"/><line x1="40" y1="190" x2="290" y2="190"/><line x1="310" y1="190" x2="560" y2="190"/></g>
    ${label(70, 130, "T2 — SÉJOUR")}${label(70, 250, "T2 — NUIT")}${label(340, 130, "T3 — SÉJOUR")}${label(340, 250, "T3 — NUIT")}`,
    "PLAN ÉTAGE COURANT — 1:200",
  ),
  "bout-du-lac": frame(
    `<g stroke="#1d1d1b" stroke-width="6" fill="none"><rect x="36" y="90" width="528" height="200"/><line x1="250" y1="90" x2="250" y2="290"/><line x1="400" y1="90" x2="400" y2="290"/><line x1="400" y1="190" x2="564" y2="190"/></g>
    ${label(70, 200, "SÉJOUR · 48 m²")}${label(270, 200, "CUISINE")}${label(430, 150, "CHAMBRE")}${label(430, 250, "CHAMBRE")}`,
    "PLAN RDC — 1:100",
  ),
  fruitiere: frame(
    `<g stroke="#1d1d1b" stroke-width="6" fill="none"><rect x="40" y="40" width="520" height="310"/><path d="M40 150 Q300 110 560 150" fill="none"/><line x1="300" y1="150" x2="300" y2="350"/><line x1="300" y1="250" x2="560" y2="250"/></g>
    ${label(80, 110, "VOÛTE CONSERVÉE")}${label(70, 260, "ATELIER")}${label(340, 220, "LOGEMENT")}${label(340, 320, "RÉSERVE")}`,
    "PLAN RDC — 1:200",
  ),
  semnoz: frame(
    `<g stroke="#1d1d1b" stroke-width="6" fill="none"><rect x="40" y="40" width="160" height="140"/><rect x="220" y="40" width="160" height="140"/><rect x="400" y="40" width="160" height="140"/><rect x="40" y="210" width="520" height="130"/></g>
    ${label(70, 120, "CLASSE")}${label(250, 120, "CLASSE")}${label(430, 120, "CLASSE")}${label(70, 280, "PRÉAU COUVERT")}`,
    "PLAN RDC — 1:200",
  ),
  mediatheque: frame(
    `<g stroke="#1d1d1b" stroke-width="6" fill="none"><rect x="40" y="40" width="400" height="310"/><rect x="440" y="40" width="120" height="310"/><rect x="80" y="80" width="200" height="120" stroke-dasharray="4 4"/></g>
    ${label(100, 250, "SALLE DE LECTURE")}${label(455, 200, "RAYONS")}`,
    "PLAN RDC — 1:200",
  ),
  aravis: frame(
    `<g stroke="#1d1d1b" stroke-width="6" fill="none"><polygon points="80,60 520,60 560,340 40,340"/><line x1="300" y1="60" x2="320" y2="340"/><line x1="80" y1="200" x2="300" y2="210"/></g>
    ${label(110, 150, "ATELIER")}${label(110, 280, "PIÈCE DE VIE")}${label(360, 200, "CHAMBRE")}`,
    "PLAN RDC — 1:100",
  ),
};

export function isPlanId(value: string): value is PlanId {
  return (planIds as readonly string[]).includes(value);
}

export function renderPlan(id: string): string {
  if (isPlanId(id)) return plans[id];
  return plans["quatre-vents"];
}
