"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { Application, Container, Sprite } from "pixi.js";
import { Viewport } from "pixi-viewport";
import { VILLAGE_LOCATIONS, findLocation } from "../domain/locations";
import {
  VILLAGE_CHARACTERS,
  currentStatus,
  findCharacter,
} from "../domain/characters";
import { WORLD, type CharacterId, type LocationId } from "../domain/types";
import {
  LANTERNS,
  ambientLight,
  buildingHotspot,
  characterNode,
  loadVillageTextures,
  type CharacterNode,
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
  focusCharacter(id: CharacterId): void;
}

interface Props {
  selection: VillageSelection;
  onSelect(selection: VillageSelection): void;
  controls: MutableRefObject<VillageControls | null>;
}

const MAX_SCALE = 2.2;
/** Zoom used when flying to a building or an agent, relative to "cover". */
const FOCUS_ZOOM = 1.7;

/**
 * The painted 2D village (PixiJS 8 + pixi-viewport). It only DRAWS and reports
 * clicks: no business rules and no data access live here (Master Prompt §11).
 */
export default function VillageScene({ selection, onSelect, controls }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const nodesRef = useRef(new Map<string, Selectable>());
  const selectionRef = useRef(selection);
  selectionRef.current = selection;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const nodes = nodesRef.current;
    let disposed = false;
    let observer: ResizeObserver | undefined;
    const app = new Application();
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    void (async () => {
      await app.init({
        resizeTo: host,
        background: "#e9dcc0",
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

      // "Cover": the painting always fills the whole frame, with no empty bands.
      const coverScale = () =>
        Math.max(
          viewport.screenWidth / WORLD.width,
          viewport.screenHeight / WORLD.height,
        );
      const applyClamp = () => {
        viewport.clampZoom({
          minScale: coverScale(),
          maxScale: coverScale() * MAX_SCALE,
        });
        viewport.clamp({ direction: "all", underflow: "center" });
      };
      viewport
        .drag()
        .pinch()
        .wheel({ smooth: 6 })
        .decelerate({ friction: 0.92 });
      applyClamp();
      viewport.setZoom(coverScale(), true);
      viewport.moveCenter(WORLD.width / 2, WORLD.height / 2);

      // A drag must not count as a click on a building or a character.
      let dragged = false;
      viewport.on("drag-start", () => {
        dragged = true;
      });

      const textures = await loadVillageTextures(VILLAGE_CHARACTERS);
      if (disposed) return;
      viewport.addChild(new Sprite(textures.background));

      const hotspots = new Container();
      const ambientLayer = new Container();
      const people = new Container();
      people.sortableChildren = true;
      viewport.addChild(hotspots, ambientLayer, people);

      const wire = (key: string, item: Selectable, select: () => void) => {
        item.node.on("pointerdown", () => {
          dragged = false;
        });
        item.node.on("pointerover", () => item.setHover(true));
        item.node.on("pointerout", () => item.setHover(false));
        item.node.on("pointertap", () => {
          if (!dragged) select();
        });
        nodes.set(key, item);
      };

      nodes.clear();
      for (const l of VILLAGE_LOCATIONS) {
        const h = buildingHotspot(l, textures.glow);
        hotspots.addChild(h.node);
        wire(`location:${l.id}`, h, () =>
          onSelectRef.current({ kind: "location", id: l.id }),
        );
      }

      const figures: { item: CharacterNode; phase: number }[] = [];
      VILLAGE_CHARACTERS.forEach((c, i) => {
        const ch = characterNode(
          c,
          currentStatus(c.id),
          textures.bodies[c.id],
          textures.glow,
        );
        ch.node.zIndex = ch.node.y;
        people.addChild(ch.node);
        wire(`character:${c.id}`, ch, () =>
          onSelectRef.current({ kind: "character", id: c.id }),
        );
        figures.push({ item: ch, phase: i * 0.9 });
      });

      // Reflect a selection made before the scene finished loading.
      const initial = selectionRef.current;
      if (initial)
        nodes.get(`${initial.kind}:${initial.id}`)?.setSelected(true);

      const life = reduceMotion
        ? null
        : ambientLight(ambientLayer, textures.glow, LANTERNS);
      let t = 0;
      app.ticker.add((ticker) => {
        const dt = ticker.deltaMS / 1000;
        t += dt;
        for (const n of nodes.values()) n.update(dt);
        if (reduceMotion) return;
        // Painted agents breathe and float a little; decorative only.
        for (const { item, phase } of figures) {
          item.figure.y = Math.sin(t * 1.4 + phase) * 4 - 4;
          item.figure.scale.set(
            item.baseScale * (1 + Math.sin(t * 1.4 + phase + 1) * 0.008),
            item.baseScale * (1 + Math.sin(t * 1.4 + phase) * 0.012),
          );
          item.figure.skew.x = Math.sin(t * 0.9 + phase) * 0.012;
        }
        life?.update(t);
      });

      const animate = (position: { x: number; y: number }, scale: number) => {
        if (reduceMotion) {
          viewport.setZoom(scale, true);
          viewport.moveCenter(position.x, position.y);
          return;
        }
        viewport.animate({
          position,
          scale,
          time: 550,
          ease: "easeInOutSine",
          removeOnInterrupt: true,
        });
      };
      const clampScale = (s: number) =>
        Math.max(coverScale(), Math.min(coverScale() * MAX_SCALE, s));

      controls.current = {
        zoomIn: () =>
          animate(viewport.center, clampScale(viewport.scale.x * 1.35)),
        zoomOut: () =>
          animate(viewport.center, clampScale(viewport.scale.x / 1.35)),
        showAll: () =>
          animate({ x: WORLD.width / 2, y: WORLD.height / 2 }, coverScale()),
        focus: (id) =>
          animate(
            findLocation(id).position,
            clampScale(coverScale() * FOCUS_ZOOM),
          ),
        focusCharacter: (id) => {
          const { spot } = findCharacter(id);
          animate(
            { x: spot.x, y: spot.y - 110 },
            clampScale(coverScale() * FOCUS_ZOOM),
          );
        },
      };

      observer = new ResizeObserver(() => {
        viewport.resize(
          host.clientWidth,
          host.clientHeight,
          WORLD.width,
          WORLD.height,
        );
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
    for (const [k, n] of nodesRef.current) n.setSelected(k === key);
  }, [selection]);

  return <div ref={hostRef} className="absolute inset-0 touch-none" />;
}
