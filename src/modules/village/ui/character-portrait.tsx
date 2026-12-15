import { TANAS_PALETTE, type VillageCharacter } from "../domain/types";

/**
 * Simple SVG placeholder portrait, matching the shapes drawn on the map.
 * Replaced by the original illustrations in Fase 3.
 */
export function CharacterPortrait({ character, size = 96 }: { character: VillageCharacter; size?: number }) {
  const outfit = TANAS_PALETTE[character.outfit];
  const wings = TANAS_PALETTE[character.wings];
  const elf = character.kind !== "HADA";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={`Ilustración provisional de ${character.name}`}
      className="shrink-0 rounded-[var(--radius)] bg-[#e4ecd3]"
    >
      <ellipse cx="34" cy="44" rx={elf ? 12 : 16} ry={elf ? 20 : 26} fill={wings} opacity="0.6" stroke="#6b3a52" strokeOpacity="0.5" />
      <ellipse cx="66" cy="44" rx={elf ? 12 : 16} ry={elf ? 20 : 26} fill={wings} opacity="0.6" stroke="#6b3a52" strokeOpacity="0.5" />
      <polygon points="34,88 50,52 66,88" fill={outfit} stroke="#6b3a52" strokeWidth="2" strokeLinejoin="round" />
      {elf && (
        <>
          <polygon points="38,38 28,30 39,44" fill="#f6d3bd" stroke="#6b3a52" />
          <polygon points="62,38 72,30 61,44" fill="#f6d3bd" stroke="#6b3a52" />
        </>
      )}
      <circle cx="50" cy="38" r="13" fill="#f6d3bd" stroke="#6b3a52" strokeWidth="2" />
      <ellipse cx="50" cy="28" rx="14" ry="7" fill="#7a3e2a" />
      <text x="50" y="76" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6b3a52">
        {character.name.charAt(0)}
      </text>
    </svg>
  );
}
