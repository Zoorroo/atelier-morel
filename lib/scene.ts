export const sceneTypes = ["long", "gable", "stack"] as const;
export type SceneType = (typeof sceneTypes)[number];

export type Scene = {
  seed: number;
  type: SceneType;
  sky: [string, string];
  sunx?: number;
  ground?: string;
  ground2?: string;
  m1?: string;
  m2?: string;
  mtn?: boolean;
  wall?: string;
  wall2?: string;
  wood?: string;
  wood2?: string;
  h?: number;
};

const HEX = /^#[0-9a-fA-F]{6}$/;

function color(value: string | undefined, fallback: string): string {
  return value && HEX.test(value) ? value : fallback;
}

export const homeHero: Scene = {
  seed: 1,
  type: "long",
  sky: ["#b9c6cc", "#f0ece2"],
  h: 760,
};

/** Procedural elevation. Ported from the project mockup, with stable ids. */
export function renderScene(scene: Scene, uid: string): string {
  const width = 1200;
  const height = scene.h ?? 760;
  const sky = [color(scene.sky[0], "#cfd8dc"), color(scene.sky[1], "#eef1ee")];
  const id = `s${uid.replace(/[^a-z0-9]/gi, "")}`;
  const mountains = scene.mtn ?? true;
  const ground = color(scene.ground, "#9aa58a");
  const groundDeep = color(scene.ground2, "#6f7a5f");
  const wall = color(scene.wall, "#d9d4ca");
  const wallDeep = color(scene.wall2, "#bdb6a9");
  const wood = color(scene.wood, "#a8784c");
  const woodDeep = color(scene.wood2, "#7d5534");
  const farMountain = color(scene.m1, "#a9b4b8");
  const nearMountain = color(scene.m2, "#7f8d84");
  const sun = typeof scene.sunx === "number" ? Math.min(1, Math.max(0, scene.sunx)) : 0.8;
  const seed = Number.isFinite(scene.seed) ? scene.seed : 1;

  let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice"><defs>
  <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
  <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ground}"/><stop offset="1" stop-color="${groundDeep}"/></linearGradient>
  <linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b3a42"/><stop offset=".55" stop-color="#55707c"/><stop offset=".56" stop-color="#7f99a3"/><stop offset="1" stop-color="#34474f"/></linearGradient>
  <linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${wall}"/><stop offset="1" stop-color="${wallDeep}"/></linearGradient>
  <linearGradient id="${id}t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${wood}"/><stop offset="1" stop-color="${woodDeep}"/></linearGradient>
  <pattern id="${id}p" width="14" height="10" patternUnits="userSpaceOnUse"><rect width="14" height="10" fill="url(#${id}t)"/><line x1="13" y1="0" x2="13" y2="10" stroke="rgba(0,0,0,.18)" stroke-width="2"/></pattern>
  <radialGradient id="${id}sun" cx="${sun}" cy=".15" r=".6"><stop offset="0" stop-color="rgba(255,240,210,.65)"/><stop offset="1" stop-color="rgba(255,240,210,0)"/></radialGradient>
  </defs><rect width="${width}" height="${height}" fill="url(#${id}s)"/><rect width="${width}" height="${height}" fill="url(#${id}sun)"/>`;

  if (mountains) {
    svg += `<path d="M0 ${height * 0.52} L180 ${height * 0.36} L330 ${height * 0.47} L520 ${height * 0.28} L700 ${height * 0.45} L860 ${height * 0.33} L1040 ${height * 0.46} L1200 ${height * 0.38} L1200 ${height * 0.62} L0 ${height * 0.62}Z" fill="${farMountain}" opacity=".7"/>`;
    svg += `<path d="M0 ${height * 0.58} L240 ${height * 0.46} L420 ${height * 0.55} L640 ${height * 0.43} L880 ${height * 0.56} L1200 ${height * 0.47} L1200 ${height * 0.66} L0 ${height * 0.66}Z" fill="${nearMountain}" opacity=".85"/>`;
  }

  const groundY = height * 0.7;
  svg += `<rect y="${groundY}" width="${width}" height="${height - groundY}" fill="url(#${id}g)"/>`;

  for (let index = 0; index < 9; index += 1) {
    const x = (index * 157 + seed * 53) % width;
    const tree = 60 + ((index * 37 + seed * 11) % 70);
    const fill = index % 2 ? "#56634c" : "#4a5642";
    svg += `<ellipse cx="${x}" cy="${groundY - tree / 2 + 6}" rx="${tree * 0.32}" ry="${tree / 2}" fill="${fill}" opacity=".9"/><rect x="${x - 2}" y="${groundY - 8}" width="4" height="12" fill="#3c3a30"/>`;
  }

  if (scene.type === "gable") {
    svg += `<polygon points="330,${groundY + 40} 900,${groundY + 40} 960,${groundY + 75} 280,${groundY + 75}" fill="rgba(0,0,0,.2)"/>
    <polygon points="340,${groundY + 40} 340,${groundY - 170} 520,${groundY - 330} 700,${groundY - 170} 700,${groundY + 40}" fill="url(#${id}p)"/>
    <polygon points="700,${groundY + 40} 700,${groundY - 170} 900,${groundY - 170} 900,${groundY + 40}" fill="url(#${id}c)"/>
    <polygon points="520,${groundY - 330} 700,${groundY - 170} 900,${groundY - 170} 720,${groundY - 330}" fill="#3b3833"/>
    <polygon points="330,${groundY - 165} 520,${groundY - 340} 530,${groundY - 330} 345,${groundY - 160}" fill="#2a2724"/>
    <polygon points="440,${groundY + 40} 440,${groundY - 150} 520,${groundY - 220} 600,${groundY - 150} 600,${groundY + 40}" fill="url(#${id}w)"/>
    <rect x="740" y="${groundY - 120}" width="120" height="110" fill="url(#${id}w)"/>`;
  } else if (scene.type === "stack") {
    svg += `<polygon points="380,${groundY + 40} 860,${groundY + 40} 920,${groundY + 70} 330,${groundY + 70}" fill="rgba(0,0,0,.2)"/>
    <rect x="390" y="${groundY - 200}" width="440" height="240" fill="url(#${id}c)"/>
    <rect x="350" y="${groundY - 380}" width="380" height="180" fill="url(#${id}p)"/>
    <rect x="390" y="${groundY - 345}" width="300" height="110" fill="url(#${id}w)"/>
    <rect x="430" y="${groundY - 150}" width="150" height="190" fill="url(#${id}w)"/>
    <rect x="620" y="${groundY - 150}" width="170" height="90" fill="url(#${id}w)"/>
    <rect x="340" y="${groundY - 392}" width="400" height="12" fill="#2d2a26"/>`;
  } else {
    svg += `<polygon points="250,${groundY + 40} 1010,${groundY + 40} 1060,${groundY + 70} 210,${groundY + 70}" fill="rgba(0,0,0,.18)"/>
    <rect x="260" y="${groundY - 150}" width="420" height="190" fill="url(#${id}c)"/>
    <rect x="300" y="${groundY - 110}" width="340" height="120" fill="url(#${id}w)"/>
    ${[0, 1, 2, 3].map((pane) => `<rect x="${300 + pane * 85}" y="${groundY - 110}" width="3" height="120" fill="#1e2a30"/>`).join("")}
    <rect x="560" y="${groundY - 250}" width="460" height="130" fill="url(#${id}p)"/>
    <rect x="600" y="${groundY - 225}" width="260" height="80" fill="url(#${id}w)"/>
    <rect x="550" y="${groundY - 262}" width="480" height="14" fill="#2d2a26"/>
    <rect x="250" y="${groundY - 162}" width="440" height="12" fill="#2d2a26"/>
    <rect x="700" y="${groundY - 120}" width="10" height="160" fill="#3a3530"/>`;
  }

  svg += `<rect y="${groundY + 70}" width="${width}" height="2" fill="rgba(255,255,255,.15)"/></svg>`;
  return svg;
}
