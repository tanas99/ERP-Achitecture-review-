import type { CharacterId, LocationId } from "../domain/types";

/**
 * Painted art of the village (storybook watercolour/gouache style), generated
 * for Tana's Bakery Shop with the owner's Higgsfield plan and optimised for the
 * web. See /public/assets/fairy-village/LICENSE.md.
 */
const PAINTED = "/assets/fairy-village/painted";
const EXT = "webp";

export const villageBackground = `${PAINTED}/backgrounds/aldea-16x9.${EXT}`;
export const buildingArt = (id: LocationId) =>
  `${PAINTED}/buildings/${id}.${EXT}`;
export const characterArt = (id: CharacterId) =>
  `${PAINTED}/characters/${id}.${EXT}`;
