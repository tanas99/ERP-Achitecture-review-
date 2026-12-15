"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { findCharacter } from "../domain/characters";
import { VILLAGE_LOCATIONS, findLocation } from "../domain/locations";
import type { CharacterId, LocationId } from "../domain/types";
import { AgentProfilePanel } from "./agent-profile-panel";
import { DepartmentPanel } from "./department-panel";
import { VillageListView } from "./village-list-view";
import type { VillageControls, VillageSelection } from "./village-scene";

// Pixi touches `window`, so the scene only loads in the browser.
const VillageScene = dynamic(() => import("./village-scene"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
      Cargando la aldea…
    </div>
  ),
});

type View = "map" | "list";

// Discreet controls floating over the painting.
const toolbarButton =
  "h-9 min-w-9 rounded-full border border-[#c9a46a]/60 bg-[#fff8ec]/85 px-3 text-sm text-[#4a2a3a] shadow-sm backdrop-blur hover:bg-[#fff8ec] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40";

/** Root of Tana's Fairy Village (Fase 2 prototype). */
export function FairyVillage() {
  const [view, setView] = useState<View>("map");
  const [selection, setSelection] = useState<VillageSelection>(null);
  const controls = useRef<VillageControls | null>(null);

  // Small phones start on the list: the full map is hard to use there.
  useEffect(() => {
    if (window.matchMedia("(max-width: 640px)").matches) setView("list");
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelection(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openLocation = useCallback((id: LocationId) => {
    setSelection({ kind: "location", id });
    controls.current?.focus(id);
  }, []);

  const openCharacter = useCallback((id: CharacterId) => {
    setSelection({ kind: "character", id });
    controls.current?.focusCharacter(id);
  }, []);

  const onMap = view === "map";

  return (
    <div className="relative h-[calc(100dvh-6.5rem)] min-h-[520px] overflow-hidden rounded-[var(--radius)] border border-border bg-[#e9dcc0]">
      <h1 className="sr-only">Tana&apos;s Fairy Village</h1>

      {onMap ? (
        <>
          <VillageScene
            selection={selection}
            onSelect={setSelection}
            controls={controls}
          />
          <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-[#fff8ec]/80 px-4 py-1 font-serif text-xs italic text-[#4a2a3a]/80 backdrop-blur">
            Arrastra para pasear · rueda o pellizca para acercarte · toca un
            edificio o un personaje
          </p>
        </>
      ) : (
        <div className="h-full overflow-y-auto pt-16">
          <VillageListView
            onOpenLocation={openLocation}
            onOpenCharacter={openCharacter}
          />
        </div>
      )}

      <div
        className="absolute left-3 top-3 flex flex-wrap items-center gap-2"
        role="toolbar"
        aria-label="Controles de la aldea"
      >
        <div
          className="flex rounded-full border border-[#c9a46a]/60 bg-[#fff8ec]/85 p-0.5 backdrop-blur"
          role="group"
          aria-label="Vista"
        >
          {(["map", "list"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`h-8 rounded-full px-3 text-sm ${view === v ? "bg-[#e5007d]/15 font-semibold text-[#a0005a]" : "text-[#4a2a3a]/70"}`}
            >
              {v === "map" ? "Aldea" : "Lista"}
            </button>
          ))}
        </div>
        {onMap && (
          <>
            <button
              type="button"
              className={toolbarButton}
              onClick={() => controls.current?.zoomOut()}
              aria-label="Alejar"
            >
              −
            </button>
            <button
              type="button"
              className={toolbarButton}
              onClick={() => controls.current?.zoomIn()}
              aria-label="Acercar"
            >
              +
            </button>
            <button
              type="button"
              className={toolbarButton}
              onClick={() => controls.current?.showAll()}
            >
              Ver toda la aldea
            </button>
            <label className="sr-only" htmlFor="village-goto">
              Ir a una zona
            </label>
            <select
              id="village-goto"
              className={toolbarButton}
              value={selection?.kind === "location" ? selection.id : ""}
              onChange={(e) =>
                e.target.value && openLocation(e.target.value as LocationId)
              }
            >
              <option value="">Ir a…</option>
              {VILLAGE_LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </>
        )}
      </div>

      {selection && (
        <aside
          aria-label="Detalle"
          className="absolute inset-x-2 bottom-2 z-10 max-h-[78%] overflow-y-auto rounded-2xl border border-[#c9a46a]/60 bg-[#fff8ec]/95 shadow-2xl backdrop-blur lg:inset-x-auto lg:bottom-3 lg:right-3 lg:top-3 lg:max-h-none lg:w-[26rem]"
        >
          <button
            type="button"
            onClick={() => setSelection(null)}
            className={`${toolbarButton} absolute right-3 top-3 z-10`}
            aria-label="Cerrar panel"
          >
            ✕
          </button>
          {selection.kind === "character" ? (
            <AgentProfilePanel
              character={findCharacter(selection.id)}
              onOpenLocation={openLocation}
            />
          ) : (
            <DepartmentPanel
              location={findLocation(selection.id)}
              onOpenCharacter={openCharacter}
            />
          )}
        </aside>
      )}
    </div>
  );
}
