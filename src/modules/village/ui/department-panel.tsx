"use client";

import Link from "next/link";
import { charactersAt, currentStatus } from "../domain/characters";
import type { CharacterId, VillageLocation } from "../domain/types";
import { buildingArt } from "./art";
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
    <div>
      <div className="relative h-64 overflow-hidden rounded-t-2xl bg-[radial-gradient(ellipse_at_50%_45%,#fff3d6_0%,#f3dfc0_60%,#d9c7a0_100%)]">
        {/* eslint-disable-next-line @next/next/no-img-element -- local optimised art */}
        <img
          src={buildingArt(location.id)}
          alt={`Ilustración de ${location.name}`}
          className="absolute inset-0 m-auto h-full w-full object-contain p-2"
        />
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#fff8ec] to-transparent" />
      </div>
      <div className="space-y-5 px-5 pb-5">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-semibold text-[#4a2a3a]">
            {location.name}
          </h2>
          <p className="text-sm text-muted-foreground">{location.department}</p>
        </div>
        <p className="text-sm">{location.description}</p>

        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Agentes
          </h3>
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
                      <span className="text-muted-foreground">
                        {" "}
                        · {c.title}
                      </span>
                    </span>
                    <AgentStatusBadge status={currentStatus(c.id)} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Indicadores y tareas
          </h3>
          <p className="rounded-[var(--radius)] bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
            Se conectarán con los datos reales del ERP en una fase siguiente.
          </p>
        </section>

        {location.erpLinks.length > 0 && (
          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Abrir en el ERP
            </h3>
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
    </div>
  );
}
