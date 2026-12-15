import { STATUS_LABELS } from "../domain/characters";
import type { AgentStatus } from "../domain/types";

// Icon + text, never colour alone (Master Prompt §16).
const ICON: Record<AgentStatus, string> = {
  DISPONIBLE: "●",
  TRABAJANDO: "✦",
  ESPERANDO_APROBACION: "⏳",
  COMPLETANDO_TAREA: "✓",
  ERROR: "!",
  DESCONECTADO: "○",
};

const TONE: Record<AgentStatus, string> = {
  DISPONIBLE: "bg-emerald-400/15",
  TRABAJANDO: "bg-amber-400/20",
  ESPERANDO_APROBACION: "bg-violet-400/15",
  COMPLETANDO_TAREA: "bg-sky-400/15",
  ERROR: "bg-destructive/15",
  DESCONECTADO: "bg-muted",
};

export function AgentStatusBadge({ status }: { status: AgentStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE[status]}`}
    >
      <span aria-hidden="true">{ICON[status]}</span>
      {STATUS_LABELS[status]}
    </span>
  );
}
