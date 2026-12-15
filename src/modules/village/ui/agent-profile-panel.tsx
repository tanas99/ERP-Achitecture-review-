"use client";

import { currentStatus } from "../domain/characters";
import { findLocation } from "../domain/locations";
import type { LocationId, VillageCharacter } from "../domain/types";
import { CharacterPortrait } from "./character-portrait";
import { AgentStatusBadge } from "./status-badge";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-1.5">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-[var(--radius)] bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
      {children}
    </p>
  );
}

/**
 * Agent profile (Master Prompt §8). Every operational field is honest: there is
 * no agent engine yet, so tasks, activity and chat show clear empty states.
 */
export function AgentProfilePanel({
  character,
  onOpenLocation,
}: {
  character: VillageCharacter;
  onOpenLocation(id: LocationId): void;
}) {
  const status = currentStatus(character.id);
  const home = findLocation(character.home);
  return (
    <div>
      <CharacterPortrait character={character} />
      <div className="space-y-5 px-5 pb-5">
        <div className="-mt-6 relative space-y-1">
          <h2 className="font-serif text-2xl font-semibold text-[#4a2a3a]">
            {character.name}
          </h2>
          <p className="text-sm">{character.title}</p>
          <p className="text-sm text-muted-foreground">
            {character.department}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <AgentStatusBadge status={status} />
          </div>
        </div>

        <p className="text-sm italic text-muted-foreground">
          {character.personality}
        </p>

        <Section title="Vive en">
          <button
            type="button"
            onClick={() => onOpenLocation(home.id)}
            className="text-sm font-medium text-primary underline-offset-2 hover:underline"
          >
            {home.name}
          </button>
        </Section>

        <Section title="Tarea actual">
          <Empty>Ninguna. El motor de agentes todavía no está conectado.</Empty>
        </Section>

        <Section title="Responsabilidades">
          <ul className="list-disc space-y-0.5 pl-5 text-sm">
            {character.responsibilities.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Section>

        <Section title="Herramientas previstas (aún no conectadas)">
          <ul className="list-disc space-y-0.5 pl-5 text-sm">
            {character.plannedTools.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Section>

        <Section title="Siempre te pedirá permiso para">
          <ul className="list-disc space-y-0.5 pl-5 text-sm">
            {character.requiresApproval.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Section>

        <Section title="Tareas pendientes y completadas">
          <Empty>Sin tareas registradas.</Empty>
        </Section>

        <Section title="Última actividad e historial">
          <Empty>Sin actividad registrada.</Empty>
        </Section>

        <Section title={`Conversar con ${character.name}`}>
          <form
            className="flex gap-2"
            onSubmit={(e) => e.preventDefault()}
            aria-describedby={`chat-note-${character.id}`}
          >
            <label htmlFor={`chat-${character.id}`} className="sr-only">
              Mensaje para {character.name}
            </label>
            <input
              id={`chat-${character.id}`}
              disabled
              placeholder="Ej.: Revisa los pedidos de mañana"
              className="h-10 min-w-0 flex-1 rounded-full border border-input bg-muted/50 px-4 text-sm"
            />
            <button
              type="submit"
              disabled
              className="h-10 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground opacity-50"
            >
              Enviar
            </button>
          </form>
          <p
            id={`chat-note-${character.id}`}
            className="text-xs text-muted-foreground"
          >
            El chat se activará cuando el agente esté conectado (Fases 4 y 5).
          </p>
        </Section>
      </div>
    </div>
  );
}
