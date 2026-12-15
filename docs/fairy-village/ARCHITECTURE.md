# Tana's Fairy Village — architecture

The village is a **visual layer** over the ERP. The ERP backend stays the source
of truth; the map never holds business rules, money logic or calls to AI
providers (Master Prompt §11).

## Layers

```
Browser
 ├─ Village scene (PixiJS 8 + pixi-viewport)   draws the map, reports clicks
 ├─ React panels (profile, department, list)   shows details, links to the ERP
Next.js server
 ├─ /aldea route                               auth + authorize("dashboard:view")
 ├─ modules/village                            presentation config (zones, characters)
 ├─ existing ERP modules                       unchanged
Later stages
 ├─ modules/agents   tasks, executions, approvals, LLM provider port, tool registry
 ├─ worker (pg-boss) runs agents outside the request, with time/cost limits
 └─ n8n              signed, idempotent webhooks (WebhookEvent)
```

## Module `src/modules/village`

| Path | Role |
|---|---|
| `domain/types.ts` | Types, official palette, world size, the six agent states |
| `domain/locations.ts` | The ten zones and their position on a 2400×1600 world |
| `domain/characters.ts` | The eight agents (names editable later), `currentStatus()` |
| `domain/village.test.ts` | Config invariants (ids, bounds, palette, no fake activity) |
| `ui/village-scene.tsx` | Pixi app + camera (drag, wheel, pinch, focus, fit) |
| `ui/draw.ts` | Loads the SVG art as textures, builds building/character nodes, ambient life |
| `ui/fairy-village.tsx` | Root client component: toolbar, map/list, side panel |
| `ui/agent-profile-panel.tsx` | Agent profile with honest empty states and disabled chat |
| `ui/department-panel.tsx` | Zone panel: residents, ERP shortcuts |
| `ui/village-list-view.tsx` | Text alternative for phones, keyboard and screen readers |

## Rules that hold in every stage

- `currentStatus()` returns `DESCONECTADO` until the agent engine exists. The map
  must never show an agent working without a real execution.
- Painted art lives in `public/assets/fairy-village/painted/` (see its LICENSE.md). Building hotspots and agent spots are coordinates on the 2720×1536 painting, in `domain/locations.ts` and `domain/characters.ts`.
- No example figures are shown as real data.
- Agents will act only through existing use cases, which call `authorize()`.
