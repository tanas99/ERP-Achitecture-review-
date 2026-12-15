import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const root = dirname(fileURLToPath(import.meta.url));

// eslint-config-next 15 ships an eslintrc-style config; load it through
// FlatCompat (the supported path for ESLint 9 flat config).
const compat = new FlatCompat({ baseDirectory: root });

/**
 * Module boundary rules (ARCHITECTURE.md §2/§3):
 *  - Other modules may import ONLY from a module's public `index.ts`.
 *  - A module may import its own internal layers.
 *  - `shared/domain` is the shared kernel and may be imported from anywhere.
 *  - App routes (`src/app`) may import a module's `ui` layer (its components).
 *  - The domain layer must stay free of framework/infrastructure imports.
 */
const BOUNDARY_MESSAGE =
  "Import a module only through its public index.ts (e.g. '@/modules/orders'), not its internal layers.";

const internalLayers = (allow = []) => ({
  group: [
    "@/modules/*/domain/*",
    "@/modules/*/application/*",
    "@/modules/*/infrastructure/*",
    "@/modules/*/ui/*",
    "!@/modules/shared/domain/*",
    ...allow.map((p) => `!${p}`),
  ],
  message: BOUNDARY_MESSAGE,
});

const modules = readdirSync(join(root, "src/modules"), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

const config = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts"] },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      "no-restricted-imports": ["error", { patterns: [internalLayers()] }],
    },
  },
  {
    files: ["src/app/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [internalLayers(["@/modules/*/ui/*"])] },
      ],
    },
  },
  ...modules.map((name) => ({
    files: [`src/modules/${name}/**/*.{ts,tsx}`],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [internalLayers([`@/modules/${name}/**`])] },
      ],
    },
  })),
  {
    // The domain layer must remain pure: no Prisma, no Next, no React.
    files: ["src/modules/*/domain/**/*.ts", "src/modules/shared/domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@prisma/client", "next", "next/*", "react", "react-dom"],
              message: "The domain layer must not depend on frameworks or infrastructure.",
            },
          ],
        },
      ],
    },
  },
];

export default config;
