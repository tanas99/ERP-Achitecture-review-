import { C, f, flower, leafPath, linear, radial, softShadow, sparkle, svg } from "./lib.mjs";

/**
 * The eight original agents. Each character has two SVGs:
 *  - body:  240×300, feet at (120, 288)
 *  - wings: 300×220, centred at (150, 110) — animated separately on the map
 * Designs are original (storybook chibi proportions, Tana's palette); none
 * reproduces an existing character.
 */

const BW = 240;
const BH = 300;
const FEET = 288;
const HEAD = { x: 120, y: 98, r: 46 };

const EYE = "#40243a";

function face({ skin, blushColour = "#f39bbd", lashes = false, glasses = false, smile = "open" }) {
  const { x, y } = HEAD;
  let out = "";
  // eyes
  for (const dx of [-18, 18]) {
    out += `<ellipse cx="${x + dx}" cy="${y + 6}" rx="6.5" ry="8.5" fill="${EYE}"/>`;
    out += `<circle cx="${x + dx + 2.4}" cy="${y + 2.5}" r="2.6" fill="#ffffff"/><circle cx="${x + dx - 2}" cy="${y + 10}" r="1.2" fill="#ffffff" opacity="0.8"/>`;
    if (lashes) out += `<path d="M${x + dx + (dx > 0 ? 5 : -5)},${y - 1} l${dx > 0 ? 5 : -5},-4" stroke="${EYE}" stroke-width="2.2" stroke-linecap="round"/>`;
    out += `<path d="M${x + dx - 7},${y - 8} q7,-5 14,0" stroke="${EYE}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.75"/>`;
  }
  // blush, nose, mouth
  out += `<ellipse cx="${x - 28}" cy="${y + 20}" rx="9" ry="5" fill="${blushColour}" opacity="0.55"/><ellipse cx="${x + 28}" cy="${y + 20}" rx="9" ry="5" fill="${blushColour}" opacity="0.55"/>`;
  out += `<path d="M${x - 2},${y + 17} q2,2 4,0" stroke="${C.ink}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.6"/>`;
  out +=
    smile === "open"
      ? `<path d="M${x - 9},${y + 24} q9,11 18,0 q-9,3 -18,0Z" fill="#c44d6e" stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round"/>`
      : `<path d="M${x - 8},${y + 25} q8,7 16,0" stroke="${C.ink}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  if (glasses)
    out += `<g fill="#ffffff" fill-opacity="0.25" stroke="${C.ink}" stroke-width="2.4"><circle cx="${x - 18}" cy="${y + 6}" r="13"/><circle cx="${x + 18}" cy="${y + 6}" r="13"/></g><path d="M${x - 5},${y + 4} q5,-4 10,0" stroke="${C.ink}" stroke-width="2.4" fill="none"/>`;
  return out;
}

function headShape(skin, elf) {
  const { x, y, r } = HEAD;
  let out = "";
  if (elf)
    for (const s of [-1, 1])
      out += `<path d="M${x + s * (r - 6)},${y + 2} L${x + s * (r + 26)},${y - 22} L${x + s * (r - 2)},${y + 20}Z" fill="${skin}" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${x + s * (r - 2)},${y + 4} L${x + s * (r + 16)},${y - 12}" stroke="${C.ink}" stroke-width="1.4" opacity="0.4"/>`;
  out += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r - 2}" fill="${skin}" stroke="${C.ink}" stroke-width="3"/>`;
  return out;
}

function legs(skin, shoes, trousers) {
  let out = "";
  for (const dx of [-13, 13]) {
    if (trousers) out += `<path d="M${120 + dx - 9},236 v34 h18 v-34Z" fill="${trousers}" stroke="${C.ink}" stroke-width="2.4"/>`;
    else out += `<path d="M${120 + dx - 6},236 v38 h12 v-38Z" fill="${skin}" stroke="${C.ink}" stroke-width="2.4"/>`;
    out += `<path d="M${120 + dx - 12},${FEET} q0,-16 12,-16 q12,0 14,10 q2,6 -4,6Z" fill="${shoes}" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
  }
  return out;
}

/** Petal skirt for fairies. */
function petalSkirt(id, colour, light) {
  let out = "";
  const petals = [
    [-46, 0.9],
    [-24, 1],
    [0, 1.05],
    [24, 1],
    [46, 0.9],
  ];
  for (const [dx, k] of petals)
    out += `<path d="M120,176 C${120 + dx - 24 * k},196 ${120 + dx * 1.1 - 20},${232 * k} ${120 + dx * 1.15},${246 * k} C${120 + dx * 1.15 + 18},${232 * k} ${120 + dx + 20},196 120,176Z" fill="url(#${id})" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
  out += `<path d="M96,184 q24,10 48,0" stroke="${light}" stroke-width="3" fill="none" opacity="0.6" stroke-linecap="round"/>`;
  return out;
}

function arm(side, sleeve, skin, handAt) {
  const sx = 120 + side * 30;
  const [hx, hy] = handAt;
  return `<path d="M${sx},150 Q${f((sx + hx) / 2 + side * 10)},${f((150 + hy) / 2)} ${hx},${hy}" stroke="${C.ink}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M${sx},150 Q${f((sx + hx) / 2 + side * 10)},${f((150 + hy) / 2)} ${hx},${hy}" stroke="${sleeve}" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="8" fill="${skin}" stroke="${C.ink}" stroke-width="2.4"/>`;
}

function torso(colour, trim) {
  return `<path d="M96,148 Q120,136 144,148 L148,184 Q120,192 92,184Z" fill="${colour}" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/><path d="M98,150 Q120,142 142,150" stroke="${trim}" stroke-width="3" fill="none" opacity="0.8"/>`;
}

function defsFor(main, light) {
  return (
    softShadow("cshadow", 2, 3, 0.3) +
    linear("outfit", [
      [0, light],
      [1, main],
    ]) +
    radial("cheekGlow", [
      [0, "#ffffff", 0.5],
      [1, "#ffffff", 0],
    ])
  );
}

function groundShadow() {
  return `<ellipse cx="120" cy="${FEET + 2}" rx="46" ry="8" fill="#3d2a33" opacity="0.22"/>`;
}

// --------------------------------------------------------------- characters

function victoria() {
  const skin = "#8d5a3c";
  const hair = "#2b1d24";
  const defs = defsFor(C.fucsia, C.rosa);
  let b = groundShadow();
  // voluminous curly hair behind
  b += `<path d="M62,104 C40,40 110,20 140,40 C190,30 214,96 188,150 C200,190 150,200 140,170 L100,170 C90,200 40,190 52,150 C42,130 50,116 62,104Z" fill="${hair}" stroke="${C.ink}" stroke-width="2.6"/>`;
  b += legs(skin, C.gold, null);
  b += petalSkirt("outfit", C.fucsia, C.blanco);
  b += torso(C.fucsia, C.amarillo);
  // cape collar
  b += `<path d="M90,146 q30,22 60,0 l6,10 q-36,24 -72,0Z" fill="${C.amarillo}" stroke="${C.ink}" stroke-width="2.2"/>`;
  b += arm(-1, C.rosa, skin, [82, 196]);
  // wand of wheat and star in the right hand
  b += `<path d="M162,196 L182,128" stroke="${C.gold}" stroke-width="5" stroke-linecap="round"/><path d="M182,128 v0" stroke="${C.ink}"/>`;
  b += `<path d="M182,104 l6,14 l15,1 l-12,9 l4,15 l-13,-8 l-13,8 l4,-15 l-12,-9 l15,-1Z" fill="${C.amarillo}" stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"/>`;
  b += arm(1, C.rosa, skin, [162, 196]);
  b += headShape(skin, false);
  // curls framing the face
  b += `<path d="M76,92 C72,52 168,52 164,92 C150,70 130,64 120,72 C108,62 90,70 76,92Z" fill="${hair}" stroke="${C.ink}" stroke-width="2.4"/>`;
  for (const [x, y] of [
    [70, 110],
    [170, 110],
    [66, 132],
    [174, 132],
  ])
    b += `<circle cx="${x}" cy="${y}" r="10" fill="${hair}" stroke="${C.ink}" stroke-width="2"/>`;
  b += face({ skin, lashes: true, blushColour: "#e26b93" });
  // flower crown
  const crown = [
    [84, 66, C.fucsia],
    [100, 56, C.amarillo],
    [120, 52, C.rosa],
    [140, 56, C.amarillo],
    [156, 66, C.fucsia],
  ];
  for (const [x, y, c] of crown) b += `<g transform="translate(${x},${y})">${flower(c, C.blanco, 11, 5, x)}</g>`;
  b += `<g transform="translate(120,40)"><path d="M-10,8 l4,-14 l6,8 l6,-8 l4,14Z" fill="${C.gold}" stroke="${C.ink}" stroke-width="2"/></g>`;
  return svg(BW, BH, `<g filter="url(#cshadow)">${b}</g>`, defs);
}

function sofia() {
  const skin = "#e0ac86";
  const hair = "#9c4a2c";
  const defs = defsFor(C.rosa, C.petal);
  let b = groundShadow();
  // braids behind shoulders
  for (const s of [-1, 1]) {
    b += `<path d="M${120 + s * 40},110 q${s * 14},30 ${s * 4},70" stroke="${C.ink}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M${120 + s * 40},110 q${s * 14},30 ${s * 4},70" stroke="${hair}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
    for (let i = 0; i < 4; i++) b += `<path d="M${120 + s * (44 + (i % 2) * 4) - 6},${124 + i * 14} q6,5 12,0" stroke="${C.ink}" stroke-width="1.6" fill="none" opacity="0.6"/>`;
    b += `<circle cx="${120 + s * 44}" cy="184" r="6" fill="${C.amarillo}" stroke="${C.ink}" stroke-width="2"/>`;
  }
  b += legs(skin, C.fucsia, null);
  b += petalSkirt("outfit", C.rosa, C.blanco);
  b += torso(C.rosa, C.blanco);
  b += `<path d="M102,152 l18,18 l18,-18" stroke="${C.amarillo}" stroke-width="5" fill="none" stroke-linejoin="round"/>`; // scarf
  b += arm(-1, C.petal, skin, [86, 200]);
  // basket with cupcakes on her arm
  b += `<path d="M138,196 q22,-34 44,0" stroke="${C.bark}" stroke-width="4" fill="none"/><path d="M134,196 h52 l-6,30 h-40Z" fill="#e8c48f" stroke="${C.ink}" stroke-width="2.4"/><path d="M138,206 h44 M140,216 h40" stroke="${C.bark}" stroke-width="1.6" opacity="0.6"/>`;
  b += `<path d="M144,196 q0,-12 9,-13 q9,1 9,13Z" fill="${C.blanco}" stroke="${C.ink}" stroke-width="1.8"/><path d="M160,196 q0,-12 9,-13 q9,1 9,13Z" fill="${C.amarillo}" stroke="${C.ink}" stroke-width="1.8"/><circle cx="153" cy="182" r="3" fill="${C.fucsia}"/><circle cx="169" cy="182" r="3" fill="${C.fucsia}"/>`;
  b += arm(1, C.petal, skin, [160, 200]);
  b += headShape(skin, false);
  b += `<path d="M74,98 C70,50 170,50 166,98 C160,80 140,68 120,74 C100,68 80,80 74,98Z" fill="${hair}" stroke="${C.ink}" stroke-width="2.4"/>`;
  // headscarf
  b += `<path d="M72,84 C80,40 160,40 168,84 Q120,66 72,84Z" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="2.4"/>`;
  for (const [x, y] of [
    [96, 66],
    [120, 58],
    [144, 66],
  ])
    b += `<circle cx="${x}" cy="${y}" r="3.5" fill="${C.blanco}"/>`;
  b += `<path d="M164,80 q22,4 24,22 q-14,-6 -22,-4Z" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="2.2"/>`;
  b += face({ skin, lashes: true });
  return svg(BW, BH, `<g filter="url(#cshadow)">${b}</g>`, defs);
}

function tomas() {
  const skin = "#f6d3bd";
  const hair = "#d0783c";
  const defs = defsFor(C.naranja, "#f7c9a4");
  let b = groundShadow();
  b += legs(skin, C.barkDark, "#8a6f5a");
  // tunic
  b += `<path d="M92,150 Q120,138 148,150 L156,240 Q120,250 84,240Z" fill="url(#outfit)" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/>`;
  b += `<path d="M120,146 V244" stroke="${C.ink}" stroke-width="1.6" opacity="0.4"/>`;
  for (const y of [170, 192, 214]) b += `<circle cx="120" cy="${y}" r="3.2" fill="${C.gold}" stroke="${C.ink}" stroke-width="1.2"/>`;
  b += `<path d="M84,232 Q120,242 156,232" stroke="${C.amarillo}" stroke-width="4" fill="none"/>`;
  // bow tie
  b += `<path d="M120,148 l-14,-7 v14Z M120,148 l14,-7 v14Z" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="2"/><circle cx="120" cy="148" r="3.6" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="1.6"/>`;
  // ledger book held in front
  b += arm(-1, C.naranja, skin, [104, 206]);
  b += `<g transform="translate(104,184) rotate(-8)"><rect x="0" y="0" width="46" height="38" rx="4" fill="${C.oliva}" stroke="${C.ink}" stroke-width="2.4"/><rect x="4" y="4" width="38" height="30" rx="2" fill="${C.cream}"/><path d="M10,12 h26 M10,19 h20 M10,26 h24" stroke="${C.inkSoft}" stroke-width="1.8" stroke-linecap="round"/><circle cx="36" cy="26" r="4" fill="${C.gold}" stroke="${C.ink}" stroke-width="1"/></g>`;
  b += arm(1, C.naranja, skin, [150, 208]);
  b += headShape(skin, true);
  // tidy ginger hair with a cowlick
  b += `<path d="M74,96 C66,44 174,44 166,96 C156,72 138,64 120,66 C100,64 84,74 74,96Z" fill="${hair}" stroke="${C.ink}" stroke-width="2.4"/>`;
  b += `<path d="M120,56 q-4,-16 10,-20 q-2,10 4,18" fill="${hair}" stroke="${C.ink}" stroke-width="2"/>`;
  b += face({ skin, glasses: true, smile: "closed", blushColour: "#f4a0b8" });
  // freckles
  for (const [x, y] of [
    [92, 116],
    [97, 120],
    [143, 116],
    [148, 120],
  ])
    b += `<circle cx="${x}" cy="${y}" r="1.4" fill="${C.bark}" opacity="0.7"/>`;
  return svg(BW, BH, `<g filter="url(#cshadow)">${b}</g>`, defs);
}

function amelia() {
  const skin = "#eec2a0";
  const hair = "#5a3426";
  const defs = defsFor(C.amarillo, "#fff3c4");
  let b = groundShadow();
  b += `<path d="M78,110 C70,150 90,170 104,168 L136,168 C150,170 170,150 162,110Z" fill="${hair}" stroke="${C.ink}" stroke-width="2.4"/>`;
  b += legs(skin, C.rosa, null);
  b += petalSkirt("outfit", C.amarillo, C.blanco);
  b += torso(C.amarillo, C.blanco);
  // apron
  b += `<path d="M100,170 h40 l8,58 q-28,10 -56,0Z" fill="${C.blanco}" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"/><path d="M106,198 h28 v14 h-28Z" fill="${C.petal}" stroke="${C.ink}" stroke-width="1.6"/><g transform="translate(120,184)">${flower(C.rosa, C.amarillo, 6)}</g>`;
  b += arm(-1, C.blanco, skin, [84, 196]);
  // piping bag
  b += `<g transform="translate(150,192) rotate(28)"><path d="M-14,-24 h28 l-12,40 h-4Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.2"/><path d="M-14,-24 q14,-10 28,0" fill="${C.rosa}" stroke="${C.ink}" stroke-width="2"/><path d="M-2,16 l2,8 l2,-8" fill="${C.naranja}" stroke="${C.ink}" stroke-width="1.6"/></g>`;
  b += arm(1, C.blanco, skin, [152, 194]);
  b += headShape(skin, false);
  b += `<path d="M74,100 C68,58 172,58 166,100 C150,86 140,82 132,78 C122,90 96,90 74,100Z" fill="${hair}" stroke="${C.ink}" stroke-width="2.4"/>`;
  // baker's toque
  b += `<path d="M84,72 C70,40 92,18 110,28 C116,6 146,8 148,30 C166,22 180,46 158,72Z" fill="${C.blanco}" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/><path d="M84,66 h74 v12 h-74Z" fill="${C.blanco}" stroke="${C.ink}" stroke-width="2.4"/><path d="M104,40 q6,10 4,24 M132,34 q4,14 0,30" stroke="${C.creamDark}" stroke-width="2" fill="none"/>`;
  b += `<path d="M84,72 h74" stroke="${C.rosa}" stroke-width="3"/>`;
  b += face({ skin, lashes: true });
  // a dab of frosting on the cheek
  b += `<circle cx="146" cy="122" r="3.4" fill="${C.rosa}" stroke="${C.ink}" stroke-width="1"/>`;
  return svg(BW, BH, `<g filter="url(#cshadow)">${b}</g>`, defs);
}

function mateo() {
  const skin = "#b97a56";
  const hair = "#2e1f1b";
  const defs = defsFor(C.oliva, "#d5dfbf");
  let b = groundShadow();
  b += legs(skin, C.bark, C.oliva);
  // shirt and overalls
  b += `<path d="M92,150 Q120,138 148,150 L150,206 H90Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.6"/>`;
  b += `<path d="M96,178 h48 l6,62 q-30,8 -60,0Z" fill="url(#outfit)" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/>`;
  b += `<path d="M100,178 L96,150 M140,178 L144,150" stroke="${C.leafDark}" stroke-width="6" stroke-linecap="round"/><circle cx="101" cy="180" r="3" fill="${C.gold}"/><circle cx="139" cy="180" r="3" fill="${C.gold}"/>`;
  b += `<path d="M108,198 h24 v16 h-24Z" fill="none" stroke="${C.leafDark}" stroke-width="2"/>`;
  b += arm(-1, C.cream, skin, [84, 204]);
  // watering can
  b += `<g transform="translate(150,190)"><path d="M0,0 h30 v28 h-30Z" fill="${C.naranja}" stroke="${C.ink}" stroke-width="2.4"/><path d="M30,8 l20,-14 l4,4" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M2,0 q13,-16 26,0" stroke="${C.ink}" stroke-width="2.6" fill="none"/></g>`;
  b += arm(1, C.cream, skin, [156, 192]);
  b += headShape(skin, true);
  // curly short hair
  for (const [x, y, r] of [
    [86, 78, 14],
    [104, 64, 15],
    [124, 60, 15],
    [144, 66, 15],
    [158, 82, 13],
  ])
    b += `<circle cx="${x}" cy="${y}" r="${r}" fill="${hair}" stroke="${C.ink}" stroke-width="2"/>`;
  // leaf hat
  b += `<g transform="translate(120,54)"><path d="M-44,6 C-30,-30 30,-30 44,6 Q0,-4 -44,6Z" fill="${C.leaf}" stroke="${C.ink}" stroke-width="2.4"/><path d="M-36,2 Q0,-22 36,2" stroke="${C.leafDark}" stroke-width="2" fill="none"/><path d="M0,-18 q4,-12 14,-14" stroke="${C.leafDark}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="16" cy="-32" r="5" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="1.6"/></g>`;
  b += face({ skin, smile: "open", blushColour: "#d86b86" });
  return svg(BW, BH, `<g filter="url(#cshadow)">${b}</g>`, defs);
}

function luna() {
  const skin = "#f6d3bd";
  const hair = "#b58ad6";
  const defs = defsFor(C.fucsia, C.rosa);
  let b = groundShadow();
  b += `<path d="M70,100 C60,150 86,160 96,150 L144,150 C154,160 180,150 170,100Z" fill="${hair}" stroke="${C.ink}" stroke-width="2.4"/>`;
  b += legs(skin, C.amarillo, null);
  // painter's smock (wide dress)
  b += `<path d="M94,146 Q120,136 146,146 L168,240 Q120,254 72,240Z" fill="url(#outfit)" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/>`;
  for (const [x, y, c] of [
    [96, 214, C.amarillo],
    [140, 196, C.oliva],
    [112, 230, C.naranja],
    [150, 226, C.blanco],
    [104, 180, C.blanco],
  ])
    b += `<circle cx="${x}" cy="${y}" r="5" fill="${c}" opacity="0.9"/>`;
  b += `<path d="M104,148 q16,14 32,0" stroke="${C.blanco}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  b += arm(-1, C.rosa, skin, [84, 198]);
  // paintbrush
  b += `<path d="M160,206 L188,140" stroke="${C.bark}" stroke-width="5" stroke-linecap="round"/><path d="M188,140 l4,-14 q4,-6 2,4 l-2,12Z" fill="${C.amarillo}" stroke="${C.ink}" stroke-width="1.8"/><path d="M190,128 q2,-8 4,-4" stroke="${C.fucsia}" stroke-width="4" stroke-linecap="round"/>`;
  b += arm(1, C.rosa, skin, [160, 204]);
  b += headShape(skin, false);
  // lilac bob with bangs
  b += `<path d="M72,104 C64,50 176,50 168,104 C160,92 156,84 150,80 Q120,92 92,80 C84,86 78,94 72,104Z" fill="${hair}" stroke="${C.ink}" stroke-width="2.4"/>`;
  // beret
  b += `<path d="M76,70 C80,40 160,36 170,62 C160,74 90,80 76,70Z" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="2.4"/><path d="M128,40 q2,-10 8,-10" stroke="${C.ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  b += face({ skin, lashes: true });
  b += `<circle cx="96" cy="126" r="3" fill="${C.amarillo}" opacity="0.9"/>`; // paint dab
  return svg(BW, BH, `<g filter="url(#cshadow)">${b}</g>`, defs);
}

function valentina() {
  const skin = "#d9a27c";
  const hair = "#1f1a22";
  const defs = defsFor(C.naranja, "#f7cfae");
  let b = groundShadow();
  // long straight hair behind
  b += `<path d="M70,96 C62,150 70,200 84,214 H156 C170,200 178,150 170,96Z" fill="${hair}" stroke="${C.ink}" stroke-width="2.4"/>`;
  b += legs(skin, C.oliva, null);
  b += petalSkirt("outfit", C.naranja, C.blanco);
  // cardigan
  b += `<path d="M94,148 Q120,138 146,148 L150,188 Q120,196 90,188Z" fill="${C.rosa}" stroke="${C.ink}" stroke-width="2.6"/><path d="M120,146 V192" stroke="${C.ink}" stroke-width="1.6" opacity="0.5"/>`;
  for (const y of [160, 176]) b += `<circle cx="126" cy="${y}" r="2.6" fill="${C.blanco}" stroke="${C.ink}" stroke-width="1"/>`;
  // clipboard
  b += arm(-1, C.rosa, skin, [100, 200]);
  b += `<g transform="translate(94,170) rotate(-6)"><rect x="0" y="0" width="40" height="52" rx="5" fill="${C.bark}" stroke="${C.ink}" stroke-width="2.2"/><rect x="5" y="8" width="30" height="40" rx="2" fill="${C.blanco}"/><rect x="12" y="-4" width="16" height="8" rx="3" fill="${C.gold}" stroke="${C.ink}" stroke-width="1.6"/>${[16, 26, 36]
    .map((y) => `<path d="M10,${y} l3,3 l5,-6" stroke="${C.oliva}" stroke-width="2" fill="none"/><path d="M21,${y} h10" stroke="${C.inkSoft}" stroke-width="1.6"/>`)
    .join("")}</g>`;
  b += arm(1, C.rosa, skin, [154, 206]);
  b += headShape(skin, false);
  b += `<path d="M74,100 C66,52 174,52 166,100 C152,80 136,72 120,70 Q100,72 74,100Z" fill="${hair}" stroke="${C.ink}" stroke-width="2.4"/>`;
  // ribbon and pencil behind the ear
  b += `<path d="M150,62 l18,-12 l2,18Z M150,62 l20,8 l-12,12Z" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="2"/><circle cx="152" cy="64" r="4" fill="${C.fucsia}" stroke="${C.ink}" stroke-width="1.6"/>`;
  b += `<path d="M68,86 L92,62" stroke="${C.amarillo}" stroke-width="5" stroke-linecap="round"/><path d="M68,86 l-4,4" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>`;
  b += face({ skin, lashes: true, smile: "closed" });
  return svg(BW, BH, `<g filter="url(#cshadow)">${b}</g>`, defs);
}

function marina() {
  const skin = "#c98d66";
  const hair = "#7a3326";
  const defs = defsFor(C.oliva, "#d7e0c2");
  let b = groundShadow();
  b += legs(skin, C.fucsia, null);
  // long dress with an archivist's sash
  b += `<path d="M94,146 Q120,136 146,146 L162,242 Q120,252 78,242Z" fill="url(#outfit)" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/>`;
  b += `<path d="M98,150 L150,236" stroke="${C.amarillo}" stroke-width="8" stroke-linecap="round"/><path d="M98,150 L150,236" stroke="${C.ink}" stroke-width="1.2" opacity="0.4"/>`;
  b += `<path d="M78,242 Q120,252 162,242" stroke="${C.cream}" stroke-width="4" fill="none"/>`;
  // scroll in one hand, quill in the other
  b += arm(-1, C.oliva, skin, [86, 198]);
  b += `<g transform="translate(60,194) rotate(-10)"><rect x="0" y="0" width="34" height="22" fill="${C.cream}" stroke="${C.ink}" stroke-width="2"/><circle cx="0" cy="11" r="6" fill="${C.creamDark}" stroke="${C.ink}" stroke-width="1.8"/><circle cx="34" cy="11" r="6" fill="${C.creamDark}" stroke="${C.ink}" stroke-width="1.8"/><path d="M8,7 h18 M8,13 h14" stroke="${C.inkSoft}" stroke-width="1.6"/></g>`;
  b += `<path d="M158,202 L180,150" stroke="${C.ink}" stroke-width="2"/><path d="M180,150 C196,132 196,118 190,112 C178,120 172,138 176,158Z" fill="${C.blanco}" stroke="${C.ink}" stroke-width="2"/><path d="M182,148 l8,-26" stroke="${C.rosa}" stroke-width="1.6"/>`;
  b += arm(1, C.oliva, skin, [158, 202]);
  b += headShape(skin, true);
  // curly high puff
  for (const [x, y, r] of [
    [100, 40, 18],
    [120, 30, 20],
    [140, 40, 18],
    [110, 54, 16],
    [132, 54, 16],
  ])
    b += `<circle cx="${x}" cy="${y}" r="${r}" fill="${hair}" stroke="${C.ink}" stroke-width="2"/>`;
  b += `<path d="M76,96 C70,60 170,60 164,96 C150,78 134,74 120,76 C104,74 90,80 76,96Z" fill="${hair}" stroke="${C.ink}" stroke-width="2.4"/>`;
  b += `<path d="M86,62 h68" stroke="${C.fucsia}" stroke-width="6" stroke-linecap="round"/>`;
  b += `<path d="M150,30 L170,8" stroke="${C.amarillo}" stroke-width="5" stroke-linecap="round"/>`;
  b += face({ skin, smile: "closed", blushColour: "#df7c99" });
  return svg(BW, BH, `<g filter="url(#cshadow)">${b}</g>`, defs);
}

// --------------------------------------------------------------- wings

/** Translucent wings, drawn as one symmetric pair centred at (150, 110). */
export function wings(colour, kind) {
  const defs =
    radial("wingFill", [
      [0, "#ffffff", 0.95],
      [0.55, colour, 0.65],
      [1, colour, 0.35],
    ], 0.2, 0.5, 0.9) +
    `<filter id="wglow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  let one = "";
  if (kind === "HADA") {
    one += `<path d="M150,110 C130,40 60,6 30,30 C6,52 40,100 150,110Z" fill="url(#wingFill)" stroke="${C.inkSoft}" stroke-width="2" stroke-opacity="0.8"/>`;
    one += `<path d="M150,116 C110,130 60,170 72,196 C88,214 130,180 150,116Z" fill="url(#wingFill)" stroke="${C.inkSoft}" stroke-width="2" stroke-opacity="0.8"/>`;
    one += `<path d="M150,110 C120,80 80,50 46,38 M150,110 C110,96 70,84 40,70 M150,116 C124,140 96,170 82,192" stroke="#ffffff" stroke-width="1.6" fill="none" opacity="0.85"/>`;
    one += `<circle cx="62" cy="48" r="4" fill="#ffffff" opacity="0.9"/><circle cx="92" cy="174" r="3" fill="#ffffff" opacity="0.9"/>`;
  } else {
    one += `<path d="M150,112 C120,70 74,50 56,70 C44,90 90,112 150,112Z" fill="url(#wingFill)" stroke="${C.inkSoft}" stroke-width="2" stroke-opacity="0.8"/>`;
    one += `<path d="M150,118 C118,128 84,150 94,166 C106,178 136,150 150,118Z" fill="url(#wingFill)" stroke="${C.inkSoft}" stroke-width="2" stroke-opacity="0.8"/>`;
    one += `<path d="M150,112 C124,96 92,80 66,72 M150,118 C130,134 110,150 98,162" stroke="#ffffff" stroke-width="1.4" fill="none" opacity="0.8"/>`;
  }
  const body = `<g filter="url(#wglow)">${one}<g transform="translate(300,0) scale(-1,1)">${one}</g></g>${sparkle(40, 24, 7)}${sparkle(262, 24, 7)}`;
  return svg(300, 220, body, defs);
}

export const CHARACTERS = { victoria, sofia, tomas, amelia, mateo, luna, valentina, marina };
export { leafPath };
