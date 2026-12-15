import { C, blob, f, flower, leafPath, linear, radial, rng, softShadow, sparkle, svg } from "./lib.mjs";

/**
 * The ten buildings of the village. Each is a 400×400 SVG whose ground point is
 * at (200, 372): the map anchors every building sprite there.
 */

const W = 400;
const H = 400;
const GROUND = 372;

/** Grass, flowers and a soft shadow at the foot of a building. */
function base(seed, width = 300, flowersAt = []) {
  const r = rng(seed);
  let out = `<ellipse cx="200" cy="${GROUND}" rx="${width / 2}" ry="22" fill="#4f6b3f" opacity="0.28" filter="url(#bshadow)"/>`;
  out += `<path d="${blob(200, GROUND - 4, width / 2 - 8, 16, r, 12, 0.12)}" fill="url(#grassBase)"/>`;
  for (let i = 0; i < 26; i++) {
    const x = 200 - width / 2 + 14 + r() * (width - 28);
    const y = GROUND - 8 + r() * 12;
    const h = 8 + r() * 10;
    out += `<path d="M${f(x)},${f(y)} q${f(-2 + r() * 4)},${f(-h / 2)} ${f(-3 + r() * 6)},${f(-h)}" stroke="${r() > 0.5 ? C.leaf : C.moss}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
  }
  const palette = [C.rosa, C.fucsia, C.amarillo, C.blanco, C.naranja, C.lavender];
  for (const [x, y] of flowersAt) {
    for (let i = 0; i < 4; i++) {
      const fx = x + (r() - 0.5) * 34;
      const fy = y + (r() - 0.5) * 10;
      out += `<g transform="translate(${f(fx)},${f(fy)})"><path d="${leafPath(12, 5)}" fill="${C.leaf}" transform="rotate(${f(-40 + r() * 80)})"/>${flower(
        palette[Math.floor(r() * palette.length)],
        C.gold,
        5 + r() * 3,
        5,
        r() * 60,
      )}</g>`;
    }
  }
  return out;
}

const commonDefs = () =>
  softShadow("bshadow", 0, 6, 0.5) +
  softShadow("lift", 5, 5, 0.25) +
  linear("grassBase", [
    [0, C.moss],
    [1, C.leaf],
  ]) +
  radial("windowGlow", [
    [0, "#fffbe0"],
    [0.6, C.amarillo],
    [1, C.naranja],
  ]) +
  radial("halo", [
    [0, C.glow, 0.85],
    [1, C.glow, 0],
  ]);

const glowWindow = (x, y, w, h, frame = C.ink) =>
  `<circle cx="${f(x + w / 2)}" cy="${f(y + h / 2)}" r="${f(Math.max(w, h))}" fill="url(#halo)" opacity="0.55"/>
<path d="M${f(x)},${f(y + h)} V${f(y + w / 2)} A${f(w / 2)},${f(w / 2)} 0 0 1 ${f(x + w)},${f(y + w / 2)} V${f(y + h)}Z" fill="url(#windowGlow)" stroke="${frame}" stroke-width="3"/>
<path d="M${f(x + w / 2)},${f(y + 2)} V${f(y + h)} M${f(x)},${f(y + h * 0.55)} H${f(x + w)}" stroke="${frame}" stroke-width="2" opacity="0.7"/>`;

const roundWindow = (x, y, r, frame = C.ink) =>
  `<circle cx="${x}" cy="${y}" r="${f(r * 2)}" fill="url(#halo)" opacity="0.5"/>
<circle cx="${x}" cy="${y}" r="${r}" fill="url(#windowGlow)" stroke="${frame}" stroke-width="3"/>
<path d="M${x - r},${y} H${x + r} M${x},${y - r} V${y + r}" stroke="${frame}" stroke-width="2" opacity="0.6"/>`;

const door = (x, y, w, h, colour = C.naranja) =>
  `<path d="M${f(x)},${f(y + h)} V${f(y + w / 2)} A${f(w / 2)},${f(w / 2)} 0 0 1 ${f(x + w)},${f(y + w / 2)} V${f(y + h)}Z" fill="${colour}" stroke="${C.ink}" stroke-width="3"/>
<path d="M${f(x + w * 0.33)},${f(y + w * 0.35)} V${f(y + h - 4)} M${f(x + w * 0.66)},${f(y + w * 0.35)} V${f(y + h - 4)}" stroke="${C.ink}" stroke-width="1.6" opacity="0.35"/>
<circle cx="${f(x + w * 0.78)}" cy="${f(y + h * 0.62)}" r="3" fill="${C.gold}" stroke="${C.ink}" stroke-width="1"/>`;

const vine = (d, r, leaves = 10, colour = C.leaf) => {
  let out = `<path d="${d}" stroke="${C.leafDark}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  return { out, r, leaves, colour };
};

/** Leaves sprinkled along a list of points. */
function leavesAt(points, r, size = 10) {
  return points
    .map(
      ([x, y]) =>
        `<path d="${leafPath(size, size * 0.45)}" fill="${r() > 0.4 ? C.leaf : C.moss}" stroke="${C.leafDark}" stroke-width="0.8" transform="translate(${f(x)},${f(y)}) rotate(${f(r() * 360)})"/>`,
    )
    .join("");
}

// ---------------------------------------------------------------- castillo
function castillo() {
  const r = rng(11);
  const defs =
    commonDefs() +
    linear("wall", [
      [0, "#ffffff"],
      [1, C.creamDark],
    ]) +
    linear("roofF", [
      [0, C.rosa],
      [1, C.fucsia],
    ], 0, 0, 1, 1) +
    linear("roofShade", [
      [0, "#ffffff", 0.35],
      [0.5, "#ffffff", 0],
    ], 0, 0, 1, 0);
  const tower = (x, top, w, roofH) => `
<rect x="${x - w / 2}" y="${top}" width="${w}" height="${GROUND - 14 - top}" rx="6" fill="url(#wall)" stroke="${C.ink}" stroke-width="3"/>
<path d="M${x - w / 2 - 8},${top + 4} L${x},${top - roofH} L${x + w / 2 + 8},${top + 4} Q${x},${top + 16} ${x - w / 2 - 8},${top + 4}Z" fill="url(#roofF)" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
<path d="M${x - w / 2 - 2},${top + 2} L${x},${top - roofH + 6} L${x - 4},${top + 8}Z" fill="url(#roofShade)"/>
<path d="M${x},${top - roofH} v-26" stroke="${C.ink}" stroke-width="2.5"/>
<path d="M${x},${top - roofH - 26} q12,4 22,0 q-6,6 0,12 q-10,4 -22,0Z" fill="${C.amarillo}" stroke="${C.ink}" stroke-width="2"/>
${[0, 1, 2]
  .map((i) => `<path d="M${x - w / 2},${top + 18 + i * 6} H${x + w / 2}" stroke="${C.creamDark}" stroke-width="1.5"/>`)
  .join("")}`;
  let body = base(12, 330, [
    [70, GROUND - 6],
    [130, GROUND - 2],
    [270, GROUND - 2],
    [330, GROUND - 6],
  ]);
  body += tower(88, 176, 64, 84) + tower(312, 176, 64, 84);
  // keep
  body += `<rect x="128" y="176" width="144" height="${GROUND - 190}" rx="8" fill="url(#wall)" stroke="${C.ink}" stroke-width="3"/>`;
  body += `<path d="M128,182 ${[0, 1, 2, 3, 4, 5]
    .map((i) => `h12 v-14 h12 v14`)
    .join(" ")}" fill="url(#wall)" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>`;
  body += tower(200, 132, 74, 96);
  body += glowWindow(186, 160, 28, 40);
  body += glowWindow(74, 214, 28, 40) + glowWindow(298, 214, 28, 40);
  body += roundWindow(160, 230, 13) + roundWindow(240, 230, 13);
  body += door(172, 272, 56, 86, C.rosa);
  body += `<path d="M164,276 A36,36 0 0 1 236,276" fill="none" stroke="${C.gold}" stroke-width="5" stroke-linecap="round"/>`;
  // banners
  body += `<path d="M138,196 h22 v48 l-11,-10 l-11,10Z" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="2"/><path d="M240,196 h22 v48 l-11,-10 l-11,10Z" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="2"/>`;
  body += `<g transform="translate(149,214)">${flower(C.amarillo, C.blanco, 7)}</g><g transform="translate(251,214)">${flower(C.amarillo, C.blanco, 7)}</g>`;
  // vines climbing the towers
  body += `<path d="M64,${GROUND - 14} C54,320 78,290 66,250 S80,200 70,170" stroke="${C.leafDark}" stroke-width="2.4" fill="none"/>`;
  body += `<path d="M336,${GROUND - 14} C346,320 322,290 334,250 S320,200 330,170" stroke="${C.leafDark}" stroke-width="2.4" fill="none"/>`;
  const pts = [];
  for (let i = 0; i < 14; i++) pts.push([60 + r() * 22, 180 + i * 12], [318 + r() * 22, 180 + i * 12]);
  body += leavesAt(pts, r, 11);
  for (let i = 0; i < 6; i++)
    body += `<g transform="translate(${f(60 + r() * 22)},${f(190 + r() * 160)})">${flower(C.rosa, C.amarillo, 6)}</g><g transform="translate(${f(318 + r() * 22)},${f(190 + r() * 160)})">${flower(C.blanco, C.rosa, 6)}</g>`;
  body += sparkle(150, 60, 8) + sparkle(110, 96, 6) + sparkle(290, 80, 7);
  return svg(W, H, body, defs);
}

// ---------------------------------------------------------------- mercado
function mercado() {
  const r = rng(21);
  const defs =
    commonDefs() +
    linear("wood", [
      [0, "#c58b62"],
      [1, C.bark],
    ]);
  let body = base(22, 320, [
    [60, GROUND - 4],
    [340, GROUND - 4],
  ]);
  // stall posts and counter
  body += `<rect x="78" y="150" width="14" height="${GROUND - 160}" rx="4" fill="url(#wood)" stroke="${C.ink}" stroke-width="2.5"/>`;
  body += `<rect x="308" y="150" width="14" height="${GROUND - 160}" rx="4" fill="url(#wood)" stroke="${C.ink}" stroke-width="2.5"/>`;
  body += `<rect x="70" y="262" width="260" height="${GROUND - 276}" rx="10" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`;
  for (let i = 0; i < 6; i++) body += `<path d="M${f(92 + i * 42)},266 v${GROUND - 284}" stroke="${C.creamDark}" stroke-width="3"/>`;
  body += `<rect x="62" y="252" width="276" height="18" rx="8" fill="${C.rosa}" stroke="${C.ink}" stroke-width="3"/>`;
  // goods: cakes and cupcakes on the counter
  const cupcake = (x, y, frosting) =>
    `<path d="M${x - 11},${y} l4,16 h14 l4,-16Z" fill="${C.naranja}" stroke="${C.ink}" stroke-width="2"/><path d="M${x - 13},${y} q0,-14 13,-16 q13,2 13,16Z" fill="${frosting}" stroke="${C.ink}" stroke-width="2"/><circle cx="${x}" cy="${y - 17}" r="3.5" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="1.2"/>`;
  body += cupcake(102, 236, C.blanco) + cupcake(132, 236, C.rosa) + cupcake(268, 236, C.amarillo) + cupcake(298, 236, C.petal);
  body += `<ellipse cx="200" cy="250" rx="44" ry="6" fill="${C.creamDark}" stroke="${C.ink}" stroke-width="2"/>`;
  body += `<rect x="166" y="200" width="68" height="48" rx="6" fill="${C.petal}" stroke="${C.ink}" stroke-width="2.5"/><rect x="176" y="168" width="48" height="34" rx="6" fill="${C.blanco}" stroke="${C.ink}" stroke-width="2.5"/>`;
  body += `<path d="M166,212 q8,10 17,0 q8,10 17,0 q8,10 17,0 q8,10 17,0" fill="none" stroke="${C.blanco}" stroke-width="4" stroke-linecap="round"/>`;
  body += `<circle cx="200" cy="162" r="6" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="2"/>`;
  // striped awning
  let stripes = "";
  for (let i = 0; i < 8; i++) {
    const x = 54 + i * 36.5;
    stripes += `<path d="M${f(x)},150 L${f(x + 6)},96 L${f(x + 42.5)},96 L${f(x + 36.5)},150 q-18,16 -36.5,0Z" fill="${i % 2 ? C.blanco : C.rosa}" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>`;
  }
  body += `<path d="M60,96 Q200,40 340,96Z" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="3"/>` + stripes;
  // sign
  body += `<g filter="url(#lift)"><rect x="140" y="56" width="120" height="34" rx="12" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/><g transform="translate(200,73)">${flower(C.fucsia, C.amarillo, 11)}</g><g transform="translate(166,73)">${flower(C.rosa, C.blanco, 7)}</g><g transform="translate(234,73)">${flower(C.rosa, C.blanco, 7)}</g></g>`;
  // bunting
  body += `<path d="M84,150 Q200,190 316,150" fill="none" stroke="${C.ink}" stroke-width="1.5"/>`;
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const x = 84 + 232 * t;
    const y = 150 + 40 * 4 * t * (1 - t) * 0.5;
    body += `<path d="M${f(x - 8)},${f(y)} h16 l-8,14Z" fill="${[C.amarillo, C.fucsia, C.oliva][i % 3]}" stroke="${C.ink}" stroke-width="1.2"/>`;
  }
  // baskets of flowers beside the stall
  body += `<path d="M24,${GROUND - 34} h44 l-6,28 h-32Z" fill="${C.creamDark}" stroke="${C.ink}" stroke-width="2.5"/>`;
  for (let i = 0; i < 5; i++) body += `<g transform="translate(${f(30 + r() * 32)},${f(GROUND - 40 - r() * 14)})">${flower([C.rosa, C.fucsia, C.amarillo][i % 3], C.gold, 7)}</g>`;
  body += sparkle(330, 80, 7) + sparkle(72, 72, 5);
  return svg(W, H, body, defs);
}

// ---------------------------------------------------------------- tesoreria
function tesoreria() {
  const r = rng(31);
  const defs =
    commonDefs() +
    linear("acorn", [
      [0, "#f6c79b"],
      [1, "#d98d58"],
    ], 0, 0, 1, 1) +
    linear("cap", [
      [0, "#b9824f"],
      [1, C.barkDark],
    ]);
  let body = base(32, 300, [
    [80, GROUND - 4],
    [320, GROUND - 4],
  ]);
  // acorn body
  body += `<path d="M86,180 C80,290 140,${GROUND - 6} 200,${GROUND - 6} C260,${GROUND - 6} 320,290 314,180Z" fill="url(#acorn)" stroke="${C.ink}" stroke-width="3"/>`;
  body += `<path d="M108,190 C108,270 150,330 190,345" stroke="#ffffff" stroke-width="10" opacity="0.25" fill="none" stroke-linecap="round"/>`;
  // cap with scales
  body += `<path d="M70,186 C70,110 330,110 330,186 Q200,214 70,186Z" fill="url(#cap)" stroke="${C.ink}" stroke-width="3"/>`;
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 9 - row * 2; i++) {
      const x = 100 + row * 26 + i * 25;
      const y = 176 - row * 22;
      body += `<path d="M${x - 11},${y} q11,-14 22,0" fill="none" stroke="${C.barkDark}" stroke-width="2.4" opacity="0.8"/>`;
    }
  body += `<path d="M200,116 q-4,-26 14,-34" stroke="${C.barkDark}" stroke-width="7" stroke-linecap="round" fill="none"/>`;
  body += `<path d="M212,84 q16,-10 28,2 q-14,10 -28,-2Z" fill="${C.leaf}" stroke="${C.ink}" stroke-width="2"/>`;
  // round vault door with gold rim
  body += `<circle cx="200" cy="300" r="46" fill="${C.gold}" stroke="${C.ink}" stroke-width="3"/>`;
  body += `<circle cx="200" cy="300" r="36" fill="${C.naranja}" stroke="${C.ink}" stroke-width="2.5"/>`;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    body += `<circle cx="${f(200 + Math.cos(a) * 41)}" cy="${f(300 + Math.sin(a) * 41)}" r="2.6" fill="${C.ink}" opacity="0.6"/>`;
  }
  body += `<circle cx="200" cy="300" r="10" fill="${C.gold}" stroke="${C.ink}" stroke-width="2"/><path d="M200,290 v20 M190,300 h20" stroke="${C.ink}" stroke-width="2.5" stroke-linecap="round"/>`;
  body += roundWindow(138, 236, 15) + roundWindow(262, 236, 15);
  // coin sign hanging
  body += `<path d="M300,206 h40" stroke="${C.barkDark}" stroke-width="5" stroke-linecap="round"/><path d="M332,206 v14" stroke="${C.ink}" stroke-width="1.6"/>`;
  body += `<g filter="url(#lift)"><circle cx="332" cy="238" r="20" fill="${C.gold}" stroke="${C.ink}" stroke-width="2.5"/><circle cx="332" cy="238" r="14" fill="none" stroke="#fff3c4" stroke-width="2"/><g transform="translate(332,238)">${flower(C.naranja, "#fff3c4", 9, 5)}</g></g>`;
  // little coin stack
  for (let i = 0; i < 4; i++) body += `<ellipse cx="96" cy="${GROUND - 14 - i * 7}" rx="16" ry="6" fill="${C.gold}" stroke="${C.ink}" stroke-width="2"/>`;
  body += sparkle(92, 320, 6) + sparkle(332, 214, 6) + sparkle(250, 140, 5, "#fff6cc");
  return svg(W, H, body, defs);
}

// ---------------------------------------------------------------- panaderia (layer-cake cottage)
function panaderia() {
  const r = rng(41);
  const defs =
    commonDefs() +
    linear("sponge", [
      [0, "#fff4dc"],
      [1, "#f3d6a8"],
    ]) +
    linear("icing", [
      [0, "#ffd7e8"],
      [1, C.rosa],
    ]);
  let body = base(42, 330, [
    [60, GROUND - 4],
    [130, GROUND],
    [280, GROUND],
    [342, GROUND - 4],
  ]);
  const tier = (cx, top, w, h, drip) => {
    let s = `<rect x="${cx - w / 2}" y="${top}" width="${w}" height="${h}" rx="14" fill="url(#sponge)" stroke="${C.ink}" stroke-width="3"/>`;
    let d = `M${cx - w / 2 - 4},${top + 10} Q${cx - w / 2 - 4},${top - 6} ${cx - w / 2 + 14},${top - 6} H${cx + w / 2 - 14} Q${cx + w / 2 + 4},${top - 6} ${cx + w / 2 + 4},${top + 10}`;
    const n = Math.round(w / 26);
    for (let i = n; i >= 0; i--) {
      const x = cx - w / 2 - 4 + ((w + 8) * i) / n;
      const len = drip * (0.5 + r() * 0.8);
      d += ` L${f(x)},${f(top + 10)} q-6,0 -6,${f(len / 2)} q0,${f(len / 2)} 6,${f(len / 2)} q6,0 6,${f(-len / 2)}`;
    }
    s += `<path d="${d}Z" fill="url(#icing)" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/>`;
    return s;
  };
  body += tier(200, 236, 280, GROUND - 246, 20);
  body += tier(200, 150, 210, 92, 16);
  body += tier(200, 86, 140, 70, 12);
  // windows and door
  body += glowWindow(96, 270, 34, 46) + glowWindow(270, 270, 34, 46);
  body += door(174, 280, 52, 82, C.naranja);
  body += roundWindow(150, 196, 14) + roundWindow(250, 196, 14);
  body += roundWindow(200, 120, 13);
  // sprinkles
  const sprinkleColours = [C.fucsia, C.amarillo, C.oliva, C.naranja, C.blanco];
  for (let i = 0; i < 40; i++) {
    const tierPick = r();
    const [cx, top, w, h] = tierPick < 0.5 ? [200, 258, 270, 90] : tierPick < 0.8 ? [200, 170, 200, 60] : [200, 100, 130, 46];
    const x = cx - w / 2 + 10 + r() * (w - 20);
    const y = top + r() * h;
    if (Math.abs(x - 200) < 40 && y > 270) continue;
    body += `<rect x="${f(x)}" y="${f(y)}" width="9" height="3.2" rx="1.6" fill="${sprinkleColours[i % 5]}" transform="rotate(${f(r() * 180)},${f(x)},${f(y)})"/>`;
  }
  // cherry chimney on top
  body += `<path d="M200,58 q10,-26 26,-36" stroke="${C.leafDark}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M226,22 q14,-6 18,6 q-12,6 -18,-6Z" fill="${C.leaf}" stroke="${C.ink}" stroke-width="1.6"/>`;
  body += `<circle cx="200" cy="66" r="20" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="3"/><ellipse cx="193" cy="59" rx="6" ry="4" fill="#ffffff" opacity="0.6"/>`;
  // whisk sign
  body += `<g filter="url(#lift)"><rect x="296" y="168" width="66" height="44" rx="10" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.5"/><path d="M329,206 v-12 M329,194 c-14,-4 -12,-22 0,-22 c12,0 14,18 0,22 M329,194 c-6,-4 -6,-20 0,-22 c6,2 6,18 0,22" stroke="${C.ink}" stroke-width="2" fill="none"/></g>`;
  body += `<path d="M296,190 h-18" stroke="${C.barkDark}" stroke-width="4" stroke-linecap="round"/>`;
  body += sparkle(120, 120, 7) + sparkle(290, 110, 6) + sparkle(200, 30, 6);
  return svg(W, H, body, defs);
}

// ---------------------------------------------------------------- jardin (greenhouse + beds)
function jardin() {
  const r = rng(51);
  const defs =
    commonDefs() +
    linear("glass", [
      [0, "#e9fbff", 0.9],
      [1, "#bfe6d8", 0.75],
    ], 0, 0, 1, 1) +
    linear("soil", [
      [0, "#a57a5a"],
      [1, "#7c573f"],
    ]);
  let body = base(52, 340, [
    [40, GROUND - 4],
    [360, GROUND - 4],
  ]);
  // greenhouse body (glass) with oliva frame
  body += `<path d="M90,${GROUND - 14} V200 Q90,110 200,96 Q310,110 310,200 V${GROUND - 14}Z" fill="url(#glass)" stroke="${C.ink}" stroke-width="3"/>`;
  // plants inside
  for (let i = 0; i < 9; i++) {
    const x = 108 + i * 23;
    const h = 40 + r() * 50;
    body += `<path d="M${x},${GROUND - 16} q${f(-6 + r() * 12)},${f(-h / 2)} 0,${f(-h)}" stroke="${C.leafDark}" stroke-width="2" fill="none"/>`;
    body += `<path d="${leafPath(22, 9)}" fill="${C.leaf}" opacity="0.85" transform="translate(${x},${f(GROUND - 16 - h * 0.6)}) rotate(${f(-50 + r() * 100)})"/>`;
    body += `<path d="${leafPath(18, 8)}" fill="${C.moss}" opacity="0.85" transform="translate(${x},${f(GROUND - 16 - h)}) rotate(${f(-30 + r() * 60)})"/>`;
    if (i % 2) body += `<circle cx="${x + 6}" cy="${f(GROUND - 30 - h * 0.4)}" r="5" fill="${[C.fucsia, C.naranja, C.amarillo][i % 3]}" stroke="${C.ink}" stroke-width="1.2"/>`;
  }
  // frame bars
  body += `<path d="M90,200 Q200,150 310,200 M90,260 H310 M145,${GROUND - 14} V122 M200,${GROUND - 14} V96 M255,${GROUND - 14} V122" stroke="${C.oliva}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  body += `<path d="M90,200 Q200,150 310,200 M90,260 H310 M145,${GROUND - 14} V122 M200,${GROUND - 14} V96 M255,${GROUND - 14} V122" stroke="${C.ink}" stroke-width="1.4" fill="none" opacity="0.5"/>`;
  body += `<path d="M90,${GROUND - 14} V200 Q90,110 200,96 Q310,110 310,200 V${GROUND - 14}" stroke="${C.ink}" stroke-width="3" fill="none"/>`;
  body += `<path d="M112,180 Q140,124 196,112" stroke="#ffffff" stroke-width="8" opacity="0.6" fill="none" stroke-linecap="round"/>`;
  // finial
  body += `<circle cx="200" cy="90" r="9" fill="${C.amarillo}" stroke="${C.ink}" stroke-width="2.5"/>`;
  // flour sacks
  const sack = (x, y, label) =>
    `<path d="M${x - 18},${y} q-4,-30 6,-40 l-4,-8 h32 l-4,8 q10,10 6,40Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.5"/><path d="M${x - 14},${y - 48} h28" stroke="${C.naranja}" stroke-width="3"/><text x="${x}" y="${y - 14}" text-anchor="middle" font-family="Georgia, serif" font-size="11" font-weight="700" fill="${C.inkSoft}">${label}</text>`;
  body += sack(56, GROUND - 6, "harina") + sack(92, GROUND - 2, "azúcar");
  // vegetable bed and watering can
  body += `<rect x="300" y="${GROUND - 34}" width="86" height="26" rx="6" fill="url(#soil)" stroke="${C.ink}" stroke-width="2.5"/>`;
  for (let i = 0; i < 4; i++) body += `<g transform="translate(${314 + i * 20},${GROUND - 34})"><path d="${leafPath(18, 7)}" fill="${C.leaf}" stroke="${C.leafDark}" transform="rotate(-20)"/><path d="${leafPath(16, 6)}" fill="${C.moss}" stroke="${C.leafDark}" transform="rotate(25)"/><circle cy="-4" r="5" fill="${i % 2 ? C.fucsia : C.naranja}" stroke="${C.ink}" stroke-width="1.2"/></g>`;
  body += `<g transform="translate(326,${GROUND - 70})"><path d="M0,0 h34 v28 h-34Z" fill="${C.oliva}" stroke="${C.ink}" stroke-width="2.5"/><path d="M34,8 l22,-14" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/><path d="M4,0 q13,-20 26,0" fill="none" stroke="${C.ink}" stroke-width="2.5"/></g>`;
  body += sparkle(200, 70, 7) + sparkle(110, 140, 5);
  return svg(W, H, body, defs);
}

// ---------------------------------------------------------------- estudio (flower-bud tower)
function estudio() {
  const r = rng(61);
  const defs =
    commonDefs() +
    linear("petalF", [
      [0, C.rosa],
      [1, C.fucsia],
    ], 0, 0, 0.6, 1) +
    linear("petalL", [
      [0, "#ffd6e6"],
      [1, C.rosa],
    ], 0, 0, 0.6, 1) +
    linear("stem", [
      [0, C.moss],
      [1, C.leafDark],
    ], 0, 0, 1, 0);
  let body = base(62, 300, [
    [70, GROUND - 4],
    [330, GROUND - 4],
  ]);
  // stem
  body += `<path d="M180,${GROUND - 10} C176,300 172,270 178,250 H222 C228,270 224,300 220,${GROUND - 10}Z" fill="url(#stem)" stroke="${C.ink}" stroke-width="3"/>`;
  body += `<path d="M180,330 C130,320 110,290 120,262 C150,268 172,292 180,330Z" fill="${C.leaf}" stroke="${C.ink}" stroke-width="2.5"/>`;
  body += `<path d="M220,320 C270,312 292,280 282,254 C252,262 228,286 220,320Z" fill="${C.leaf}" stroke="${C.ink}" stroke-width="2.5"/>`;
  // bud house: back petals, front body, front petals
  body += `<path d="M110,250 C90,170 140,92 200,70 C260,92 310,170 290,250Z" fill="url(#petalF)" stroke="${C.ink}" stroke-width="3"/>`;
  body += `<path d="M124,250 C114,180 150,110 200,84 C250,110 286,180 276,250Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.5"/>`;
  body += `<path d="M100,256 C84,214 96,170 128,150 C150,190 160,228 156,262Z" fill="url(#petalL)" stroke="${C.ink}" stroke-width="3"/>`;
  body += `<path d="M300,256 C316,214 304,170 272,150 C250,190 240,228 244,262Z" fill="url(#petalL)" stroke="${C.ink}" stroke-width="3"/>`;
  body += `<path d="M96,262 Q200,282 304,262 Q300,244 200,248 Q100,244 96,262Z" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="3"/>`;
  // windows and door
  body += roundWindow(200, 140, 18);
  body += glowWindow(180, 190, 40, 56, C.ink);
  body += `<path d="M200,70 q-6,-20 6,-34" stroke="${C.leafDark}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  body += `<circle cx="207" cy="34" r="7" fill="${C.amarillo}" stroke="${C.ink}" stroke-width="2"/>`;
  // easel with painting
  body += `<g transform="translate(300,${GROUND - 8})"><path d="M0,0 L24,-92 L48,0 M24,-92 V0" stroke="${C.bark}" stroke-width="5" stroke-linecap="round" fill="none"/><rect x="2" y="-96" width="44" height="40" rx="3" fill="${C.blanco}" stroke="${C.ink}" stroke-width="2.5"/><circle cx="16" cy="-82" r="7" fill="${C.amarillo}"/><path d="M6,-62 q10,-16 18,-8 q10,-14 20,-2 v6 h-38Z" fill="${C.oliva}"/><path d="M28,-86 q6,-4 10,2" stroke="${C.fucsia}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
  // palette
  body += `<g transform="translate(78,${GROUND - 30}) rotate(-14)"><path d="M0,0 C-6,-26 30,-36 48,-20 C60,-8 46,4 36,0 C28,-4 24,8 14,10 C6,12 2,6 0,0Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.5"/>${[C.fucsia, C.amarillo, C.oliva, C.naranja, C.rosa]
    .map((c, i) => `<circle cx="${8 + i * 8}" cy="${-14 - (i % 2) * 6}" r="3.6" fill="${c}"/>`)
    .join("")}</g>`;
  body += sparkle(140, 90, 7) + sparkle(270, 96, 6) + sparkle(200, 20, 5);
  return svg(W, H, body, defs);
}

// ---------------------------------------------------------------- casa del equipo (mushroom house)
function casaEquipo() {
  const r = rng(71);
  const defs =
    commonDefs() +
    linear("capG", [
      [0, "#f6c09a"],
      [1, "#d9824d"],
    ], 0, 0, 0.3, 1) +
    linear("stemG", [
      [0, "#fffaf0"],
      [1, C.creamDark],
    ], 0, 0, 1, 0);
  let body = base(72, 320, [
    [60, GROUND - 4],
    [140, GROUND],
    [260, GROUND],
    [340, GROUND - 4],
  ]);
  body += `<path d="M126,${GROUND - 8} C118,300 124,230 138,196 H262 C276,230 282,300 274,${GROUND - 8}Z" fill="url(#stemG)" stroke="${C.ink}" stroke-width="3"/>`;
  body += `<path d="M150,${GROUND - 12} C146,300 150,240 160,206" stroke="#ffffff" stroke-width="8" opacity="0.6" fill="none" stroke-linecap="round"/>`;
  // stones at the base
  for (let i = 0; i < 7; i++) body += `<path d="${blob(136 + i * 22, GROUND - 10, 12, 8, r, 7, 0.2)}" fill="${C.stone}" stroke="${C.ink}" stroke-width="1.6"/>`;
  body += door(176, 270, 48, 92, C.oliva);
  body += glowWindow(138, 240, 30, 40) + glowWindow(232, 240, 30, 40);
  // cap
  body += `<path d="M40,214 C40,92 120,48 200,48 C280,48 360,92 360,214 C300,236 100,236 40,214Z" fill="url(#capG)" stroke="${C.ink}" stroke-width="3"/>`;
  body += `<path d="M40,214 C100,236 300,236 360,214 C340,230 300,240 200,242 C100,240 60,230 40,214Z" fill="#c97845" stroke="${C.ink}" stroke-width="2.5"/>`;
  const spots = [
    [110, 128, 22],
    [176, 86, 16],
    [250, 100, 24],
    [312, 160, 16],
    [80, 184, 12],
    [208, 168, 18],
    [146, 190, 10],
    [290, 200, 10],
  ];
  for (const [x, y, s] of spots) body += `<path d="${blob(x, y, s, s * 0.8, r, 8, 0.12)}" fill="${C.cream}" stroke="${C.ink}" stroke-width="2" opacity="0.95"/>`;
  body += `<path d="M84,150 C96,96 140,70 180,64" stroke="#ffffff" stroke-width="9" opacity="0.4" fill="none" stroke-linecap="round"/>`;
  // round window in the cap and chimney
  body += roundWindow(200, 140, 14);
  body += `<path d="M282,84 v-34 h24 v46" fill="${C.stone}" stroke="${C.ink}" stroke-width="2.5"/><path d="M296,40 q-10,-14 4,-24 q14,-10 4,-26" stroke="#ffffff" stroke-width="6" opacity="0.55" fill="none" stroke-linecap="round"/>`;
  // lanterns
  const lantern = (x, y) =>
    `<path d="M${x},${y - 20} v14" stroke="${C.ink}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="18" fill="url(#halo)"/><rect x="${x - 7}" y="${y - 8}" width="14" height="18" rx="4" fill="${C.amarillo}" stroke="${C.ink}" stroke-width="2"/><path d="M${x - 8},${y - 8} h16" stroke="${C.ink}" stroke-width="3"/>`;
  body += lantern(78, 250) + lantern(322, 250);
  body += sparkle(60, 90, 6) + sparkle(340, 110, 7);
  return svg(W, H, body, defs);
}

// ---------------------------------------------------------------- casa de administracion (tree-stump library)
function casaAdministracion() {
  const r = rng(81);
  const defs =
    commonDefs() +
    linear("barkG", [
      [0, "#b78562"],
      [1, C.barkDark],
    ], 0, 0, 1, 0) +
    linear("thatch", [
      [0, "#c9d3a6"],
      [1, C.oliva],
    ]);
  let body = base(82, 320, [
    [60, GROUND - 4],
    [340, GROUND - 4],
  ]);
  // roots
  body += `<path d="M90,${GROUND - 6} C100,${GROUND - 30} 112,${GROUND - 40} 120,${GROUND - 70} M310,${GROUND - 6} C300,${GROUND - 30} 288,${GROUND - 40} 280,${GROUND - 70}" stroke="${C.barkDark}" stroke-width="16" stroke-linecap="round" fill="none"/>`;
  // trunk
  body += `<path d="M112,${GROUND - 8} C118,300 108,220 120,150 H280 C292,220 282,300 288,${GROUND - 8}Z" fill="url(#barkG)" stroke="${C.ink}" stroke-width="3"/>`;
  for (let i = 0; i < 8; i++) {
    const x = 130 + i * 20 + r() * 6;
    body += `<path d="M${f(x)},160 C${f(x - 6)},220 ${f(x + 6)},280 ${f(x - 2)},${GROUND - 20}" stroke="${C.barkDark}" stroke-width="2" opacity="0.5" fill="none"/>`;
  }
  // thatched roof
  body += `<path d="M84,160 C100,90 160,52 200,46 C240,52 300,90 316,160 C260,176 140,176 84,160Z" fill="url(#thatch)" stroke="${C.ink}" stroke-width="3"/>`;
  for (let i = 0; i < 16; i++) {
    const x = 96 + i * 14;
    body += `<path d="M${x},${f(158 + Math.sin(i) * 4)} q2,-24 ${f(-4 + r() * 8)},-44" stroke="#8c9a6c" stroke-width="2" fill="none" opacity="0.8"/>`;
  }
  body += `<path d="M200,46 q-2,-14 10,-20" stroke="${C.leafDark}" stroke-width="3" fill="none"/><path d="M210,26 q12,-8 20,4 q-12,8 -20,-4Z" fill="${C.leaf}" stroke="${C.ink}" stroke-width="1.6"/>`;
  // clock
  body += `<g filter="url(#lift)"><circle cx="200" cy="118" r="22" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return `<circle cx="${f(200 + Math.cos(a) * 16)}" cy="${f(118 + Math.sin(a) * 16)}" r="1.6" fill="${C.ink}"/>`;
  }).join("")}<path d="M200,118 V104 M200,118 L210,124" stroke="${C.ink}" stroke-width="2.5" stroke-linecap="round"/></g>`;
  // bookshelf window
  body += `<rect x="130" y="196" width="64" height="70" rx="10" fill="url(#windowGlow)" stroke="${C.ink}" stroke-width="3"/>`;
  for (let row = 0; row < 2; row++) {
    body += `<path d="M132,${231 + row * 33} h60" stroke="${C.bark}" stroke-width="3"/>`;
    for (let i = 0; i < 6; i++)
      body += `<rect x="${136 + i * 9}" y="${f(205 + row * 33 + r() * 4)}" width="7" height="${f(22 - r() * 4)}" rx="1.5" fill="${[C.fucsia, C.oliva, C.naranja, C.rosa, C.amarillo, C.lavender][i]}" stroke="${C.ink}" stroke-width="1"/>`;
  }
  body += door(222, 268, 46, 92, C.amarillo);
  body += roundWindow(246, 214, 12);
  // scroll sign
  body += `<g filter="url(#lift)" transform="translate(300,240)"><path d="M0,0 h56 v40 h-56Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.5"/><circle cx="0" cy="20" r="8" fill="${C.creamDark}" stroke="${C.ink}" stroke-width="2"/><circle cx="56" cy="20" r="8" fill="${C.creamDark}" stroke="${C.ink}" stroke-width="2"/><path d="M12,12 h32 M12,20 h26 M12,28 h30" stroke="${C.inkSoft}" stroke-width="2" stroke-linecap="round"/></g>`;
  // mushrooms at the roots
  const mush = (x, y, s, c) => `<path d="M${x - 3 * s},${y} v${-8 * s} h${6 * s} v${8 * s}Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="1.5"/><path d="M${x - 9 * s},${y - 7 * s} q${9 * s},${-14 * s} ${18 * s},0Z" fill="${c}" stroke="${C.ink}" stroke-width="1.5"/>`;
  body += mush(84, GROUND - 4, 1.3, C.fucsia) + mush(100, GROUND, 0.9, C.naranja) + mush(320, GROUND, 1.1, C.rosa);
  body += sparkle(110, 80, 6) + sparkle(300, 70, 6);
  return svg(W, H, body, defs);
}

// ---------------------------------------------------------------- plaza (fountain)
function plaza() {
  const r = rng(91);
  const defs =
    commonDefs() +
    linear("stoneG", [
      [0, "#f6efe3"],
      [1, C.stoneDark],
    ]) +
    linear("waterG", [
      [0, "#d6f4fb"],
      [1, C.waterDeep],
    ]);
  let body = base(92, 340, [
    [40, GROUND - 4],
    [110, GROUND - 2],
    [290, GROUND - 2],
    [360, GROUND - 4],
  ]);
  // basin
  body += `<ellipse cx="200" cy="${GROUND - 28}" rx="150" ry="40" fill="url(#stoneG)" stroke="${C.ink}" stroke-width="3"/>`;
  body += `<path d="M50,${GROUND - 28} v14 a150,40 0 0 0 300,0 v-14" fill="url(#stoneG)" stroke="${C.ink}" stroke-width="3"/>`;
  body += `<ellipse cx="200" cy="${GROUND - 30}" rx="134" ry="30" fill="url(#waterG)" stroke="${C.ink}" stroke-width="2"/>`;
  for (let i = 0; i < 6; i++) body += `<ellipse cx="${f(130 + r() * 140)}" cy="${f(GROUND - 34 + r() * 12)}" rx="${f(10 + r() * 14)}" ry="3" fill="#ffffff" opacity="0.6"/>`;
  // lily pads
  body += `<g transform="translate(110,${GROUND - 26})"><ellipse rx="16" ry="7" fill="${C.leaf}" stroke="${C.ink}" stroke-width="1.6"/><g transform="translate(2,-4)">${flower(C.rosa, C.amarillo, 7, 6)}</g></g>`;
  body += `<g transform="translate(292,${GROUND - 30})"><ellipse rx="14" ry="6" fill="${C.leaf}" stroke="${C.ink}" stroke-width="1.6"/></g>`;
  // pillar and tiers
  body += `<path d="M184,${GROUND - 34} V190 H216 V${GROUND - 34}Z" fill="url(#stoneG)" stroke="${C.ink}" stroke-width="3"/>`;
  body += `<ellipse cx="200" cy="200" rx="74" ry="18" fill="url(#stoneG)" stroke="${C.ink}" stroke-width="3"/><path d="M126,200 q74,40 148,0" fill="url(#stoneG)" stroke="${C.ink}" stroke-width="3"/><ellipse cx="200" cy="198" rx="62" ry="12" fill="url(#waterG)"/>`;
  body += `<path d="M190,198 V132 H210 V198Z" fill="url(#stoneG)" stroke="${C.ink}" stroke-width="2.6"/>`;
  body += `<ellipse cx="200" cy="138" rx="42" ry="11" fill="url(#stoneG)" stroke="${C.ink}" stroke-width="2.6"/><path d="M158,138 q42,26 84,0" fill="url(#stoneG)" stroke="${C.ink}" stroke-width="2.6"/><ellipse cx="200" cy="137" rx="34" ry="7" fill="url(#waterG)"/>`;
  // flower finial (a big Tana's flower)
  body += `<g transform="translate(200,110)">${flower(C.fucsia, C.amarillo, 26, 6)}</g><g transform="translate(200,110) rotate(30)">${flower(C.rosa, C.amarillo, 16, 6)}</g>`;
  // falling water
  for (const side of [-1, 1]) {
    body += `<path d="M${200 + side * 40},140 q${side * 24},10 ${side * 30},58" stroke="${C.water}" stroke-width="7" fill="none" opacity="0.85" stroke-linecap="round"/>`;
    body += `<path d="M${200 + side * 72},202 q${side * 30},20 ${side * 40},${GROUND - 240}" stroke="${C.water}" stroke-width="8" fill="none" opacity="0.8" stroke-linecap="round"/>`;
  }
  body += `<path d="M200,92 q-30,-30 -46,8 M200,92 q30,-30 46,8" stroke="${C.water}" stroke-width="5" fill="none" opacity="0.8" stroke-linecap="round"/>`;
  // flower ring on the rim
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * (0.05 + (i / 11) * 0.9);
    const x = 200 - Math.cos(a) * 146;
    const y = GROUND - 20 + Math.sin(a) * 34;
    body += `<g transform="translate(${f(x)},${f(y)})">${flower([C.rosa, C.amarillo, C.blanco, C.naranja][i % 4], C.gold, 7)}</g>`;
  }
  body += sparkle(150, 100, 8) + sparkle(260, 90, 6) + sparkle(200, 60, 5);
  return svg(W, H, body, defs);
}

// ---------------------------------------------------------------- sala de reuniones (gazebo)
function salaReuniones() {
  const r = rng(101);
  const defs =
    commonDefs() +
    linear("dome", [
      [0, "#fff6c7"],
      [1, C.amarillo],
    ], 0, 0, 1, 1) +
    linear("col", [
      [0, "#ffffff"],
      [1, C.creamDark],
    ], 0, 0, 1, 0);
  let body = base(102, 330, [
    [50, GROUND - 4],
    [350, GROUND - 4],
  ]);
  // floor
  body += `<ellipse cx="200" cy="${GROUND - 20}" rx="140" ry="28" fill="${C.stone}" stroke="${C.ink}" stroke-width="3"/><path d="M60,${GROUND - 20} v10 a140,28 0 0 0 280,0 v-10" fill="${C.stoneDark}" stroke="${C.ink}" stroke-width="3"/>`;
  // round table with a glowing crystal
  body += `<ellipse cx="200" cy="${GROUND - 66}" rx="64" ry="14" fill="${C.bark}" stroke="${C.ink}" stroke-width="2.5"/><path d="M190,${GROUND - 60} v34 h20 v-34" fill="${C.barkDark}" stroke="${C.ink}" stroke-width="2.5"/>`;
  body += `<circle cx="200" cy="${GROUND - 92}" r="34" fill="url(#halo)"/><path d="M200,${GROUND - 112} l12,18 l-12,18 l-12,-18Z" fill="${C.lavender}" stroke="${C.ink}" stroke-width="2"/><path d="M200,${GROUND - 112} l-4,18 l4,18" stroke="#ffffff" stroke-width="1.6" fill="none" opacity="0.8"/>`;
  // seats
  for (const x of [128, 272]) body += `<path d="M${x - 16},${GROUND - 36} q16,-30 32,0Z" fill="${C.rosa}" stroke="${C.ink}" stroke-width="2.5"/>`;
  // columns
  for (const x of [80, 140, 260, 320]) {
    body += `<rect x="${x - 10}" y="140" width="20" height="${GROUND - 166}" rx="6" fill="url(#col)" stroke="${C.ink}" stroke-width="2.6"/>`;
    body += `<path d="M${x - 2},150 C${x + 14},190 ${x - 14},230 ${x + 6},280" stroke="${C.leafDark}" stroke-width="2" fill="none"/>`;
    for (let i = 0; i < 4; i++) body += `<g transform="translate(${f(x - 8 + r() * 16)},${f(160 + i * 34)})">${flower(i % 2 ? C.rosa : C.blanco, C.amarillo, 6)}</g>`;
  }
  // dome
  body += `<path d="M52,150 C60,70 140,40 200,38 C260,40 340,70 348,150Z" fill="url(#dome)" stroke="${C.ink}" stroke-width="3"/>`;
  body += `<path d="M44,150 H356 v10 H44Z" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="3"/>`;
  for (let i = 0; i < 7; i++) body += `<path d="M${f(80 + i * 40)},146 C${f(90 + i * 34)},96 ${f(140 + i * 20)},56 200,40" stroke="${C.naranja}" stroke-width="2" fill="none" opacity="0.55"/>`;
  body += `<path d="M200,38 v-20" stroke="${C.ink}" stroke-width="3"/><circle cx="200" cy="14" r="8" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="2"/>`;
  // hanging lanterns
  for (const x of [110, 200, 290]) body += `<path d="M${x},160 v18" stroke="${C.ink}" stroke-width="1.6"/><circle cx="${x}" cy="186" r="14" fill="url(#halo)"/><circle cx="${x}" cy="186" r="6" fill="${C.amarillo}" stroke="${C.ink}" stroke-width="1.6"/>`;
  body += sparkle(120, 70, 6) + sparkle(290, 66, 7);
  return svg(W, H, body, defs);
}

export const BUILDINGS = {
  castillo,
  mercado,
  tesoreria,
  panaderia,
  jardin,
  estudio,
  "casa-equipo": casaEquipo,
  "casa-administracion": casaAdministracion,
  plaza,
  "sala-reuniones": salaReuniones,
};
