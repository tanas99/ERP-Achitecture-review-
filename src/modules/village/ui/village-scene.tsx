"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { Application, Container, Sprite } from "pixi.js";
import { Viewport } from "pixi-viewport";
import { VILLAGE_LOCATIONS, findLocation } from "../domain/locations";
import { VILLAGE_CHARACTERS, currentStatus } from "../domain/characters";
import { WORLD, type CharacterId, type LocationId } from "../domain/types";
import {
  GROUND_OFFSET,
  ambientLife,
  buildingNode,
  characterNode,
  loadVillageTextures,
  type Selectable,
} from "./draw";

export type VillageSelection =
  | { kind: "location"; id: LocationId }
  | { kind: "character"; id: CharacterId }
  | null;

/** Camera controls the React toolbar can call. */
export interface VillageControls {
  zoomIn(): void;
  zoomOut(): void;
  showAll(): void;
  focus(location: LocationId): void;
}

interface Props {
  selection: VillageSelection;
  onSelect(selection: VillageSelection): void;
  controls: MutableRefObject<VillageControls | null>;
}

const MAX_SCALE = 2;
const FOCUS_SCALE = 1.1;

/**
 * The 2D village (PixiJS 8 + pixi-viewport). It only DRAWS and reports clicks:
 * no business rules and no data access live here (Master Prompt §11).
 */
export default function VillageScene({ selection, onSelect, controls }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const nodesRef = useRef(new Map<string, Selectable>());

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const nodes = nodesRef.current;
    let disposed = false;
    let observer: ResizeObserver | undefined;
    const app = new Application();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    void (async () => {
      await app.init({
        resizeTo: host,
        background: "#b9d394",
        antialias: true,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
      });
      if (disposed) {
        app.destroy(true, { children: true });
        return;
      }
      app.canvas.setAttribute("aria-hidden", "true");
      host.appendChild(app.canvas);

      const viewport = new Viewport({
        screenWidth: host.clientWidth,
        screenHeight: host.clientHeight,
        worldWidth: WORLD.width,
        worldHeight: WORLD.height,
        events: app.renderer.events,
      });
      app.stage.addChild(viewport as unknown as Container);

      const fitScale = () =>
        Math.min(viewport.screenWidth / WORLD.width, viewport.screenHeight / WORLD.height);
      const applyClamp = () => {
        viewport.clampZoom({ minScale: fitScale(), maxScale: MAX_SCALE });
        viewport.clamp({ direction: "all", underflow: "center" });
      };
      viewport.drag().pinch().wheel({ smooth: 6 }).decelerate({ friction: 0.92 });
      applyClamp();
      viewport.setZoom(fitScale(), true);
      viewport.moveCenter(WORLD.width / 2, WORLD.height / 2);

      // A drag must not count as a click on a building or a character.
      let dragged = false;
      viewport.on("drag-start", () => {
        dragged = true;
      });

      const textures = await loadVillageTextures(VILLAGE_LOCATIONS, VILLAGE_CHARACTERS);
      if (disposed) return;
      viewport.addChild(new Sprite(textures.background));

      // Buildings and characters share one layer sorted by their ground line,
      // so whatever stands lower on the map is drawn in front.
      const scene = new Container();
      scene.sortableChildren = true;
      const ambientLayer = new Container();
      viewport.addChild(scene, ambientLayer);

      nodes.clear();
      for (const l of VILLAGE_LOCATIONS) {
        const b = buildingNode(l, textures.buildings[l.id]);
        b.node.zIndex = b.node.y;
        b.node.on("pointerdown", () => {
          dragged = false;
        });
        b.node.on("pointertap", () => {
          if (!dragged) onSelectRef.current({ kind: "location", id: l.id });
        });
        scene.addChild(b.node);
        nodes.set(`location:${l.id}`, b);
      }

      const figures: { figure: Container; wings: Sprite; phase: number }[] = [];
      VILLAGE_CHARACTERS.forEach((c, i) => {
        const home = findLocation(c.home).position;
        const at = { x: home.x + 205, y: home.y + GROUND_OFFSET - 6 };
        const ch = characterNode(c, currentStatus(c.id), at, textures.bodies[c.id], textures.wings[c.id]);
        ch.node.zIndex = ch.node.y + 1;
        ch.node.on("pointerdown", () => {
          dragged = false;
        });
        ch.node.on("pointertap", () => {
          if (!dragged) onSelectRef.current({ kind: "character", id: c.id });
        });
        scene.addChild(ch.node);
        nodes.set(`character:${c.id}`, ch);
        figures.push({ figure: ch.figure, wings: ch.wings, phase: i * 0.9 });
      });

      // Ambient motion (decorative only, never a status signal).
      if (!reduceMotion) {
        const avoid = VILLAGE_LOCATIONS.map((l) => ({ x: l.position.x, y: l.position.y + GROUND_OFFSET - 100 }));
        const life = ambientLife(ambientLayer, textures, avoid);
        const wingScale = figures[0]?.wings.scale.y ?? 0.5;
        let t = 0;
        app.ticker.add((ticker) => {
          t += ticker.deltaMS / 1000;
          for (const f of figures) {
            f.figure.y = Math.sin(t * 1.6 + f.phase) * 3 - 3;
            f.wings.scale.x = wingScale * (0.86 + Math.abs(Math.sin(t * 2.6 + f.phase)) * 0.14);
          }
          life.update(t);
        });
      }

      const animate = (position: { x: number; y: number }, scale: number) => {
        if (reduceMotion) {
          viewport.setZoom(scale, true);
          viewport.moveCenter(position.x, position.y);
          return;
        }
        viewport.animate({ position, scale, time: 450, ease: "easeInOutSine", removeOnInterrupt: true });
      };
      const clampScale = (s: number) => Math.max(fitScale(), Math.min(MAX_SCALE, s));

      controls.current = {
        zoomIn: () => animate(viewport.center, clampScale(viewport.scale.x * 1.35)),
        zoomOut: () => animate(viewport.center, clampScale(viewport.scale.x / 1.35)),
        showAll: () => animate({ x: WORLD.width / 2, y: WORLD.height / 2 }, fitScale()),
        focus: (id) => animate(findLocation(id).position, clampScale(FOCUS_SCALE)),
      };

      observer = new ResizeObserver(() => {
        viewport.resize(host.clientWidth, host.clientHeight, WORLD.width, WORLD.height);
        applyClamp();
      });
      observer.observe(host);
    })();

    return () => {
      disposed = true;
      observer?.disconnect();
      controls.current = null;
      nodes.clear();
      if (app.renderer) app.destroy(true, { children: true });
    };
  }, [controls]);

  // Reflect the React selection on the map.
  useEffect(() => {
    const key = selection ? `${selection.kind}:${selection.id}` : null;
    for (const [k, n] of nodesRef.current) n.highlight.visible = k === key;
  }, [selection]);

  return <div ref={hostRef} className="absolute inset-0 touch-none" />;
}
