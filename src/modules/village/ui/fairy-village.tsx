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

const toolbarButton =
  "h-9 rounded-full border border-border bg-card px-3 text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40";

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
    controls.current?.focus(findCharacter(id).home);
  }, []);

  const onMap = view === "map";

  return (
    <div className="flex h-[calc(100dvh-7rem)] min-h-[520px] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Tana&apos;s Fairy Village</h1>
          <p className="text-sm text-muted-foreground">
            Prototipo visual · edificios y personajes provisionales · ningún agente está conectado todavía
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Controles de la aldea">
          <div className="flex rounded-full border border-border bg-card p-0.5" role="group" aria-label="Vista">
            {(["map", "list"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={`h-8 rounded-full px-3 text-sm ${view === v ? "bg-primary/15 font-semibold text-primary" : "text-muted-foreground"}`}
              >
                {v === "map" ? "Mapa" : "Lista"}
              </button>
            ))}
          </div>
          <button type="button" className={toolbarButton} disabled={!onMap} onClick={() => controls.current?.zoomOut()} aria-label="Alejar">
            −
          </button>
          <button type="button" className={toolbarButton} disabled={!onMap} onClick={() => controls.current?.zoomIn()} aria-label="Acercar">
            +
          </button>
          <button type="button" className={toolbarButton} disabled={!onMap} onClick={() => controls.current?.showAll()}>
            Ver toda la aldea
          </button>
          <label className="sr-only" htmlFor="village-goto">
            Ir a una zona
          </label>
          <select
            id="village-goto"
            className={toolbarButton}
            value={selection?.kind === "location" ? selection.id : ""}
            onChange={(e) => e.target.value && openLocation(e.target.value as LocationId)}
          >
            <option value="">Ir a…</option>
            {VILLAGE_LOCATIONS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 gap-3">
        <div className="relative min-w-0 flex-1 overflow-hidden rounded-[var(--radius)] border border-border bg-card">
          {onMap ? (
            <>
              <VillageScene selection={selection} onSelect={setSelection} controls={controls} />
              <p className="pointer-events-none absolute bottom-2 left-3 rounded-full bg-card/85 px-3 py-1 text-xs text-muted-foreground">
                Arrastra para moverte · rueda o pellizca para hacer zoom · toca un edificio o un personaje
              </p>
            </>
          ) : (
            <div className="h-full overflow-y-auto">
              <VillageListView onOpenLocation={openLocation} onOpenCharacter={openCharacter} />
            </div>
          )}
        </div>

        {selection && (
          <aside
            aria-label="Detalle"
            className="absolute inset-x-0 bottom-0 z-10 max-h-[75%] overflow-y-auto rounded-[var(--radius)] border border-border bg-card p-5 shadow-xl lg:static lg:max-h-none lg:w-96 lg:shrink-0 lg:shadow-none"
          >
            <div className="mb-2 flex justify-end">
              <button type="button" onClick={() => setSelection(null)} className={toolbarButton} aria-label="Cerrar panel">
                Cerrar
              </button>
            </div>
            {selection.kind === "character" ? (
              <AgentProfilePanel character={findCharacter(selection.id)} onOpenLocation={openLocation} />
            ) : (
              <DepartmentPanel location={findLocation(selection.id)} onOpenCharacter={openCharacter} />
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
