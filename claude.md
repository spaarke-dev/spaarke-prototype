# Spaarke UX Prototype - Claude Code Instructions

## Purpose

This repository is a **UX sandbox and visual contract** for the Spaarke application. It is designed for:

- Designing and testing UX patterns
- Validating navigation, dialogs, side panes, tabs, lists, and cards
- Producing screenshots and recordings to guide real implementation
- AI-directed coding with clear constraints

## Non-Goals (Strict)

- **No production logic** - Prototype only
- **No backend** - All data is mocked
- **No authentication** - No user management
- **No Dataverse / Power Platform** - Standalone React app

---

## Production Component Harnesses (NEW — 2026-06)

In addition to standalone UX experiments (the original purpose), this repo now supports **production component harnesses** — Vite apps that mount REAL Spaarke production components (widgets + Code Pages from `c:\code_files\spaarke-wt-*` worktrees) inside the prototype sandbox with mocked Xrm / auth / data, for sub-second hot-reload visual iteration.

### Architecture

| Layer | Location | Purpose |
|---|---|---|
| **Shared mocks** | `_infra/mocks/` | Xrm.WebApi/Navigation/Utility/Page (full surface) + `@spaarke/auth` stubs + BroadcastChannel dev wrapper. Installed via one `installMocks({seed})` call. |
| **Shared seed factories** | `_infra/seed/factories/sprk_*.ts` | Per-Dataverse-entity record factories. Realistic shapes; configurable counts/spreads. |
| **Named seed presets** | `_infra/seed/presets/*.ts` | Pre-baked scenarios ("smart-todo-default" = 15 todos across buckets). |
| **Shared Vite alias** | `_infra/vite.shared-libs.ts` | One source of truth for all `@spaarke/*` package aliases pointing to source files in production worktrees. |
| **Harness template** | `projects/_templates/prod-component-harness/` | Copy-able template. Install in 5 min. |
| **Specific harness consumers** | `projects/<project>-uat/` | One per project undergoing UAT (e.g., `smart-todo-r4-uat/`). |

### When to use a harness vs. a standalone experiment

| Use a **standalone UX experiment** when | Use a **production component harness** when |
|---|---|
| Designing a NEW UI pattern not yet in production | Iterating on EXISTING production UI you want to refine |
| Visual contract / mockup work | Visual UAT cycles where deploy is the bottleneck |
| No production source exists yet | Production source exists in a `spaarke-wt-*` worktree |
| Mock data is invented to suit the design | Mock data should mirror the real Dataverse schema |

### AI-directed workflow (binding for agents)

When asked to "iterate on the X widget" or "fix UAT issue Y in the Z app":
1. **Check if a harness exists**: look for `projects/<project>-uat/` in this repo
2. **If absent**: copy `projects/_templates/prod-component-harness/` and rename; install + run dev server
3. **Edit production source IN the production worktree** (e.g. `c:\code_files\spaarke-wt-X\src\client\shared\...`); the harness HMR-reloads via the Vite alias
4. **Never** put production code in the harness (only mocks, seed data, mount shell)
5. **Standard git workflow**: production worktree changes get committed/PRed/deployed from THERE; harness changes (if any — usually just seed tweaks) get committed here

### Reusability across projects

The framework is designed to be project-agnostic:
- New project needing UAT iteration? Copy the template, point at the worktree, done.
- New entity that's not yet seeded? Add a factory in `_infra/seed/factories/<entity>.ts` + a preset; all future harnesses can reuse it.
- New shared lib that's not aliased? Add to `_infra/vite.shared-libs.ts` once; all future harnesses get it.

See [`projects/_framework-setup-2026-06/README.md`](projects/_framework-setup-2026-06/README.md) for the full design + setup notes.

---

## Technology Stack (Enforced)

| Required | Prohibited |
|----------|------------|
| React + TypeScript (.ts/.tsx only) | Tailwind CSS |
| `@fluentui/react-components` (Fluent UI v9) | shadcn/ui |
| `@fluentui/react-icons` | Material UI (MUI) |
| Fluent v9 tokens for styling | Chakra UI |
| React Router | Bootstrap |
| Vite | Custom CSS beyond layout mechanics |

### Fluent UI v9 Compliance (Strict)

- **Only import UI from:** `@fluentui/react-components`, `@fluentui/react-icons`
- **If component missing:** Compose from Fluent primitives, add to `/src/components/` or `/src/layouts/`
- **No vendoring:** Do not copy Fluent source code; consume via npm only

---

## Dependency and Change Management

- Do not add npm dependencies unless necessary; document in `/docs/decisions.md`
- Do not reformat unrelated files or rename without reason
- Keep changes scoped to requested feature/pattern

---

## Styling Rules (Strict)

- No custom colors, shadows, or typography systems
- CSS allowed only for: layout (grid/flex), spacing, sizing/overflow
- Use Fluent tokens and component props for appearance

---

## Dark Mode Compatibility (Required)

All components must be dark mode compatible. This is a **strict requirement**.

### Rules

1. **Use Fluent UI tokens for all colors** — never hardcode hex/rgb values
2. **Use semantic tokens** — e.g., `tokens.colorNeutralBackground1` not `tokens.colorWhite`
3. **Icons from `@fluentui/react-icons`** — they automatically adapt to theme
4. **Test in both modes** — toggle via header overflow menu → Dark Mode
5. **Images and logos** — provide dark-mode variants or use transparent backgrounds

### Theme System

- Theme is managed via `ThemeContext` in `/src/app/ThemeContext.tsx`
- Use `useTheme()` hook to access: `{ mode, theme, toggleTheme, setTheme }`
- Theme persists to localStorage and respects system preference on first load

### Definition of Done (Dark Mode)

- [ ] Component uses Fluent tokens for all colors
- [ ] No hardcoded colors in styles
- [ ] Tested in light mode
- [ ] Tested in dark mode
- [ ] Icons render correctly in both modes

---

## Accessibility Baseline

- All inputs must have labels
- Keyboard navigation required for tabs, lists, dialogs
- No click-only functionality without keyboard equivalent

---

## Definition of Done

- [ ] Visible in running UI
- [ ] Pattern-compliant
- [ ] Documented (if new pattern)
- [ ] Navigable without errors
- [ ] Fluent UI v9 components only
- [ ] Keyboard accessible

---

## Quick Start

```bash
npm install
npm run dev
```

App runs at `http://localhost:5173`

---

## AI Knowledge Base

For detailed procedures, patterns, and reference material, see `.claude/ai-knowledge/`:

| File | Purpose |
|------|---------|
| [repo-structure.md](.claude/ai-knowledge/repo-structure.md) | Repository layout and existing wrappers |
| [procedures.md](.claude/ai-knowledge/procedures.md) | How to add modules, panes, dialogs, tabs |
| [naming-conventions.md](.claude/ai-knowledge/naming-conventions.md) | File and code naming rules |
| [glossary.md](.claude/ai-knowledge/glossary.md) | Domain and UX term definitions |
| [common-mistakes.md](.claude/ai-knowledge/common-mistakes.md) | Anti-patterns to avoid |
| [pattern-*.md](.claude/ai-knowledge/) | Individual UX pattern briefs |

---

## Human Documentation

For long-form guides and checklists, see `/docs/`:

| File | Purpose |
|------|---------|
| [patterns.md](docs/patterns.md) | Pattern catalog (human-readable) |
| [ux-pattern-checklist.md](docs/ux-pattern-checklist.md) | Checklist for new patterns |
| [ui-standards.md](docs/ui-standards.md) | Visual and component standards |

---

## Experiments Policy

All new UX work starts as an **experiment** under `/projects/`. This keeps the canonical `/src` prototype stable.

### Rules

1. **Experiments live in `/projects/<YYYY-MM-feature-name>/`** — not in `/src`
2. **Canonical `/src` stays stable** — experiments do not modify canonical pages
3. **Only allowed canonical changes for experiments:**
   - Adding experiment imports to `/src/experiments/registry.ts`
   - Promotion work once an experiment is approved
4. **Experiments Hub is in System nav group** — accessible via NavRail → System → Experiments
5. **Use Fluent UI v9 only** — no new dependencies for experiments

### Creating Experiments

See `/projects/README.md` for full instructions. Quick steps:

1. Create folder: `/projects/YYYY-MM-feature-name/`
2. Add `src/index.ts` exporting `ExperimentDefinition`
3. Register in `/src/experiments/registry.ts`
4. View at `http://localhost:5173/__experiments`

### Promotion Workflow

When approved:
1. Extract patterns to `/src/components/ui/` or `/src/layouts/`
2. Document in `/docs/patterns.md` and `/.claude/patterns/`
3. Add screenshots to `/docs/screenshots/`
4. Archive experiment (set status to `Archived` or delete folder)
