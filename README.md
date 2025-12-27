# Spaarke UX Prototype

A UX sandbox and visual contract for the Spaarke application, built with React, TypeScript, and Microsoft Fluent UI v9.

## Purpose

This repository is designed for:

- Designing and testing UX patterns
- Validating navigation, dialogs, side panes, tabs, lists, and cards
- Producing screenshots and recordings to guide real implementation
- AI-directed coding with clear constraints

**This is NOT a production application.** It contains no backend, authentication, or real data.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The app runs at `http://localhost:5173`

## Technology Stack

- **Framework**: React 18+ with TypeScript
- **UI Library**: Fluent UI React v9 (`@fluentui/react-components`)
- **Icons**: `@fluentui/react-icons`
- **Routing**: React Router v6
- **Build Tool**: Vite

## Key Features

### App Shell

- Top header with branding and global actions
- Left navigation rail with icon-only navigation
- Main content area
- Right side pane stack

### Modules

- **Matters**: List and detail views with tabs
- **Projects**: Placeholder module
- **Documents**: Placeholder module
- **Budgets**: Placeholder module
- **Invoices**: Placeholder module

### UX Patterns

- **Two-column layout**: 66% primary, 34% secondary
- **Side panes**: Read-only preview surfaces
- **Dialogs**: Editable forms
- **Tabbed content**: Organized record sections

## Documentation

- [Claude Code Instructions](./claude.md) - For AI-directed coding
- [UI Standards](./docs/ui-standards.md) - Component and styling guidelines
- [UX Patterns](./docs/patterns.md) - Index of documented patterns
- [Adding a Module](./docs/adding-a-module.md) - How to add new modules
- [Adding a Side Pane](./docs/adding-a-sidepane.md) - How to add side panes
- [UX Pattern Checklist](./docs/ux-pattern-checklist.md) - Quality checklist

## Project Structure

```
/src
  /app              # App shell, routing, context providers
  /components       # Reusable Fluent v9 components
  /layouts          # Layout components (66/34, record header)
  /modules          # Feature modules
  /panes            # Side pane framework
  /dialogs          # Modal dialogs
  /data/mock        # Mock data
  /types            # TypeScript types
  /styles           # Global styles

/docs               # Documentation
/.claude            # Claude Code patterns and skills
```

## Contributing

1. Follow the UX Pattern Checklist for new patterns
2. Use only Fluent UI v9 components
3. Keep side panes read-only; use dialogs for editing
4. Document new patterns in `/.claude/patterns/`

## License

ISC
