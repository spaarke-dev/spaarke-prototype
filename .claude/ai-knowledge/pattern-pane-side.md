# Pattern: Side Pane

## Problem
Users need to preview related information without leaving the current context.

## Solution
Read-only side pane that opens from main content. Editing via dialogs.

## Key Rule
**Panes are read-only.** All editing happens in dialogs.

## Location
- Framework: `/src/panes/SidePaneArea.tsx`, `PaneContainer.tsx`, `PaneRail.tsx`
- Content: `/src/panes/{Name}Pane.tsx`

## Opening a Pane
```tsx
import { usePaneManager } from '@/app/PaneContext';

const { openPane } = usePaneManager();

openPane({
  id: 'contacts-pane',
  title: 'Contacts',
  icon: <People24Regular />,
  component: ContactsPane,
  data: { matterId: id },
});
```

## Pane Component Template
```tsx
import type { SidePaneProps } from '@/types';

export function ContactsPane({ onClose, onOpenDialog }: SidePaneProps) {
  const handleEdit = (id: string) => {
    onOpenDialog?.('edit-contact', { contactId: id });
  };

  return (
    <div>
      {/* Read-only content */}
      <Button onClick={() => handleEdit(item.id)}>Edit</Button>
    </div>
  );
}
```

## Pane Manager API
- `openPane(pane)` - Open or focus a pane
- `closePane(id)` - Close specific pane
- `setActivePane(id)` - Switch active pane
- `closeAllPanes()` - Close all panes
