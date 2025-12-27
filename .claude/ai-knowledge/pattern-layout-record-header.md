# Pattern: Record Header

## Problem
Record detail pages need consistent header with navigation, title, status, and actions.

## Solution
Use `RecordHeader` component.

## Location
`/src/layouts/RecordHeader.tsx`

## Usage
```tsx
import { RecordHeader } from '@/layouts/RecordHeader';

<RecordHeader
  title="Matter Name"
  subtitle="Client Name"
  status="active"
  statusColor="brand"
  backPath="/matters"
  actions={<Button>Edit</Button>}
/>
```

## Props
| Prop | Type | Description |
|------|------|-------------|
| `title` | string | Main title |
| `subtitle` | string? | Secondary text |
| `status` | string? | Status badge text |
| `statusColor` | 'brand' \| 'success' \| 'warning' \| 'danger'? | Badge color |
| `backPath` | string? | URL for back button |
| `actions` | ReactNode? | Action buttons |

## Components
- Fluent: `Text`, `Badge`, `Button`
- Icons: `ArrowLeft24Regular`, `MoreHorizontal24Regular`
