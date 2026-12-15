"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { Application, type Container } from "pixi.js";
import { Viewport } from "pixi-viewport";
import { VILLAGE_LOCATIONS, findLocation } from "../domain/locations";
import { VILLAGE_CHARACTERS, currentStatus } from "../domain/characters";
import { WORLD, type CharacterId, type LocationId } from "../domain/types";
import { drawBuilding, drawCharacter, drawEnvironment, type Selectable } from "./draw";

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
        background: "#e4ecd3",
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

      const plaza = findLocation("plaza").position;
      viewport.addChild(drawEnvironment(VILLAGE_LOCATIONS, plaza));

      nodes.clear();
      for (const l of VILLAGE_LOCATIONS) {
        const b = drawBuilding(l);
        b.node.on("pointerdown", () => {
          dragged = false;
        });
        b.node.on("pointertap", () => {
          if (!dragged) onSelectRef.current({ kind: "location", id: l.id });
        });
        viewport.addChild(b.node);
        nodes.set(`location:${l.id}`, b);
      }

      const wingGroups: Container[] = [];
      VILLAGE_CHARACTERS.forEach((c, i) => {
        const home = findLocation(c.home).position;
        const at = { x: home.x + 190, y: home.y - 10 };
        const ch = drawCharacter(c, i, currentStatus(c.id), at);
        ch.node.on("pointerdown", () => {
          dragged = false;
        });
        ch.node.on("pointertap", () => {
          if (!dragged) onSelectRef.current({ kind: "character", id: c.id });
        });
        viewport.addChild(ch.node);
        nodes.set(`character:${c.id}`, ch);
        wingGroups.push(ch.wings);
      });

      // Subtle ambient wing flutter (decorative only, not a status signal).
      if (!reduceMotion) {
        let t = 0;
        app.ticker.add((ticker) => {
          t += ticker.deltaMS / 1000;
          wingGroups.forEach((w, i) => {
            w.scale.x = 1 + Math.sin(t * 2.2 + i) * 0.06;
          });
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
