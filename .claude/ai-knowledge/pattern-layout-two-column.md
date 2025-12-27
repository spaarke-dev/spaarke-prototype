# Pattern: Two-Column Layout (66/34)

## Problem
Record detail pages need to display primary content alongside supporting information.

## Solution
Use `TwoColumnLayout` component with 66% primary / 34% secondary split.

## Location
`/src/layouts/TwoColumnLayout.tsx`

## Usage
```tsx
import { TwoColumnLayout } from '@/layouts/TwoColumnLayout';

<TwoColumnLayout
  primary={<MainContent />}
  secondary={<SupportingCards />}
/>
```

## When to Use
- Record detail pages (Matter, Project, etc.)
- Any page needing primary + supporting content

## Components
- Fluent: `makeStyles`, `tokens`
- Custom: `TwoColumnLayout`

## Accessibility
- Content order matches visual order (primary first)
- Both columns are scrollable independently
