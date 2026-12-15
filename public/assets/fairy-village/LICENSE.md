# Tana's Fairy Village — art assets

Every file in this folder is **original artwork made for Tana's Bakery Shop**.
It was written as SVG by code in `scripts/fairy-village-art/` (no third-party
images, fonts, icons or asset packs are included, and no paid tool, AI image
service or credit was used).

- Owner: Tana's Bakery Shop.
- Cost: none.
- Third-party assets: none. If one is ever added, list it here with its source
  URL, author and licence (only CC0 / public domain, or a licence whose
  conditions are met, are allowed).

The owner's reference images were used only as mood guidance and are not part
of this repository.

## Regenerating

```bash
node scripts/fairy-village-art/build.mjs
```

The script reads zone positions and characters from
`src/modules/village/domain/`, so the background paths always lead to the
buildings' doors.

## Folders

| Folder | Content |
|---|---|
| `backgrounds/` | The whole village (2400×1600): meadow, stone paths, waterfall, stream, plaza, trees and flowers |
| `buildings/` | The ten buildings (400×400, ground point at 200,372) |
| `characters/` | The eight agents (240×300, feet at 120,288) and their wings (300×220), animated separately |
| `environment/` | Butterflies, firefly glow, swaying flowers and leaves for the ambient animation |

Animation is procedural in PixiJS (wing flaps, hovering, butterflies,
fireflies, flowers, leaves), so no spritesheets are needed yet.
