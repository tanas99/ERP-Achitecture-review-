import type { VillageCharacter } from "../domain/types";
import { characterArt } from "./art";

/** The agent's painted illustration, shown at the top of its profile. */
export function CharacterPortrait({
  character,
}: {
  character: VillageCharacter;
}) {
  return (
    <div className="relative h-72 overflow-hidden rounded-t-2xl bg-[radial-gradient(ellipse_at_50%_35%,#fff3d6_0%,#f3dfc0_55%,#d9c7a0_100%)]">
      {/* eslint-disable-next-line @next/next/no-img-element -- local optimised art */}
      <img
        src={characterArt(character.id)}
        alt={`Ilustración de ${character.name}, ${character.title}`}
        className="absolute left-1/2 top-3 h-[150%] max-w-none -translate-x-1/2 object-contain object-top"
      />
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#fff8ec] to-transparent" />
    </div>
  );
}
