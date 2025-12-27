# Pattern: Navigation Rail

## Problem
Users need to navigate between modules.

## Solution
Left-side icon-only navigation rail with tooltips.

## Location
`/src/components/NavRail.tsx`

## Adding a Navigation Item

1. Import icons (regular and filled):
```tsx
import { Briefcase24Regular, Briefcase24Filled } from '@fluentui/react-icons';
```

2. Add to `navItems` array:
```tsx
{
  id: 'matters',
  label: 'Matters',
  icon: <Briefcase24Regular />,
  path: '/matters',
}
```

3. Add to `activeIcons` record:
```tsx
matters: <Briefcase24Filled />,
```

## Behavior
- Icons only (no text labels)
- Tooltip shows label on hover
- Active state: filled icon + background highlight
- Click navigates to module

## Components
- Fluent: `Button`, `Tooltip`, `makeStyles`, `tokens`
- Icons: `*24Regular` (inactive), `*24Filled` (active)
