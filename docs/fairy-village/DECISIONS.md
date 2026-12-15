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
