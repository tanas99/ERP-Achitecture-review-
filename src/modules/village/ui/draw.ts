import { Container, Graphics, Text } from "pixi.js";
import { STATUS_LABELS } from "../domain/characters";
import {
  TANAS_PALETTE,
  WORLD,
  type AgentStatus,
  type Point,
  type VillageCharacter,
  type VillageLocation,
} from "../domain/types";

/**
 * Placeholder drawings for the Fase 2 prototype. Everything here is simple
 * vector shapes, clearly tagged as PLACEHOLDER: the final hand-painted map and
 * the original fairy/elf illustrations replace these in Fase 3.
 */

const INK = 0x6b3a52; // soft plum outline, reads well on every palette colour
const PATH = 0xf4e6c8;
const MEADOW = 0xe4ecd3;
const FONT = "Inter, system-ui, sans-serif";

const hex = (c: string) => Number.parseInt(c.replace("#", ""), 16);

/** Deterministic pseudo-random numbers, so the meadow looks the same every visit. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function drawEnvironment(locations: readonly VillageLocation[], plaza: Point): Container {
  const env = new Container();
  const ground = new Graphics();
  ground.rect(0, 0, WORLD.width, WORLD.height).fill(MEADOW);
  env.addChild(ground);

  // Paths from the plaza to every building.
  const paths = new Graphics();
  for (const l of locations) {
    if (l.id === "plaza") continue;
    paths
      .moveTo(plaza.x, plaza.y)
      .lineTo(l.position.x, l.position.y + 40)
      .stroke({ width: 46, color: PATH, cap: "round" });
  }
  env.addChild(paths);

  // Trees and flowers, kept away from buildings and paths' ends.
  const rand = seeded(20261215);
  const decor = new Graphics();
  const flowerColours = [TANAS_PALETTE.rosa, TANAS_PALETTE.amarillo, TANAS_PALETTE.naranja, TANAS_PALETTE.blanco];
  const farFromBuildings = (x: number, y: number) =>
    locations.every((l) => Math.hypot(l.position.x - x, l.position.y - y) > 210);

  for (let i = 0; i < 70; i++) {
    const x = 60 + rand() * (WORLD.width - 120);
    const y = 60 + rand() * (WORLD.height - 120);
    if (!farFromBuildings(x, y)) continue;
    const r = 26 + rand() * 22;
    decor.circle(x + 6, y + 8, r).fill({ color: 0x8f9f74, alpha: 0.35 });
    decor.circle(x, y, r).fill(hex(TANAS_PALETTE.oliva)).stroke({ width: 2, color: 0x7d8c63 });
  }
  for (let i = 0; i < 260; i++) {
    const x = rand() * WORLD.width;
    const y = rand() * WORLD.height;
    if (!farFromBuildings(x, y)) continue;
    const colour = flowerColours[Math.floor(rand() * flowerColours.length)] ?? TANAS_PALETTE.rosa;
    decor.circle(x, y, 5 + rand() * 4).fill(hex(colour));
  }
  env.addChild(decor);

  // Fountain in the plaza.
  const fountain = new Graphics();
  fountain.circle(plaza.x, plaza.y, 150).fill(PATH);
  fountain.circle(plaza.x, plaza.y, 70).fill(0xbfe3ea).stroke({ width: 6, color: 0xffffff });
  fountain.circle(plaza.x, plaza.y, 18).fill(0xffffff);
  env.addChild(fountain);
  return env;
}

function label(text: string, size: number, colour = INK, weight: "400" | "600" | "700" = "600"): Text {
  const t = new Text({
    text,
    style: { fontFamily: FONT, fontSize: size, fill: colour, fontWeight: weight, align: "center" },
  });
  t.anchor.set(0.5);
  return t;
}

/** Rounded "pill" behind a text, for legibility over the map. */
function pill(text: Text, fill: number, padX = 14, padY = 6): Container {
  const c = new Container();
  const bg = new Graphics();
  const w = text.width + padX * 2;
  const h = text.height + padY * 2;
  bg.roundRect(-w / 2, -h / 2, w, h, h / 2).fill(fill).stroke({ width: 2, color: INK, alpha: 0.25 });
  c.addChild(bg, text);
  return c;
}

export interface Selectable {
  node: Container;
  highlight: Graphics;
}

export function drawBuilding(l: VillageLocation): Selectable {
  const node = new Container();
  node.position.set(l.position.x, l.position.y);

  const highlight = new Graphics();
  highlight.ellipse(0, 40, 160, 120).stroke({ width: 8, color: hex(TANAS_PALETTE.fucsia), alpha: 0.9 });
  highlight.visible = false;

  const g = new Graphics();
  if (l.id === "plaza") {
    // The plaza is open ground; its fountain is drawn with the environment.
    g.circle(0, 0, 150).fill({ color: 0xffffff, alpha: 0.001 }); // hit area
  } else {
    const walls = hex(TANAS_PALETTE[l.walls]);
    const roof = hex(TANAS_PALETTE[l.roof]);
    g.ellipse(0, 72, 120, 26).fill({ color: 0x6b7a52, alpha: 0.25 }); // soft shadow
    g.roundRect(-90, -10, 180, 80, 14).fill(walls).stroke({ width: 3, color: INK });
    g.poly([-112, -4, 0, -92, 112, -4]).fill(roof).stroke({ width: 3, color: INK, join: "round" });
    g.roundRect(-18, 22, 36, 48, 16).fill(hex(TANAS_PALETTE.naranja)).stroke({ width: 3, color: INK });
    g.circle(-54, 22, 15).fill(0xfff7d6).stroke({ width: 3, color: INK });
    g.circle(54, 22, 15).fill(0xfff7d6).stroke({ width: 3, color: INK });
    if (l.id === "castillo") {
      for (const x of [-110, 110]) {
        g.roundRect(x - 22, -70, 44, 140, 10).fill(walls).stroke({ width: 3, color: INK });
        g.poly([x - 30, -66, x, -128, x + 30, -66]).fill(roof).stroke({ width: 3, color: INK, join: "round" });
      }
    }
  }

  const name = pill(label(l.name, 22), 0xffffff);
  name.position.set(0, 118);
  const tag = pill(label("PLACEHOLDER", 12, 0xffffff, "700"), INK, 10, 4);
  tag.position.set(0, 152);

  node.addChild(highlight, g, name, tag);
  node.eventMode = "static";
  node.cursor = "pointer";
  return { node, highlight };
}

const SKIN = [0xf6d3bd, 0xe0ac86, 0xb97a56, 0x8d5a3c];
const HAIR = [0x7a3e2a, 0x2f2321, 0xc2703d, 0x5b3a6b, 0xe7c27d];

const STATUS_MARK: Record<AgentStatus, string> = {
  DISPONIBLE: "●",
  TRABAJANDO: "✦",
  ESPERANDO_APROBACION: "⏳",
  COMPLETANDO_TAREA: "✓",
  ERROR: "!",
  DESCONECTADO: "○",
};

export interface CharacterNode extends Selectable {
  wings: Container;
}

export function drawCharacter(c: VillageCharacter, index: number, status: AgentStatus, at: Point): CharacterNode {
  const node = new Container();
  node.position.set(at.x, at.y);
  const outfit = hex(TANAS_PALETTE[c.outfit]);
  const wingColour = hex(TANAS_PALETTE[c.wings]);
  const skin = SKIN[index % SKIN.length] ?? SKIN[0]!;
  const hair = HAIR[index % HAIR.length] ?? HAIR[0]!;

  const highlight = new Graphics();
  highlight.circle(0, -10, 62).stroke({ width: 6, color: hex(TANAS_PALETTE.fucsia) });
  highlight.visible = false;

  const wings = new Container();
  const w = new Graphics();
  // Wing shape varies by kind so fairies and elves read differently.
  const span = c.kind === "HADA" ? 46 : 32;
  w.ellipse(-span / 1.6, -26, span / 1.7, span).fill({ color: wingColour, alpha: 0.55 }).stroke({ width: 2, color: INK, alpha: 0.5 });
  w.ellipse(span / 1.6, -26, span / 1.7, span).fill({ color: wingColour, alpha: 0.55 }).stroke({ width: 2, color: INK, alpha: 0.5 });
  wings.addChild(w);
  wings.position.set(0, 0);

  const body = new Graphics();
  body.ellipse(0, 36, 30, 8).fill({ color: 0x6b7a52, alpha: 0.3 });
  body.poly([-24, 30, 0, -14, 24, 30]).fill(outfit).stroke({ width: 3, color: INK, join: "round" });
  body.circle(0, -30, 20).fill(skin).stroke({ width: 3, color: INK });
  body.ellipse(0, -44, 22, 11).fill(hair);
  if (c.kind !== "HADA") {
    // Pointed elf ears.
    body.poly([-19, -32, -32, -42, -18, -24]).fill(skin).stroke({ width: 2, color: INK });
    body.poly([19, -32, 32, -42, 18, -24]).fill(skin).stroke({ width: 2, color: INK });
  }

  const initial = label(c.name.charAt(0), 16, INK, "700");
  initial.position.set(0, 10);

  const name = pill(label(c.name, 18), 0xffffff, 12, 4);
  name.position.set(0, 58);
  const state = pill(label(`${STATUS_MARK[status]} ${STATUS_LABELS[status]}`, 12, INK, "600"), 0xf1eef0, 8, 3);
  state.position.set(0, 86);

  node.addChild(highlight, wings, body, initial, name, state);
  node.eventMode = "static";
  node.cursor = "pointer";
  return { node, highlight, wings };
}
