"use client";

import Link from "next/link";
import { charactersAt, currentStatus } from "../domain/characters";
import type { CharacterId, VillageLocation } from "../domain/types";
import { AgentStatusBadge } from "./status-badge";

/**
 * Department panel for a building (Master Prompt §8). Shortcuts go to the ERP
 * screens that already exist; indicators stay empty until real data is wired
 * (Fase 7), so no example figure is ever shown as real.
 */
export function DepartmentPanel({
  location,
  onOpenCharacter,
}: {
  location: VillageLocation;
  onOpenCharacter(id: CharacterId): void;
}) {
  const residents = charactersAt(location.id);
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- local SVG, no optimisation needed */}
        <img
          src={`/assets/fairy-village/buildings/${location.id}.svg`}
          alt={`Ilustración de ${location.name}`}
          className="h-24 w-24 shrink-0 rounded-[var(--radius)] bg-gradient-to-b from-[#fff6e0] to-[#d7e8bb]"
        />
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">{location.name}</h2>
          <p className="text-sm text-muted-foreground">{location.department}</p>
        </div>
      </div>
      <p className="text-sm">{location.description}</p>

      <section className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Agentes</h3>
        {residents.length === 0 ? (
          <p className="rounded-[var(--radius)] bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
            Aquí no vive ningún agente. Es un lugar de encuentro.
          </p>
        ) : (
          <ul className="space-y-2">
            {residents.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => onOpenCharacter(c.id)}
                  className="flex w-full items-center justify-between gap-2 rounded-[var(--radius)] border border-border px-3 py-2 text-left text-sm hover:bg-muted"
                >
                  <span>
                    <span className="font-medium">{c.name}</span>
                    <span className="text-muted-foreground"> · {c.title}</span>
                  </span>
                  <AgentStatusBadge status={currentStatus(c.id)} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Indicadores y tareas</h3>
        <p className="rounded-[var(--radius)] bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
          Se conectarán con los datos reales del ERP en una fase siguiente.
        </p>
      </section>

      {location.erpLinks.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Abrir en el ERP</h3>
          <div className="flex flex-wrap gap-2">
            {location.erpLinks.map((link) => (
              <Link
                key={link.href + link.label}
                href={link.href}
                className="rounded-full border border-border px-3 py-1.5 text-sm hover:bg-muted"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
