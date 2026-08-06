/**
 * Vite config — Mode-1 UX experiment: External Access module-host SPA.
 *
 * This experiment consumes REAL @spaarke/ui-components production primitives
 * (ActionCard, ActionCardRow, ThemeToggle, useTheme) via narrow source-path
 * aliases. We deliberately do NOT alias the bare `@spaarke/ui-components`
 * barrel — its index.ts re-exports the whole library (lexical / pdfjs /
 * mammoth / d3 / applicationinsights) which would bloat the module graph and
 * break dev startup. Narrow aliases keep the graph tiny and HMR fast.
 *
 * SPAARKE_ROOT is pinned to THIS worktree so the reviewer does not need to set
 * the SPAARKE_REPO_ROOT env var (the shared _infra default points at a
 * different worktree). Throwaway prototype: explicit > clever.
 */

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const SPAARKE_ROOT = "c:/code_files/spaarke-wt-SPA-external-access-platform-r2";
const UI = `${SPAARKE_ROOT}/src/client/shared/Spaarke.UI.Components/src`;
// The aliased shared source (ConversationView → MessageBubble → sanitizeEmailHtml)
// does `import DOMPurify from 'dompurify'`. That file lives in the R2 worktree,
// so Node resolves the bare specifier from THERE and never reaches this
// experiment's node_modules. Pin the bare specifier to THIS project's installed
// copy (explicit > clever — throwaway prototype).
const PROTO_ROOT = "c:/code_files/spaarke-prototype/projects/2026-08-external-access-module-host";

export default defineConfig({
  plugins: [
    react({
      // Transpile JSX in the aliased shared-lib source files.
      include: ["src/**/*.{ts,tsx}", `${UI}/**/*.{ts,tsx}`],
    }),
  ],
  resolve: {
    alias: {
      // Narrow, barrel-avoiding aliases → real production component sources.
      "@spaarke/ui-components/ActionCardRow": `${UI}/components/WorkspaceShell/ActionCardRow.tsx`,
      "@spaarke/ui-components/ActionCard": `${UI}/components/WorkspaceShell/ActionCard.tsx`,
      "@spaarke/ui-components/ThemeToggle": `${UI}/components/ThemeToggle/index.ts`,
      "@spaarke/ui-components/useTheme": `${UI}/hooks/useTheme.ts`,
      // SprkModal presets (task 003). Each preset .tsx imports `../SprkModal`
      // (relative → resolves on disk), so the base shell + its local deps
      // (ModalWindowControls / ModalScrollArea / sizes) come along without the
      // heavy bare barrel. ADR-050: every dialog is a preset, never hand-rolled.
      "@spaarke/ui-components/WizardModal": `${UI}/components/SprkModal/presets/WizardModal.tsx`,
      "@spaarke/ui-components/FormModal": `${UI}/components/SprkModal/presets/FormModal.tsx`,
      "@spaarke/ui-components/PreviewModal": `${UI}/components/SprkModal/presets/PreviewModal.tsx`,
      "@spaarke/ui-components/ConfirmModal": `${UI}/components/SprkModal/presets/ConfirmModal.tsx`,
      "@spaarke/ui-components/BrowseModal": `${UI}/components/SprkModal/presets/BrowseModal.tsx`,
      // Real shared ConversationView (FR-27 Messages). Its local barrel pulls the
      // CommunicationTimeline core (reducer/useThreadPoll/buildTimeline) + subcomponents
      // via relative imports that resolve on disk. MessageBubble → sanitizeEmailHtml →
      // `dompurify` (added as a narrow dep in package.json). All BFF I/O is injected
      // (authenticatedFetch/bffBaseUrl) — we supply mocks (messagesMock.ts).
      "@spaarke/ui-components/ConversationView": `${UI}/components/ConversationView/index.ts`,
      // Pin the shared source's bare `dompurify` import to this project's copy.
      dompurify: `${PROTO_ROOT}/node_modules/dompurify`,
    },
    // React + Fluent must resolve to a single copy (this experiment's
    // node_modules), never a duplicate dragged in via the shared source.
    dedupe: [
      "react",
      "react-dom",
      "scheduler",
      "@fluentui/react-components",
      "@fluentui/react-icons",
      "@fluentui/react-context-selector",
    ],
  },
  server: {
    port: 5175,
    open: true,
    fs: {
      // The aliased @spaarke/ui-components source lives in the R2 worktree,
      // outside this experiment's root — allow Vite to serve it in dev.
      allow: [".", SPAARKE_ROOT],
    },
  },
});
