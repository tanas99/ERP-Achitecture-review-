/**
 * Village module — PUBLIC API. Visual layer of Tana's Fairy Village.
 * Presentation config only: business rules stay in the ERP modules.
 * App routes render `@/modules/village/ui/fairy-village` (client component).
 */
export { VILLAGE_LOCATIONS, findLocation } from "./domain/locations";
export {
  VILLAGE_CHARACTERS,
  STATUS_LABELS,
  charactersAt,
  currentStatus,
  findCharacter,
} from "./domain/characters";
export * from "./domain/types";
