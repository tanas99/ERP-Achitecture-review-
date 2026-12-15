import {
  Assets,
  Container,
  Ellipse,
  Graphics,
  Rectangle,
  Sprite,
  Text,
  Texture,
} from "pixi.js";
import { STATUS_LABELS } from "../domain/characters";
import {
  WORLD,
  type AgentStatus,
  type CharacterId,
  type Point,
  type VillageCharacter,
  type VillageLocation,
} from "../domain/types";
import { characterArt, villageBackground } from "./art";

/**
 * Builds the painted village: one storybook illustration as the background,
 * invisible hotspots over its buildings, the eight painted agents standing on
 * it, and soft procedural light (glows, fireflies, motes). Labels only appear
 * on hover or selection, so the painting is never covered with text.
 */

const INK = 0x4a2a3a;
const PAPER = 0xfff8ec;
const GLOW = 0xffe2a8;
const SERIF = "Georgia, 'Iowan Old Style', 'Times New Roman', serif";

/** Painted lanterns and lit windows that get a soft pulsing glow. */
export const LANTERNS: Point[] = [
  { x: 2136, y: 566 }, // treasury tree lanterns
  { x: 2456, y: 586 },
  { x: 2250, y: 690 }, // treasury door
  { x: 2280, y: 1200 }, // bakery window
  { x: 1600, y: 380 }, // archive house windows
];

/** How tall an agent stands on the village, in world pixels. */
const CHARACTER_HEIGHT = 280;

export interface VillageTextures {
  background: Texture;
  bodies: Record<CharacterId, Texture>;
  glow: Texture;
}

/** A soft round light, drawn once on a canvas (no image file needed). */
function makeGlowTexture(): Texture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.55)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return Texture.from(canvas);
}

export async function loadVillageTextures(
  characters: readonly VillageCharacter[],
): Promise<VillageTextures> {
  const [background, bodyList] = await Promise.all([
    Assets.load<Texture>(villageBackground),
    Promise.all(
      characters.map((c) => Assets.load<Texture>(characterArt(c.id))),
    ),
  ]);
  return {
    background,
    bodies: Object.fromEntries(
      characters.map((c, i) => [c.id, bodyList[i]!]),
    ) as Record<CharacterId, Texture>,
    glow: makeGlowTexture(),
  };
}

/** A small paper tag with a serif title (and an optional second line). */
function tag(title: string, subtitle?: string): Container {
  const c = new Container();
  const main = new Text({
    text: title,
    style: { fontFamily: SERIF, fontSize: 30, fill: INK, fontWeight: "600" },
    resolution: 2,
  });
  main.anchor.set(0.5, 0);
  const parts: Text[] = [main];
  if (subtitle) {
    const sub = new Text({
      text: subtitle,
      style: {
        fontFamily: SERIF,
        fontSize: 20,
        fill: INK,
        fontStyle: "italic",
      },
      resolution: 2,
    });
    sub.anchor.set(0.5, 0);
    sub.alpha = 0.75;
    sub.y = main.height + 2;
    parts.push(sub);
  }
  const w = Math.max(...parts.map((p) => p.width)) + 40;
  const h = parts.reduce((sum, p) => sum + p.height, 0) + 20;
  const bg = new Graphics();
  bg.roundRect(-w / 2, -10, w, h, 14)
    .fill({ color: PAPER, alpha: 0.94 })
    .stroke({ width: 2, color: 0xc9a46a, alpha: 0.8 });
  c.addChild(bg, ...parts);
  c.alpha = 0;
  return c;
}

/** Something on the map that can be hovered and selected. */
export interface Selectable {
  node: Container;
  setHover(on: boolean): void;
  setSelected(on: boolean): void;
  /** Eases glows and labels toward their target state; call every frame. */
  update(dt: number): void;
}

function easeTo(
  current: number,
  target: number,
  dt: number,
  speed = 8,
): number {
  return current + (target - current) * Math.min(1, dt * speed);
}

/**
 * A painted building becomes interactive through an invisible ellipse. On
 * hover it is lit by a warm glow and its name appears; nothing shows at rest.
 */
export function buildingHotspot(
  l: VillageLocation,
  glowTexture: Texture,
): Selectable {
  const { rx, ry } = l.hotspot;
  const node = new Container();
  node.position.set(l.position.x, l.position.y);

  const glow = new Sprite(glowTexture);
  glow.anchor.set(0.5);
  glow.tint = GLOW;
  glow.blendMode = "add";
  glow.width = rx * 2.6;
  glow.height = ry * 2.6;
  glow.alpha = 0;

  const label = tag(l.name, l.department);
  label.y = ry * 0.75;

  node.addChild(glow, label);
  node.eventMode = "static";
  node.cursor = "pointer";
  node.hitArea = new Ellipse(0, 0, rx, ry);
  node.label = l.name;

  let hover = false;
  let selected = false;
  return {
    node,
    setHover: (on) => {
      hover = on;
    },
    setSelected: (on) => {
      selected = on;
    },
    update: (dt) => {
      const on = hover || selected;
      glow.alpha = easeTo(glow.alpha, selected ? 0.55 : hover ? 0.4 : 0, dt);
      label.alpha = easeTo(label.alpha, on ? 1 : 0, dt, 10);
    },
  };
}

const STATUS_MARK: Record<AgentStatus, string> = {
  DISPONIBLE: "●",
  TRABAJANDO: "✦",
  ESPERANDO_APROBACION: "⏳",
  COMPLETANDO_TAREA: "✓",
  ERROR: "!",
  DESCONECTADO: "○",
};

export interface CharacterNode extends Selectable {
  /** The painted figure, animated by the scene (breathing and hovering). */
  figure: Sprite;
  baseScale: number;
}

export function characterNode(
  c: VillageCharacter,
  status: AgentStatus,
  body: Texture,
  glowTexture: Texture,
): CharacterNode {
  const node = new Container();
  node.position.set(c.spot.x, c.spot.y);

  const scale = CHARACTER_HEIGHT / body.height;

  const shadow = new Graphics();
  shadow
    .ellipse(0, 0, CHARACTER_HEIGHT * 0.2, CHARACTER_HEIGHT * 0.045)
    .fill({ color: 0x3b2a1e, alpha: 0.22 });

  const aura = new Sprite(glowTexture);
  aura.anchor.set(0.5);
  aura.tint = GLOW;
  aura.blendMode = "add";
  aura.width = CHARACTER_HEIGHT * 0.95;
  aura.height = CHARACTER_HEIGHT * 1.15;
  aura.y = -CHARACTER_HEIGHT * 0.5;
  aura.alpha = 0;

  // Painted figures have transparent margins: anchor the feet near the bottom.
  const figure = new Sprite(body);
  figure.anchor.set(0.5, 0.97);
  figure.scale.set(scale);

  const label = tag(c.name, `${STATUS_MARK[status]} ${STATUS_LABELS[status]}`);
  label.y = 14;

  node.addChild(shadow, aura, figure, label);
  node.eventMode = "static";
  node.cursor = "pointer";
  node.hitArea = new Rectangle(
    -CHARACTER_HEIGHT * 0.28,
    -CHARACTER_HEIGHT,
    CHARACTER_HEIGHT * 0.56,
    CHARACTER_HEIGHT + 10,
  );
  node.label = c.name;

  let hover = false;
  let selected = false;
  return {
    node,
    figure,
    baseScale: scale,
    setHover: (on) => {
      hover = on;
    },
    setSelected: (on) => {
      selected = on;
    },
    update: (dt) => {
      aura.alpha = easeTo(aura.alpha, selected ? 0.5 : hover ? 0.35 : 0, dt);
      label.alpha = easeTo(label.alpha, hover || selected ? 1 : 0, dt, 10);
    },
  };
}

// ------------------------------------------------------------- ambient light

interface Ambient {
  update(seconds: number): void;
}

/** Deterministic pseudo-random numbers so the scene looks the same every visit. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Decorative light over the painting: fireflies that drift and twinkle, and
 * golden motes rising through the sun rays. Purely ambient: it never signals
 * an agent's state.
 */
export function ambientLight(
  layer: Container,
  glow: Texture,
  lanterns: Point[],
): Ambient {
  const rand = seeded(1215);
  const updates: ((s: number) => void)[] = [];

  // fireflies, more of them in the lower, shadier half of the painting
  for (let i = 0; i < 46; i++) {
    const s = new Sprite(glow);
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.tint = i % 3 === 0 ? 0xfff3b0 : 0xffd27a;
    const base = {
      x: rand() * WORLD.width,
      y: WORLD.height * (0.3 + rand() * 0.68),
    };
    const size = 14 + rand() * 16;
    const phase = rand() * Math.PI * 2;
    const speed = 0.15 + rand() * 0.25;
    layer.addChild(s);
    updates.push((sec) => {
      s.position.set(
        base.x + Math.sin(sec * speed + phase) * 46,
        base.y + Math.cos(sec * speed * 1.3 + phase) * 28,
      );
      const tw = 0.5 + 0.5 * Math.sin(sec * 1.8 + phase * 3);
      s.alpha = 0.15 + tw * 0.85;
      s.width = s.height = size * (0.8 + tw * 0.4);
    });
  }

  // golden motes rising slowly through the light
  for (let i = 0; i < 30; i++) {
    const s = new Sprite(glow);
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.tint = 0xfff0c8;
    const x0 = WORLD.width * (0.15 + rand() * 0.7);
    const rise = 10 + rand() * 14;
    const span = WORLD.height * 0.7;
    const phase = rand() * 1000;
    const size = 6 + rand() * 8;
    layer.addChild(s);
    updates.push((sec) => {
      const p = ((sec + phase) * rise) % span;
      s.position.set(
        x0 + Math.sin((sec + phase) * 0.5) * 30,
        WORLD.height * 0.75 - p,
      );
      s.alpha = Math.sin((p / span) * Math.PI) * 0.6;
      s.width = s.height = size;
    });
  }

  // a gentle pulse on the painted lanterns and windows
  for (const at of lanterns) {
    const s = new Sprite(glow);
    s.anchor.set(0.5);
    s.blendMode = "add";
    s.tint = 0xffc870;
    s.position.set(at.x, at.y);
    s.width = s.height = 70;
    const phase = rand() * Math.PI * 2;
    layer.addChild(s);
    updates.push((sec) => {
      s.alpha = 0.25 + 0.15 * Math.sin(sec * 1.2 + phase);
    });
  }

  return {
    update: (sec) => {
      for (const u of updates) u(sec);
    },
  };
}
