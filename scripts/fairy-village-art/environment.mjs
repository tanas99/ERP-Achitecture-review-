import { C, bezier, blob, blur, f, flower, leafPath, linear, radial, rng, sparkle, svg } from "./lib.mjs";

/**
 * Background of the whole village (2400×1600) and the small animated
 * environment sprites (butterfly, firefly, swaying flowers, falling leaf).
 */

export const WORLD = { width: 2400, height: 1600 };
/** Where a building's ground point sits relative to its location centre. */
export const GROUND_OFFSET = 90;
const PLAZA_RADIUS = 200;

// ---------------------------------------------------------------- geometry

function curveTo(from, to, bend) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const nx = -dy;
  const ny = dx;
  return [
    from,
    [from[0] + dx * 0.33 + nx * bend, from[1] + dy * 0.33 + ny * bend],
    [from[0] + dx * 0.66 - nx * bend * 0.6, from[1] + dy * 0.66 - ny * bend * 0.6],
    to,
  ];
}

function sample(curve, step = 10) {
  const pts = [];
  let len = 0;
  let prev = curve[0];
  for (let t = 0; t <= 1.0001; t += 0.002) {
    const p = bezier(curve[0], curve[1], curve[2], curve[3], t);
    len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    if (pts.length === 0 || len >= step) {
      pts.push(p);
      len = 0;
    }
    prev = p;
  }
  return pts;
}

const distToPolyline = (p, pts) => Math.min(...pts.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])));

function cubicD(c) {
  return `M${f(c[0][0])},${f(c[0][1])} C${f(c[1][0])},${f(c[1][1])} ${f(c[2][0])},${f(c[2][1])} ${f(c[3][0])},${f(c[3][1])}`;
}

// ---------------------------------------------------------------- symbols

function symbols() {
  let s = "";
  // flowers
  const fl = [
    ["fl-rosa", C.rosa, C.amarillo],
    ["fl-fucsia", C.fucsia, C.amarillo],
    ["fl-amarillo", C.amarillo, C.naranja],
    ["fl-blanco", C.blanco, C.amarillo],
    ["fl-naranja", C.naranja, C.blanco],
    ["fl-lila", C.lavender, C.amarillo],
  ];
  for (const [id, p, c] of fl)
    s += `<symbol id="${id}" overflow="visible"><path d="${leafPath(14, 6)}" fill="${C.leaf}" transform="rotate(-35)"/><path d="${leafPath(12, 5)}" fill="${C.moss}" transform="rotate(30)"/>${flower(p, c, 9)}</symbol>`;
  // tulip and bell spike
  s += `<symbol id="tulip" overflow="visible"><path d="M0,0 v-22" stroke="${C.leafDark}" stroke-width="2.4"/><path d="${leafPath(18, 6)}" fill="${C.leaf}" transform="rotate(-20)"/><path d="M-8,-22 q0,-16 8,-18 q8,2 8,18 q-8,6 -16,0Z" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="1.2"/><path d="M0,-40 v16" stroke="${C.rosa}" stroke-width="2"/></symbol>`;
  s += `<symbol id="bells" overflow="visible"><path d="M0,0 v-40" stroke="${C.leafDark}" stroke-width="2.4"/>${[0, 1, 2, 3, 4]
    .map((i) => `<ellipse cx="${i % 2 ? 4 : -4}" cy="${-12 - i * 7}" rx="5" ry="4" fill="${C.lavender}" stroke="${C.ink}" stroke-width="0.8"/>`)
    .join("")}</symbol>`;
  // grass tuft
  s += `<symbol id="tuft" overflow="visible"><path d="M-8,0 q-2,-10 -6,-16 M-2,0 q0,-14 -2,-22 M4,0 q2,-12 6,-18 M8,0 q4,-8 10,-10" stroke="${C.leafDark}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.7"/></symbol>`;
  // stones
  const r = rng(5);
  for (let i = 0; i < 4; i++)
    s += `<symbol id="stone${i}" overflow="visible"><path d="${blob(0, 3, 20, 10, r, 8, 0.15)}" fill="#7d6a58" opacity="0.25"/><path d="${blob(0, 0, 19, 11, r, 8, 0.15)}" fill="url(#stoneFill)" stroke="${C.stoneDark}" stroke-width="1.6"/><path d="M-10,-4 q8,-5 16,-2" stroke="#ffffff" stroke-width="2" opacity="0.6" fill="none" stroke-linecap="round"/></symbol>`;
  // mushrooms
  s += `<symbol id="mush" overflow="visible"><path d="M-4,0 v-10 h8 v10Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="1.4"/><path d="M-12,-9 q12,-18 24,0Z" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="1.4"/><circle cx="-4" cy="-13" r="2" fill="#fff"/><circle cx="4" cy="-11" r="1.6" fill="#fff"/></symbol>`;
  // trees
  const tree = (id, canopy, canopyLight, accent, seed, blossom = false) => {
    const tr = rng(seed);
    let t = `<symbol id="${id}" overflow="visible"><ellipse cx="0" cy="4" rx="70" ry="16" fill="#3f5a33" opacity="0.25"/>`;
    t += `<path d="M-14,0 C-10,-40 -22,-70 -8,-110 L8,-110 C20,-70 10,-40 16,0Z" fill="url(#trunk)" stroke="${C.ink}" stroke-width="2.4"/>`;
    t += `<path d="M-4,-80 C-20,-96 -36,-100 -44,-110 M6,-90 C20,-104 34,-108 42,-120" stroke="${C.barkDark}" stroke-width="7" stroke-linecap="round" fill="none"/>`;
    const lobes = [
      [-48, -130, 44],
      [0, -160, 56],
      [48, -132, 44],
      [-24, -110, 40],
      [28, -108, 40],
    ];
    for (const [x, y, rr] of lobes) t += `<path d="${blob(x, y, rr, rr * 0.86, tr, 9, 0.1)}" fill="${canopy}" stroke="${C.ink}" stroke-width="2" stroke-opacity="0.55"/>`;
    for (const [x, y, rr] of lobes) t += `<path d="${blob(x - rr * 0.2, y - rr * 0.25, rr * 0.55, rr * 0.4, tr, 8, 0.12)}" fill="${canopyLight}" opacity="0.8"/>`;
    for (let i = 0; i < (blossom ? 16 : 7); i++) {
      const [x, y, rr] = lobes[i % lobes.length];
      const px = x + (tr() - 0.5) * rr * 1.4;
      const py = y + (tr() - 0.5) * rr * 1.2;
      t += blossom
        ? `<g transform="translate(${f(px)},${f(py)})">${flower(accent, C.amarillo, 6, 5, tr() * 60)}</g>`
        : `<circle cx="${f(px)}" cy="${f(py)}" r="5" fill="${accent}" stroke="${C.ink}" stroke-width="1" stroke-opacity="0.6"/>`;
    }
    return t + `</symbol>`;
  };
  s += tree("tree-green", C.leaf, C.moss, C.fucsia, 9);
  s += tree("tree-blossom", C.rosa, C.petal, C.blanco, 13, true);
  s += tree("tree-gold", "#c9cf7a", C.amarillo, C.naranja, 17);
  // bush
  s += `<symbol id="bush" overflow="visible"><path d="${blob(0, -14, 36, 22, rng(3), 10, 0.14)}" fill="${C.leafDark}" stroke="${C.ink}" stroke-width="1.6" stroke-opacity="0.5"/><path d="${blob(-6, -20, 22, 12, rng(4), 8, 0.14)}" fill="${C.leaf}" opacity="0.9"/>${[
    [-14, -18],
    [8, -24],
    [18, -12],
  ]
    .map(([x, y]) => `<g transform="translate(${x},${y})">${flower(C.blanco, C.rosa, 5)}</g>`)
    .join("")}</symbol>`;
  // path lantern
  s += `<symbol id="lamp" overflow="visible"><circle cx="0" cy="-30" r="22" fill="url(#lampGlow)"/><path d="M0,0 v-26" stroke="${C.barkDark}" stroke-width="3"/><path d="M-6,-26 h12 l-2,-12 h-8Z" fill="${C.amarillo}" stroke="${C.ink}" stroke-width="1.4"/><path d="M-7,-38 l7,-6 l7,6Z" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="1.2"/></symbol>`;
  return s;
}

// ---------------------------------------------------------------- background

export function background(locations) {
  const r = rng(2026);
  const plaza = locations.find((l) => l.id === "plaza").position;
  const plazaC = [plaza.x, plaza.y + 40];

  const defs =
    linear("meadow", [
      [0, "#d7e8bb"],
      [0.5, "#c3dca0"],
      [1, "#abc985"],
    ]) +
    radial("sun", [
      [0, "#fff8d8", 0.85],
      [0.5, "#fff1b8", 0.35],
      [1, "#fff1b8", 0],
    ]) +
    radial("rosyHaze", [
      [0, C.petal, 0.55],
      [1, C.petal, 0],
    ]) +
    radial("vignette", [
      [0.55, "#3b5534", 0],
      [1, "#3b5534", 0.35],
    ]) +
    radial("lampGlow", [
      [0, C.glow, 0.9],
      [1, C.glow, 0],
    ]) +
    radial("cobble", [
      [0, "#f4ead8"],
      [1, "#e2d2b8"],
    ]) +
    linear("stoneFill", [
      [0, "#f7f0e4"],
      [1, C.stone],
    ]) +
    linear("trunk", [
      [0, "#a57454"],
      [1, C.barkDark],
    ], 0, 0, 1, 0) +
    linear("waterG", [
      [0, "#c8f0f8"],
      [1, "#7cc6de"],
    ]) +
    linear("cliff", [
      [0, "#c9b8c9"],
      [1, "#8f7f96"],
    ]) +
    blur("soft4", 4) +
    blur("soft12", 12) +
    symbols();

  let out = `<rect width="${WORLD.width}" height="${WORLD.height}" fill="url(#meadow)"/>`;
  // big soft lighting
  out += `<ellipse cx="300" cy="120" rx="900" ry="700" fill="url(#sun)"/>`;
  out += `<ellipse cx="2100" cy="300" rx="700" ry="500" fill="url(#rosyHaze)"/>`;
  // meadow texture: gentle darker and lighter patches
  for (let i = 0; i < 26; i++) {
    const x = r() * WORLD.width;
    const y = r() * WORLD.height;
    out += `<path d="${blob(x, y, 120 + r() * 160, 60 + r() * 90, r, 9, 0.2)}" fill="${r() > 0.5 ? "#b8d391" : "#dcebc2"}" opacity="0.45" filter="url(#soft12)"/>`;
  }

  // waterfall + stream
  const pool = [270, 250];
  const pond = [plaza.x - 330, plaza.y - 70];
  const stream = curveTo(pool, pond, 0.22);
  const streamPts = sample(stream, 12);
  out += `<path d="M120,40 C140,120 170,200 200,240 C260,270 320,270 360,230 C380,170 390,100 400,30Z" fill="url(#cliff)" stroke="${C.ink}" stroke-width="3" stroke-opacity="0.5"/>`;
  for (let i = 0; i < 9; i++) out += `<path d="${blob(150 + r() * 230, 60 + r() * 170, 26 + r() * 18, 16 + r() * 10, r, 8, 0.2)}" fill="${r() > 0.5 ? "#a693ab" : "#b9a8bd"}" stroke="${C.ink}" stroke-width="1.4" stroke-opacity="0.4"/>`;
  for (let i = 0; i < 12; i++) out += `<path d="${blob(140 + r() * 260, 40 + r() * 190, 16, 9, r, 7, 0.2)}" fill="${C.moss}" opacity="0.9"/>`;
  out += `<path d="M246,30 C250,100 256,170 262,236 L296,236 C292,170 290,100 292,30Z" fill="url(#waterG)" opacity="0.95"/>`;
  for (let i = 0; i < 6; i++) out += `<path d="M${252 + i * 7},${40 + r() * 20} V${200 + r() * 30}" stroke="#ffffff" stroke-width="2.4" opacity="0.7" stroke-linecap="round"/>`;
  out += `<path d="${cubicD(stream)}" stroke="${C.stoneDark}" stroke-width="70" fill="none" stroke-linecap="round" opacity="0.5"/>`;
  out += `<path d="${cubicD(stream)}" stroke="url(#waterG)" stroke-width="54" fill="none" stroke-linecap="round"/>`;
  out += `<path d="${cubicD(stream)}" stroke="#ffffff" stroke-width="6" fill="none" stroke-dasharray="26 46" opacity="0.6" stroke-linecap="round"/>`;
  out += `<ellipse cx="${pool[0]}" cy="${pool[1]}" rx="90" ry="40" fill="url(#waterG)" stroke="${C.stoneDark}" stroke-width="6"/>`;
  out += `<ellipse cx="${pool[0]}" cy="${pool[1] - 6}" rx="60" ry="14" fill="#ffffff" opacity="0.5" filter="url(#soft4)"/>`;
  out += `<ellipse cx="${f(pond[0])}" cy="${f(pond[1])}" rx="80" ry="40" fill="url(#waterG)" stroke="${C.stoneDark}" stroke-width="6"/>`;
  for (const [x, y] of [
    [pond[0] - 30, pond[1] + 6],
    [pond[0] + 34, pond[1] - 8],
  ])
    out += `<g transform="translate(${f(x)},${f(y)})"><ellipse rx="16" ry="7" fill="${C.leaf}" stroke="${C.ink}" stroke-width="1.4"/><g transform="translate(0,-4)">${flower(C.rosa, C.amarillo, 7, 6)}</g></g>`;

  // stone paths from the plaza to each door
  const paths = [];
  locations
    .filter((l) => l.id !== "plaza")
    .forEach((l, i) => {
      const door = [l.position.x, l.position.y + GROUND_OFFSET - 4];
      const dir = [door[0] - plazaC[0], door[1] - plazaC[1]];
      const len = Math.hypot(dir[0], dir[1]);
      const start = [plazaC[0] + (dir[0] / len) * (PLAZA_RADIUS - 30), plazaC[1] + (dir[1] / len) * (PLAZA_RADIUS - 30) * 0.6];
      const c = curveTo(start, door, (i % 2 ? 1 : -1) * 0.12);
      paths.push(sample(c, 10));
      out += `<path d="${cubicD(c)}" stroke="#ead9b4" stroke-width="78" fill="none" stroke-linecap="round" opacity="0.75" filter="url(#soft4)"/>`;
    });
  // bridges where a path crosses the stream
  const bridges = [];
  for (const pts of paths) {
    const hit = pts.find((p) => distToPolyline(p, streamPts) < 14 && Math.hypot(p[0] - pond[0], p[1] - pond[1]) > 110);
    if (hit) bridges.push(hit);
  }
  // stepping stones
  for (const pts of paths) {
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      acc += 10;
      if (acc < 40) continue;
      acc = 0;
      const p = pts[i];
      if (distToPolyline(p, streamPts) < 50) continue;
      const jitter = (r() - 0.5) * 18;
      const ang = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
      out += `<use href="#stone${Math.floor(r() * 4)}" transform="translate(${f(p[0] - Math.sin(ang) * jitter)},${f(p[1] + Math.cos(ang) * jitter)}) rotate(${f((ang * 180) / Math.PI + (r() - 0.5) * 20)}) scale(${f(0.9 + r() * 0.4)})"/>`;
    }
  }
  for (const [x, y] of bridges) {
    out += `<g transform="translate(${f(x)},${f(y)}) rotate(-25)"><ellipse cx="0" cy="10" rx="70" ry="16" fill="#3d2a33" opacity="0.18"/><path d="M-64,-26 Q0,-50 64,-26 L64,26 Q0,6 -64,26Z" fill="#c99c72" stroke="${C.ink}" stroke-width="3"/>${[-48, -24, 0, 24, 48]
      .map((dx) => `<path d="M${dx},${f(-30 - (1 - (dx / 64) ** 2) * 10)} V${f(22 - (1 - (dx / 64) ** 2) * 10)}" stroke="${C.bark}" stroke-width="2"/>`)
      .join("")}<path d="M-64,-26 Q0,-50 64,-26" stroke="${C.barkDark}" stroke-width="6" fill="none"/><path d="M-64,26 Q0,6 64,26" stroke="${C.barkDark}" stroke-width="6" fill="none"/></g>`;
  }

  // cobbled plaza
  out += `<ellipse cx="${plazaC[0]}" cy="${plazaC[1]}" rx="${PLAZA_RADIUS + 14}" ry="${(PLAZA_RADIUS + 14) * 0.62}" fill="#d8c7a7" opacity="0.6" filter="url(#soft4)"/>`;
  out += `<ellipse cx="${plazaC[0]}" cy="${plazaC[1]}" rx="${PLAZA_RADIUS}" ry="${PLAZA_RADIUS * 0.62}" fill="url(#cobble)" stroke="${C.stoneDark}" stroke-width="4"/>`;
  for (let ring = 1; ring <= 4; ring++) {
    const rx = (PLAZA_RADIUS * ring) / 4.4;
    out += `<ellipse cx="${plazaC[0]}" cy="${plazaC[1]}" rx="${f(rx)}" ry="${f(rx * 0.62)}" fill="none" stroke="${C.stoneDark}" stroke-width="2" stroke-dasharray="18 6" opacity="0.6"/>`;
  }
  // lamps around the plaza
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    out += `<use href="#lamp" transform="translate(${f(plazaC[0] + Math.cos(a) * (PLAZA_RADIUS + 26))},${f(plazaC[1] + Math.sin(a) * (PLAZA_RADIUS + 26) * 0.62)})"/>`;
  }

  // keep-out zones for decoration
  const footprints = locations.map((l) => ({ x: l.position.x, y: l.position.y + GROUND_OFFSET - 120, rx: 190, ry: 210 }));
  const free = (x, y, margin = 0) =>
    footprints.every((b) => ((x - b.x) / (b.rx + margin)) ** 2 + ((y - b.y) / (b.ry + margin)) ** 2 > 1) &&
    paths.every((pts) => distToPolyline([x, y], pts) > 52 + margin) &&
    distToPolyline([x, y], streamPts) > 46 + margin &&
    ((x - plazaC[0]) / (PLAZA_RADIUS + 40)) ** 2 + ((y - plazaC[1]) / ((PLAZA_RADIUS + 40) * 0.62)) ** 2 > 1 &&
    !(x < 430 && y < 320);

  // place decoration in depth order (sorted by y)
  const items = [];
  // a forest edge along the top and sides, and some trees inside
  for (let x = 380; x < WORLD.width + 60; x += 120 + r() * 60) items.push(["tree", x, 30 + r() * 70, 0.9 + r() * 0.4]);
  for (let y = 360; y < WORLD.height; y += 150 + r() * 60) {
    items.push(["tree", -10 + r() * 40, y, 0.9 + r() * 0.3]);
    items.push(["tree", WORLD.width - 30 + r() * 40, y, 0.9 + r() * 0.3]);
  }
  for (let i = 0; i < 400 && items.filter((t) => t[0] === "tree").length < 70; i++) {
    const x = 80 + r() * (WORLD.width - 160);
    const y = 160 + r() * (WORLD.height - 200);
    if (free(x, y - 40, 70)) items.push(["tree", x, y, 0.75 + r() * 0.35]);
  }
  // flower patches: clusters read as planted beds rather than noise
  for (let i = 0; i < 170; i++) {
    const cx = r() * WORLD.width;
    const cy = r() * WORLD.height;
    const kind = r();
    const n = 4 + Math.floor(r() * 7);
    for (let j = 0; j < n; j++) {
      const x = cx + (r() - 0.5) * 90;
      const y = cy + (r() - 0.5) * 50;
      if (!free(x, y)) continue;
      const k = r();
      const type = kind < 0.12 ? "bush" : kind < 0.2 ? "mush" : k < 0.15 ? "tuft" : kind < 0.35 ? "tulip" : kind < 0.45 ? "bells" : "flower";
      items.push([type, x, y, 0.8 + r() * 0.6]);
    }
  }
  for (let i = 0; i < 260; i++) {
    const x = r() * WORLD.width;
    const y = r() * WORLD.height;
    if (free(x, y)) items.push(["tuft", x, y, 0.8 + r() * 0.5]);
  }
  // flower borders along every path
  for (const pts of paths)
    for (let i = 4; i < pts.length - 6; i += 3) {
      const p = pts[i];
      for (const side of [-1, 1]) {
        const q = pts[i + 1];
        const ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
        const d = 58 + r() * 16;
        const x = p[0] - Math.sin(ang) * d * side;
        const y = p[1] + Math.cos(ang) * d * side;
        if (r() < 0.55 && distToPolyline([x, y], streamPts) > 40) items.push([r() < 0.15 ? "tuft" : "flower", x, y, 0.8 + r() * 0.4]);
      }
    }
  items.sort((a, b) => a[2] - b[2]);
  const flowerIds = ["fl-rosa", "fl-fucsia", "fl-amarillo", "fl-blanco", "fl-naranja", "fl-lila"];
  const treeIds = ["tree-green", "tree-green", "tree-blossom", "tree-gold"];
  for (const [kind, x, y, s] of items) {
    const id =
      kind === "flower" ? flowerIds[Math.floor(r() * flowerIds.length)] : kind === "tree" ? treeIds[Math.floor(r() * treeIds.length)] : kind;
    out += `<use href="#${id}" transform="translate(${f(x)},${f(y)}) scale(${f(s)})"/>`;
  }

  // soft light rays from the top-left and an edge vignette
  for (let i = 0; i < 5; i++)
    out += `<path d="M${f(80 + i * 120)},-40 L${f(500 + i * 260)},${f(900 + i * 80)} L${f(560 + i * 260)},${f(900 + i * 80)} L${f(150 + i * 120)},-40Z" fill="#fffbe0" opacity="0.08"/>`;
  out += `<rect width="${WORLD.width}" height="${WORLD.height}" fill="url(#vignette)"/>`;
  for (let i = 0; i < 40; i++) out += sparkle(r() * WORLD.width, r() * WORLD.height, 3 + r() * 5, "#fffbe6", 0.5 + r() * 0.4);

  return { svg: svg(WORLD.width, WORLD.height, out, defs), bridges, pond };
}

// ---------------------------------------------------------------- animated sprites

export function butterfly(colour, accent) {
  const body = `<g stroke="${C.ink}" stroke-width="1.6" stroke-linejoin="round">
<path d="M32,30 C16,6 2,10 4,22 C6,32 20,34 32,32Z" fill="${colour}"/>
<path d="M32,32 C20,36 10,46 16,52 C22,56 30,44 32,34Z" fill="${accent}"/>
<path d="M32,30 C48,6 62,10 60,22 C58,32 44,34 32,32Z" fill="${colour}"/>
<path d="M32,32 C44,36 54,46 48,52 C42,56 34,44 32,34Z" fill="${accent}"/>
</g><circle cx="14" cy="20" r="3" fill="#ffffff" opacity="0.8"/><circle cx="50" cy="20" r="3" fill="#ffffff" opacity="0.8"/>
<path d="M32,22 v20" stroke="${C.ink}" stroke-width="3.4" stroke-linecap="round"/><path d="M32,22 q-4,-8 -8,-10 M32,22 q4,-8 8,-10" stroke="${C.ink}" stroke-width="1.4" fill="none"/>`;
  return svg(64, 60, body);
}

export function firefly() {
  const defs = radial("ff", [
    [0, "#fffde8", 1],
    [0.25, C.glow, 0.9],
    [1, C.amarillo, 0],
  ]);
  return svg(48, 48, `<circle cx="24" cy="24" r="24" fill="url(#ff)"/>`, defs);
}

export function swayFlower(kind) {
  const defs = "";
  const variants = {
    rosa: [C.rosa, C.amarillo],
    fucsia: [C.fucsia, C.amarillo],
    amarillo: [C.amarillo, C.naranja],
  };
  const [p, c] = variants[kind];
  const body = `<path d="M40,120 C38,90 44,60 40,34" stroke="${C.leafDark}" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="${leafPath(34, 12)}" fill="${C.leaf}" stroke="${C.leafDark}" stroke-width="1.4" transform="translate(40,96) rotate(-50)"/>
<path d="${leafPath(28, 10)}" fill="${C.moss}" stroke="${C.leafDark}" stroke-width="1.4" transform="translate(41,80) rotate(45)"/>
<g transform="translate(40,32)" stroke="${C.ink}" stroke-width="1.4">${flower(p, c, 26, 6)}</g>`;
  return svg(80, 122, body, defs);
}

export function fallingLeaf(colour) {
  return svg(30, 30, `<path d="${leafPath(26, 9)}" fill="${colour}" stroke="${C.leafDark}" stroke-width="1.2" transform="translate(15,28)"/><path d="M15,28 V6" stroke="${C.leafDark}" stroke-width="1" opacity="0.7"/>`);
}
