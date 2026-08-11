/**
 * Vite shared-libs alias — one source of truth for `@spaarke/*` resolution.
 *
 * Any prototype harness project that wants to mount real Spaarke production
 * components should spread `sharedLibsAlias` into its `vite.config.ts` resolve.alias
 * map. This points all `@spaarke/*` imports at source files in the production
 * worktrees, so editing those files in the worktree triggers HMR in the harness.
 *
 * # Environment override
 *
 * The default path assumes `c:/code_files/spaarke-wt-smart-todo-r4` (the current
 * active worktree). To point at a different worktree (or the canonical
 * `c:/code_files/spaarke` main repo), set the `SPAARKE_REPO_ROOT` env var
 * before `npm run dev`:
 *
 * ```bash
 * # PowerShell
 * $env:SPAARKE_REPO_ROOT = "c:/code_files/spaarke"
 * npm run dev
 *
 * # bash
 * SPAARKE_REPO_ROOT=c:/code_files/spaarke npm run dev
 * ```
 *
 * # Adding a new alias
 *
 * 1. Find the package's source root (usually `src/index.ts`)
 * 2. Add a key/value to `sharedLibsAlias` below
 * 3. Add the dir to `transpileSharedLibPaths` if its source files need
 *    React JSX transpilation (most do)
 *
 * # @spaarke/auth — mocked, not aliased
 *
 * Production `@spaarke/auth` is replaced by the prototype mock at
 * `_infra/mocks/auth.ts`. The alias below points there so any component that
 * imports `authenticatedFetch` / `useAuth` / `initAuth` / `resolveRuntimeConfig`
 * gets the mock implementation transparently.
 *
 * # @spaarke/sdap-client — null-aliased
 *
 * Production builds work around the PR #369 cascade via `false` aliases or
 * source-pointed aliases. The prototype follows the same workaround pattern.
 */

import path from "node:path";

const DEFAULT_SPAARKE_ROOT = "c:/code_files/spaarke-wt-smart-todo-r4";

// Allow override via env var
const SPAARKE_ROOT =
  process.env.SPAARKE_REPO_ROOT?.replace(/\\/g, "/") ?? DEFAULT_SPAARKE_ROOT;

// Prototype root (where this file lives). Resolved relative to vite.config.ts.
const PROTOTYPE_ROOT = path.resolve(__dirname, "..").replace(/\\/g, "/");

/**
 * Alias map — spread into the consumer harness's `resolve.alias`.
 *
 * Order matters for subpath aliases: more specific keys come first.
 */
export const sharedLibsAlias: Record<string, string> = {
  // ── @spaarke/ui-components subpath aliases (must come BEFORE the bare alias) ──
  "@spaarke/ui-components/hooks": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.UI.Components/src/hooks/useTwoPanelLayout.ts",
  ),
  "@spaarke/ui-components/PanelSplitter": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.UI.Components/src/components/PanelSplitter/index.ts",
  ),
  "@spaarke/ui-components/utils": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.UI.Components/src/utils/index.ts",
  ),
  "@spaarke/ui-components/services": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.UI.Components/src/services/index.ts",
  ),
  // Direct-path import of the DataGrid framework component — bypasses the bare
  // `@spaarke/ui-components` barrel (which drags lexical / pdfjs / mammoth / d3 /
  // applicationinsights via its full index). Harnesses that only need the grid
  // (e.g. email-communication-intelligence-r2-uat's reconciliation grid) import
  // from this subpath instead of the barrel.
  "@spaarke/ui-components/DataGrid": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.UI.Components/src/components/DataGrid/DataGrid.tsx",
  ),
  // Direct-path import of the SprkModal FormModal preset (ADR-050) — same
  // barrel-bypass rationale as DataGrid above: FormModal only pulls SprkModal +
  // Fluent, so harnesses that want the standard modal can import it without
  // dragging the full barrel's lexical / pdfjs / mammoth / d3 dependencies.
  "@spaarke/ui-components/FormModal": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.UI.Components/src/components/SprkModal/presets/FormModal.tsx",
  ),
  // Direct-path import of the SprkModal WizardModal preset (ADR-050) — same
  // barrel-bypass rationale as FormModal above: WizardModal only pulls SprkModal +
  // Fluent, so harnesses that want the standard wizard shell can import it
  // without dragging the full barrel's lexical / pdfjs / mammoth / d3 deps.
  "@spaarke/ui-components/WizardModal": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.UI.Components/src/components/SprkModal/presets/WizardModal.tsx",
  ),
  "@spaarke/ui-components": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.UI.Components/src/index.ts",
  ),

  // ── Smart To Do peer package ──
  "@spaarke/smart-todo-components": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.SmartTodo.Components/src/index.ts",
  ),

  // ── Smart To Do Code Page (solution app) ──
  // Not a published package; logical alias for the harness so consumers can
  // `import { SmartTodoApp } from "@spaarke/smart-todo-app"`. Points directly
  // at the component file (not main.tsx, which is the host bootstrap).
  "@spaarke/smart-todo-app": path.join(
    SPAARKE_ROOT,
    "src/solutions/SmartTodo/src/SmartTodoApp.tsx",
  ),

  // ── Other peer packages (extend as needed) ──
  "@spaarke/events-components": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.Events.Components/src/index.ts",
  ),
  "@spaarke/ai-widgets": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.AI.Widgets/src/index.ts",
  ),

  // ── Daily Briefing peer package (spaarke-daily-update-service-r5 task 020) ──
  // Subpath alias MUST come before the bare alias (Vite matches longest key).
  "@spaarke/daily-briefing-components/components": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.DailyBriefing.Components/src/components/index.ts",
  ),
  "@spaarke/daily-briefing-components": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.DailyBriefing.Components/src/index.ts",
  ),

  // ── Communication Code Page (email-communication-solution-r4 W4) ──
  // Logical aliases for the harness (not published packages). Subpath BEFORE bare.
  "@spaarke/communication-page/types": path.join(
    SPAARKE_ROOT,
    "src/client/code-pages/CommunicationPage/src/types/communication.ts",
  ),
  "@spaarke/communication-page": path.join(
    SPAARKE_ROOT,
    "src/client/code-pages/CommunicationPage/src/components/CommunicationLayout.tsx",
  ),

  // ── @spaarke/communication-components (email-communication-solution-r5) ──
  // Real npm-style package (`src/client/shared/Spaarke.Communication.Components`)
  // with an `exports` map — mirror its subpaths here. Subpath aliases BEFORE
  // the bare alias. `/components` (Layer-2 presentational: EmailWorkspace,
  // EmailConnectionsReview, etc.) deliberately does NOT pull in `/widgets`
  // (which needs `@microsoft/signalr` for CommunicationsWorkspaceWidget) —
  // harnesses that only need the reading-pane surfaces should import from
  // this subpath, not the bare package, to avoid that extra dependency.
  "@spaarke/communication-components/logic/connections": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.Communication.Components/src/logic/connections/index.ts",
  ),
  "@spaarke/communication-components/components": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.Communication.Components/src/components/index.ts",
  ),
  "@spaarke/communication-components": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.Communication.Components/src/index.ts",
  ),

  // ── Auth: MOCKED (prototype-only) ──
  // Maps to _infra/mocks/auth.ts so consumers of `@spaarke/auth` get the
  // mock authenticatedFetch / useAuth / initAuth / resolveRuntimeConfig.
  "@spaarke/auth": path.join(PROTOTYPE_ROOT, "_infra/mocks/auth.ts"),

  // ── SdapClient: source-pointed workaround for PR #369 cascade ──
  "@spaarke/sdap-client": path.join(
    SPAARKE_ROOT,
    "src/client/shared/Spaarke.SdapClient/src/index.ts",
  ),
};

/**
 * React plugin `include` paths — directories whose `.tsx/.ts` files need
 * JSX transpilation when consumed via source aliases (above).
 *
 * Spread into the @vitejs/plugin-react config's `include` array.
 */
export const transpileSharedLibPaths: string[] = [
  path.join(SPAARKE_ROOT, "src/client/shared/Spaarke.UI.Components/src/**/*.{ts,tsx}"),
  path.join(SPAARKE_ROOT, "src/client/shared/Spaarke.SmartTodo.Components/src/**/*.{ts,tsx}"),
  path.join(SPAARKE_ROOT, "src/client/shared/Spaarke.Events.Components/src/**/*.{ts,tsx}"),
  path.join(SPAARKE_ROOT, "src/client/shared/Spaarke.AI.Widgets/src/**/*.{ts,tsx}"),
  path.join(SPAARKE_ROOT, "src/client/shared/Spaarke.SdapClient/src/**/*.{ts,tsx}"),
  path.join(SPAARKE_ROOT, "src/client/shared/Spaarke.DailyBriefing.Components/src/**/*.{ts,tsx}"),
  // For mounting actual Code Pages (SmartTodo Code Page sources):
  path.join(SPAARKE_ROOT, "src/solutions/SmartTodo/src/**/*.{ts,tsx}"),
  // Communication Code Page (email-communication-solution-r4 W4):
  path.join(SPAARKE_ROOT, "src/client/code-pages/CommunicationPage/src/**/*.{ts,tsx}"),
  // @spaarke/communication-components (email-communication-solution-r5):
  path.join(SPAARKE_ROOT, "src/client/shared/Spaarke.Communication.Components/src/**/*.{ts,tsx}"),
];

/**
 * Dedup list — Fluent + React must come from prototype's node_modules,
 * not duplicated via the shared-lib node_modules (which would crash with
 * "two copies of React" errors).
 *
 * Spread into resolve.dedupe.
 */
export const sharedLibsDedup: string[] = [
  "react",
  "react-dom",
  "scheduler",
  "@fluentui/react-components",
  "@fluentui/react-icons",
  "@fluentui/react-context-selector",
  "@hello-pangea/dnd",
];

// Debug: log the resolved root on Vite startup (only when --debug or VITE_DEBUG)
if (process.env.VITE_DEBUG || process.env.npm_config_loglevel === "verbose") {
  // eslint-disable-next-line no-console
  console.log("[vite.shared-libs] SPAARKE_ROOT =", SPAARKE_ROOT);
  // eslint-disable-next-line no-console
  console.log("[vite.shared-libs] aliases:", Object.keys(sharedLibsAlias));
}
