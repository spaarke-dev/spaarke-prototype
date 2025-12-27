# Naming Conventions

## Files and Folders

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `MatterDetail.tsx` |
| Module folders | kebab-case | `/modules/matters/` |
| Pane components | PascalCase + Pane suffix | `ContactsPane.tsx` |
| Dialog components | PascalCase + Dialog suffix | `EditContactDialog.tsx` |
| Type files | lowercase | `index.ts` in `/types/` |
| Mock data files | camelCase | `matters.ts`, `contacts.ts` |

## Code

| Type | Convention | Example |
|------|------------|---------|
| Interfaces | PascalCase | `interface Matter {}` |
| Type aliases | PascalCase | `type MatterStatus = ...` |
| Functions | camelCase | `function handleClick()` |
| React components | PascalCase | `function MattersList()` |
| Hooks | camelCase with use prefix | `usePaneManager()` |
| Constants | camelCase or UPPER_SNAKE | `navItems`, `API_URL` |
| CSS classes (makeStyles) | camelCase | `styles.container` |

## IDs and Keys

| Type | Convention | Example |
|------|------------|---------|
| Pane IDs | kebab-case | `'contacts-pane'` |
| Dialog IDs | kebab-case | `'edit-contact'` |
| Route paths | kebab-case | `/matters/:id` |
| Nav item IDs | kebab-case | `'matters'`, `'projects'` |

## Pattern-First Development

1. Before implementing new UX, check existing patterns in `/.claude/ai-knowledge/pattern-*.md`
2. If no pattern exists, create one before implementing
3. Follow `/docs/ux-pattern-checklist.md` for new patterns
