import type { VillageCharacter } from "../domain/types";

const ASSETS = "/assets/fairy-village/characters";

/** Portrait built from the same original SVG illustration used on the map. */
export function CharacterPortrait({ character, size = 112 }: { character: VillageCharacter; size?: number }) {
  return (
    <div
      role="img"
      aria-label={`Ilustración de ${character.name}, ${character.title}`}
      className="relative shrink-0 overflow-hidden rounded-[var(--radius)] bg-gradient-to-b from-[#fff6e0] to-[#d7e8bb]"
      style={{ width: size, height: size * 1.15 }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- local SVG, no optimisation needed */}
      <img src={`${ASSETS}/${character.id}-wings.svg`} alt="" className="absolute left-1/2 top-[14%] w-[118%] max-w-none -translate-x-1/2" />
      {/* eslint-disable-next-line @next/next/no-img-element -- local SVG, no optimisation needed */}
      <img src={`${ASSETS}/${character.id}.svg`} alt="" className="absolute bottom-0 left-1/2 h-full -translate-x-1/2" />
    </div>
  );
}
