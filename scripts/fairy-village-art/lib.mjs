/**
 * Shared helpers for the Fairy Village art generator.
 * All art is original, written as SVG by code: no third-party assets.
 */

export const C = {
  // Official Tana's palette
  fucsia: "#E5007D",
  rosa: "#EC68A5",
  blanco: "#FFFFFF",
  oliva: "#A6B58A",
  amarillo: "#F5DF80",
  naranja: "#EBA477",
  // Supporting storybook tones
  ink: "#5b2f45",
  inkSoft: "#8a5a70",
  cream: "#fff6e6",
  creamDark: "#f2e2c6",
  blush: "#f7b9cf",
  petal: "#f9cfe0",
  leaf: "#7fa865",
  leafDark: "#567f48",
  leafDeep: "#3f6340",
  moss: "#9cbf6e",
  grass: "#b9d48f",
  bark: "#8a5f45",
  barkDark: "#634030",
  stone: "#e3d6c2",
  stoneDark: "#b9a48a",
  water: "#9fdcec",
  waterDeep: "#5fb3d1",
  glow: "#fff0b3",
  gold: "#f2c14e",
  lavender: "#b9a3e3",
  sky: "#bfe6f2",
};

/** Deterministic random generator. */
export function rng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const f = (n) => Math.round(n * 10) / 10;

export function svg(width, height, body, defs = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
<defs>${defs}</defs>
${body}
</svg>
`;
}

export function linear(id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`)
    .join("")}</linearGradient>`;
}

export function radial(id, stops, cx = 0.5, cy = 0.5, r = 0.5, fx = cx, fy = cy) {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}">${stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`)
    .join("")}</radialGradient>`;
}

export const softShadow = (id = "shadow", dy = 6, blur = 6, opacity = 0.28) =>
  `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="${dy}" stdDeviation="${blur}" flood-color="#3d2a33" flood-opacity="${opacity}"/></filter>`;

export const blur = (id, amount) =>
  `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${amount}"/></filter>`;

/** A wobbly closed blob around (cx, cy): organic shapes for bushes, stones, canopies. */
export function blob(cx, cy, rx, ry, rand, points = 9, wobble = 0.18) {
  const pts = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const k = 1 + (rand() * 2 - 1) * wobble;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smoothClosed(pts);
}

/** Catmull-Rom → cubic Bézier closed path through the points. */
export function smoothClosed(pts) {
  const n = pts.length;
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + "Z";
}

/** Point on a cubic Bézier. */
export function bezier(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
}

/** Five-petal flower centred at 0,0 (use inside a translated <g>). */
export function flower(petal, centre, r = 10, petals = 5, rot = 0) {
  let out = "";
  for (let i = 0; i < petals; i++) {
    const a = rot + (i * 360) / petals;
    out += `<ellipse cx="0" cy="${f(-r * 0.62)}" rx="${f(r * 0.42)}" ry="${f(r * 0.62)}" fill="${petal}" transform="rotate(${f(a)})"/>`;
  }
  out += `<circle r="${f(r * 0.3)}" fill="${centre}"/>`;
  return out;
}

/** Leaf shape pointing up from 0,0. */
export const leafPath = (len, w) =>
  `M0,0 C${f(w)},${f(-len * 0.35)} ${f(w * 0.6)},${f(-len * 0.85)} 0,${f(-len)} C${f(-w * 0.6)},${f(-len * 0.85)} ${f(-w)},${f(-len * 0.35)} 0,0Z`;

/** Sparkles of light (decorative, static). */
export function sparkle(x, y, s, colour = "#fffbe6", opacity = 0.9) {
  return `<path d="M${f(x)},${f(y - s)} Q${f(x + s * 0.15)},${f(y - s * 0.15)} ${f(x + s)},${f(y)} Q${f(x + s * 0.15)},${f(y + s * 0.15)} ${f(x)},${f(y + s)} Q${f(x - s * 0.15)},${f(y + s * 0.15)} ${f(x - s)},${f(y)} Q${f(x - s * 0.15)},${f(y - s * 0.15)} ${f(x)},${f(y - s)}Z" fill="${colour}" opacity="${opacity}"/>`;
}
