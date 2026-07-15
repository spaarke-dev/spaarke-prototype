/**
 * Vite config — production component harness template.
 *
 * Imports the shared `_infra/vite.shared-libs.ts` for `@spaarke/*` aliasing
 * + React-plugin transpile paths. The only project-specific bit here is
 * `root` + `base` for asset serving.
 */

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// Import the shared alias config from the prototype's _infra/ directory.
// Resolved relative to this file's location: <prototype-root>/projects/<name>/
// 3 levels up = prototype root.
import {
  sharedLibsAlias,
  sharedLibsDedup,
  transpileSharedLibPaths,
} from "../../_infra/vite.shared-libs";

export default defineConfig({
  plugins: [
    react({
      include: ["src/**/*.{ts,tsx}", ...transpileSharedLibPaths],
    }),
  ],
  resolve: {
    alias: {
      ...sharedLibsAlias,
    },
    dedupe: sharedLibsDedup,
  },
  server: {
    port: 5173,
    open: true,
  },
});
