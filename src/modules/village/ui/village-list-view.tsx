"use client";

import { charactersAt, currentStatus } from "../domain/characters";
import { VILLAGE_LOCATIONS } from "../domain/locations";
import type { CharacterId, LocationId } from "../domain/types";
import { AgentStatusBadge } from "./status-badge";

/**
 * Text alternative to the map: works on small phones, with the keyboard and
 * with screen readers (Master Prompt §16).
 */
export function VillageListView({
  onOpenLocation,
  onOpenCharacter,
}: {
  onOpenLocation(id: LocationId): void;
  onOpenCharacter(id: CharacterId): void;
}) {
  return (
    <ul className="grid gap-3 p-3 sm:grid-cols-2">
      {VILLAGE_LOCATIONS.map((l) => (
        <li
          key={l.id}
          className="rounded-[var(--radius)] border border-border bg-card p-4"
        >
          <button
            type="button"
            onClick={() => onOpenLocation(l.id)}
            className="text-left font-semibold hover:underline"
          >
            {l.name}
          </button>
          <p className="text-sm text-muted-foreground">{l.department}</p>
          {charactersAt(l.id).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onOpenCharacter(c.id)}
              className="mt-2 flex w-full items-center justify-between gap-2 rounded-full bg-muted/60 px-3 py-1.5 text-left text-sm hover:bg-muted"
            >
              <span className="font-medium">{c.name}</span>
              <AgentStatusBadge status={currentStatus(c.id)} />
            </button>
          ))}
        </li>
      ))}
    </ul>
  );
}
