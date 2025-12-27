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
