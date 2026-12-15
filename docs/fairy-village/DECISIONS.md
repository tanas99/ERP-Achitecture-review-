# Fairy Village — decision log

## 2026-12-15 · Fase 1 + Etapa 0/1

1. **PixiJS 8 used imperatively, without `@pixi/react`.** The scene is one
   client component that creates the Pixi `Application` in an effect. Fewer
   moving parts than a React reconciler for a mostly static map; React keeps
   the panels. Can be revisited if the scene grows many reactive parts.
2. **pixi-viewport 7** for drag, wheel, pinch, clamping and animated focus.
3. **No Three.js / React Three Fiber** (2D art direction).
4. **Placeholders are vector shapes**, not bitmap assets, so nothing has to be
   licensed before the art stage. Final art: original characters inspired by a
   hand-painted fairy-tale style; the owner's reference image is a protected
   character and is used for mood only.
5. **No database changes in Etapa 1.** Zones and characters are code config.
   Agent tables (`Agent`, `AgentTask`, `AgentExecution`, `AgentMessage`,
   `AgentToolGrant`, `Approval`) come in Fase 5 as an additive migration.
6. **`/aldea` reuses the `dashboard:view` capability.** Every role that sees the
   panel can see the village; per-department visibility comes with real data.
7. **Shopify is out of scope**: the business no longer uses it.
8. **Lint boundaries codified** (Etapa 0): a module may import its own layers,
   `shared/domain` is the shared kernel, and app routes may import a module's
   `ui` layer. Cross-module internals remain errors.

## 2026-12-15 · Fase 3 (art v1)

9. **Zero-cost art, written as SVG by code** (`scripts/fairy-village-art/`).
   Owner's rule: no purchases, subscriptions, paid AI or credits. No third-party
   assets are used, so there is no licence to track beyond our own
   (`public/assets/fairy-village/LICENSE.md`).
10. **Style:** storybook vector illustration (outlined, soft gradients, glowing
    windows) in Tana's palette. Painterly textures like the owner's mood images
    are beyond hand-written SVG; a later pass can repaint the background in
    Krita (free) and drop it in as `backgrounds/village.webp`.
11. **SVG shipped as-is** and rasterised by Pixi at load (background at 1×,
    sprites at 2×). No build step, crisp sprites, small files (~0.5 MB total).
12. **Animation is procedural** (wings, hovering, butterflies, fireflies,
    flowers, leaves). It is decorative only and never signals an agent state;
    it is disabled with `prefers-reduced-motion`.
13. **Placeholders removed.** Buildings and characters now use the original
    illustrations; the page says "Ilustraciones originales (versión 1)".

## 2026-12-15 · Fase 3 (art v2, painted storybook)

14. **Art v1 rejected by the owner** ("children's map of vector icons"). The SVG
    art and `scripts/fairy-village-art/` were removed.
15. **Painted with Higgsfield (Seedream 5.5)** on the owner's existing Plus plan.
    The owner authorised spending only the 60 credits already in the account;
    nothing was bought or upgraded. ~31.5 credits were used. The owner holds the
    rights to the outputs (commercial use allowed). Characters are original;
    the owner's reference image was used only as mood.
16. **One painting is the village.** All ten buildings are painted into a single
    2720×1536 background; buildings are invisible hotspots that glow and show
    their name on hover. The camera uses "cover" so the painting always fills
    the frame. Agents are separate painted figures with transparent background.
17. **Labels only on interaction**, controls float discreetly over the
    painting, and the side panel shows the painted building or agent.
18. **Animation stays procedural and decorative** (breathing/floating agents,
    fireflies, light motes, lantern glow), disabled with `prefers-reduced-motion`.

