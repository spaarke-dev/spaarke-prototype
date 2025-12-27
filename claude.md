# Spaarke UX Prototype - Claude Code Instructions

## Purpose

This repository is a **UX sandbox and visual contract** for the Spaarke application. It is designed for:

- Designing and testing UX patterns
- Validating navigation, dialogs, side panes, tabs, lists, and cards
- Producing screenshots and recordings to guide real implementation
- AI-directed coding with clear constraints

## Non-Goals (Strict Exclusions)

- **No production logic** - This is a prototype only
- **No backend** - All data is mocked
- **No authentication** - No user management
- **No Dataverse** - No Power Platform integration
- **No Power Platform dependencies** - Standalone React app

## Technology Stack (Enforced)

### Required
- **Framework**: React with TypeScript (.ts/.tsx only)
- **UI Library**: `@fluentui/react-components` (Fluent UI v9)
- **Icons**: `@fluentui/react-icons`
- **Styling**: Fluent v9 tokens and component props
- **Routing**: React Router
- **Build**: Vite

### Prohibited
- No Tailwind CSS
- No shadcn/ui
- No Material UI (MUI)
- No Chakra UI
- No Bootstrap
- No custom CSS beyond minimal layout mechanics

## Repository Structure

```
/src
  /app              # App shell, routing, context providers
  /components       # Reusable Fluent v9 components
  /layouts          # 66/34 layout, record headers
  /modules          # Feature modules
    /matters
    /projects
    /documents
    /budgets
    /invoices
  /panes            # Side pane framework + content
  /dialogs          # Editable dialogs
  /data
    /mock           # JSON fixtures
    /providers      # In-memory providers
  /styles           # Minimal global styles
  /types            # Shared TypeScript types

/docs               # Documentation
  /screenshots      # Visual contracts

/projects           # Active UX experiments

/.claude
  /patterns         # Documented UX patterns
  /skills           # Claude Code skills
```

## How to Add New Features

### Adding a Module

1. Create a new folder under `/src/modules/{module-name}`
2. Create an `index.tsx` with the module's routes
3. Add list page and detail page components
4. Add route to `/src/app/App.tsx`
5. Add navigation item to `/src/components/NavRail.tsx`

### Adding a Tab

1. Add tab to the `TabList` in the record detail component
2. Create tab content component
3. Render conditionally based on `selectedTab` state

### Adding a Side Pane

1. Create pane component in `/src/panes/{PaneName}Pane.tsx`
2. Implement `SidePaneProps` interface
3. Call `usePaneManager().openPane()` to display the pane
4. Pane must be **read-only** - editing happens in dialogs

### Adding a Dialog

1. Create dialog component in `/src/dialogs/{DialogName}Dialog.tsx`
2. Use `useDialogManager()` to check if dialog should be open
3. Register dialog in `/src/app/App.tsx`
4. Open via `onOpenDialog` prop from panes or direct call

## UX Patterns

### App Shell

- Top header with product name and global actions
- Left navigation rail (icon-only navigation)
- Main content area
- Right side pane stack

### Layout Standards

- **Two-column layout**: 66% primary, 34% secondary
- Use Fluent v9 spacing tokens
- Use `TabList` and `Tab` for record tabs

### Side Pane Rules

- Side panes are **read-only preview surfaces**
- Click items to open **editable dialogs**
- Pane manager supports:
  - Open pane by ID
  - Reuse existing pane
  - Switch active pane
  - Close pane
- Vertical icon rail shows open panes

## Naming Conventions

- Components: PascalCase (`MatterDetail.tsx`)
- Modules: kebab-case folders with PascalCase exports
- Types: PascalCase interfaces in `/src/types`
- Mock data: camelCase in `/src/data/mock`

## Pattern-First Development

1. Before implementing new UX, check if a pattern exists
2. If no pattern exists, document the new pattern in `/.claude/patterns`
3. Follow the UX Pattern Checklist in `/docs/ux-pattern-checklist.md`

## Definition of Done

Every UX implementation must be:

- [ ] Visible in the running UI
- [ ] Pattern-compliant (follows established patterns)
- [ ] Documented (pattern added if new)
- [ ] Navigable without errors
- [ ] Using only Fluent UI v9 components

## Running the App

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173`
