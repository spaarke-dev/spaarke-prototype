# Spaarke UX Experiments

This folder contains **experimental UX features and alternative layouts** for the Spaarke prototype. Experiments live here to avoid contaminating the canonical prototype under `/src`.

## Purpose

- Rapidly prototype new UX patterns
- Compare alternative designs (A/B variants)
- Test component patterns in isolation
- Gather feedback before promoting to canonical

## Folder Structure

```
/projects
├── README.md                          # This file
├── _templates/                        # Templates for new experiments
│   ├── experiment-readme-template.md
│   ├── experiment-index-template.ts
│   └── experiment-variant-template.tsx
└── <experiment-name>/                 # Each experiment folder
    ├── README.md                      # Experiment documentation
    ├── notes.md                       # Working notes, decisions
    ├── screenshots/                   # Captured screenshots
    └── src/
        ├── index.ts                   # Exports ExperimentDefinition
        ├── VariantA.tsx               # First variant
        └── VariantB.tsx               # Alternative variant(s)
```

## Naming Convention

Use the format: `YYYY-MM-<short-feature-name>`

Examples:
- `2025-12-multi-step-dialog`
- `2025-12-matter-timeline-view`
- `2025-12-document-preview-panel`

## Experiment Types

### Page Experiments
Full page layouts (e.g., alternative Matter detail views, new dashboard layouts).

### Component Experiments
Standalone components tested in isolation (e.g., dialogs, cards, side panes). These render within the sandbox container on the Experiments Hub.

## Creating a New Experiment

### 1. Create the folder structure

```bash
mkdir projects/2025-12-my-feature
mkdir projects/2025-12-my-feature/src
mkdir projects/2025-12-my-feature/screenshots
```

### 2. Copy templates

Copy files from `_templates/` to your experiment folder:
- `experiment-readme-template.md` → `README.md`
- `experiment-index-template.ts` → `src/index.ts`
- `experiment-variant-template.tsx` → `src/VariantA.tsx`

### 3. Implement your variants

Edit the copied files:
1. Update `README.md` with experiment details
2. Implement your component(s) in `VariantA.tsx`, `VariantB.tsx`, etc.
3. Export the `ExperimentDefinition` from `src/index.ts`

### 4. Register the experiment

Add your experiment to `/src/experiments/registry.ts`:

```ts
import myFeature from '../../projects/2025-12-my-feature/src';

export const experiments: ExperimentDefinition[] = [
  myFeature,
];
```

### 5. Run and test

Navigate to `/__experiments` in the browser to see your experiment in the Experiments Hub.

## Comparing Variants

1. Go to `/__experiments`
2. Select your experiment from the sidebar
3. Use the "Variant" dropdown to switch between variants
4. Use the "Container" dropdown to test different viewport sizes

## Capturing Screenshots

1. Test your variant in the Experiments Hub
2. Use browser dev tools or screenshot tools to capture
3. Save to your experiment's `/screenshots` folder
4. Name files descriptively: `variant-a-overview.png`, `variant-b-dialog-open.png`

## Promotion Workflow

When an experiment is approved for inclusion in the canonical prototype:

### 1. Extract Reusable Patterns

Identify reusable UI patterns from your experiment and create canonical wrappers:

```
/src/components/ui/<PatternName>.tsx
/src/layouts/<LayoutName>.tsx
```

### 2. Document the Pattern

Add documentation to:
- `/docs/patterns.md` - Full pattern documentation
- `/.claude/patterns/<pattern>.md` - Short directive for Claude

### 3. Add Screenshots

Copy approved screenshots to:
```
/docs/screenshots/<pattern-or-module>/
```

### 4. Update Canonical Pages

If applicable, update canonical pages to use the new pattern/component.

### 5. Archive the Experiment

Either:
- Update the experiment status to `"Archived"` and remove from `registry.ts`
- Or delete the experiment folder entirely

## Rules

1. **No production logic** - Experiments are for UX exploration only
2. **Fluent UI v9 only** - Use `@fluentui/react-components` and `@fluentui/react-icons`
3. **TypeScript only** - All code must be in `.ts` or `.tsx` files
4. **No new dependencies** - Don't add UI libraries or CSS frameworks
5. **Canonical stays stable** - Never modify canonical `/src` code for experiments (except registry imports)

## Quick Reference

| Action | Location |
|--------|----------|
| View experiments | `http://localhost:5173/__experiments` |
| Create experiment | `/projects/YYYY-MM-feature-name/` |
| Register experiment | `/src/experiments/registry.ts` |
| Experiment contracts | `/src/experiments/contracts.ts` |
| Templates | `/projects/_templates/` |

---

## Legacy: Implemented Patterns

The following patterns have been implemented in the canonical prototype:

### Matters Module
- List view with DataGrid
- Detail view with tabs
- 66/34 two-column layout
- Record header with back navigation
- Contacts side pane
- Contact edit dialog

### Placeholder Modules
Ready for pattern development:
- Projects
- Documents
- Budgets
- Invoices
