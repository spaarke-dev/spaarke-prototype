# Repository Structure

## Directory Layout

```
/src
  /app              # App shell, routing, context providers
  /components       # Reusable Fluent v9 components
  /layouts          # Layout wrappers
  /modules          # Feature modules (each exports routes)
  /panes            # Side pane framework + content
  /dialogs          # Modal dialogs
  /data/mock        # Mock data files
  /styles           # Minimal global styles
  /types            # Shared TypeScript types

/docs               # Human-readable documentation

/.claude
  /ai-knowledge     # AI-optimized reference material
```

## Existing Wrappers (Use Before Creating New)

### Layouts (`/src/layouts/`)
- `TwoColumnLayout` - 66/34 split layout for record pages
- `RecordHeader` - Standard header with back nav, title, status, actions

### Components (`/src/components/`)
- `AppHeader` - Top header bar with branding and global actions
- `NavRail` - Left navigation rail with icon buttons

### Panes (`/src/panes/`)
- `SidePaneArea` - Container for side pane stack
- `PaneContainer` - Individual pane wrapper with header
- `PaneRail` - Vertical rail showing open pane icons

### Context Providers (`/src/app/`)
- `PaneContext` / `usePaneManager()` - Manage side pane state
- `DialogContext` / `useDialogManager()` - Manage dialog state

## Key Files

- `/src/app/App.tsx` - Main app with routing
- `/src/types/index.ts` - All shared TypeScript interfaces
- `/src/data/mock/*.ts` - Mock data files
