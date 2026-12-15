/**
 * Village domain types (pure TS — no React, Pixi or Prisma).
 *
 * The village is a VISUAL layer over the ERP. Nothing here holds business rules:
 * locations and characters are presentation config. Real agent state will come
 * from the backend in a later stage (Fase 5); until then every agent is shown as
 * DESCONECTADO so the map never pretends an agent is working.
 */

/** Agent status, exactly the six states of the Master Prompt §7. */
export type AgentStatus =
  | "DISPONIBLE"
  | "TRABAJANDO"
  | "ESPERANDO_APROBACION"
  | "COMPLETANDO_TAREA"
  | "ERROR"
  | "DESCONECTADO";

export type CharacterKind = "HADA" | "ELFO" | "ELFA";

export type LocationId =
  | "castillo"
  | "mercado"
  | "tesoreria"
  | "panaderia"
  | "jardin"
  | "estudio"
  | "casa-equipo"
  | "casa-administracion"
  | "plaza"
  | "sala-reuniones";

export type CharacterId =
  | "victoria"
  | "sofia"
  | "tomas"
  | "amelia"
  | "mateo"
  | "luna"
  | "valentina"
  | "marina";

/** Official Tana's palette (Master Prompt §4.3). */
export const TANAS_PALETTE = {
  fucsia: "#E5007D",
  rosa: "#EC68A5",
  blanco: "#FFFFFF",
  oliva: "#A6B58A",
  amarillo: "#F5DF80",
  naranja: "#EBA477",
} as const;

export type PaletteColor = keyof typeof TANAS_PALETTE;

export interface Point {
  x: number;
  y: number;
}

export interface VillageLocation {
  id: LocationId;
  name: string;
  department: string;
  /** What this zone covers in the business, in plain Spanish. */
  description: string;
  /** Existing ERP routes this zone relates to (shown as shortcuts). */
  erpLinks: { label: string; href: string }[];
  /** Centre of the building as painted in the village background, in world pixels. */
  position: Point;
  /** Half-width and half-height of the clickable area around `position`. */
  hotspot: { rx: number; ry: number };
}

export interface VillageCharacter {
  id: CharacterId;
  /** Default name; will become editable from Configuración. */
  name: string;
  title: string;
  department: string;
  kind: CharacterKind;
  personality: string;
  responsibilities: string[];
  /** Tools this agent is PLANNED to get. None is connected yet. */
  plannedTools: string[];
  /** Things the agent must never do without the owner's approval. */
  requiresApproval: string[];
  home: LocationId;
  /** Where the character's feet stand on the painted village, in world pixels. */
  spot: Point;
}

/** World size: the painted village background is 2720×1536 pixels. */
export const WORLD = { width: 2720, height: 1536 } as const;
