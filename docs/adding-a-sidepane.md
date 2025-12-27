# Adding a Side Pane

This guide explains how to add a new side pane to the Spaarke UX Prototype.

## Key Principle

**Side panes are read-only.** They display information but do not allow direct editing. All editing must happen through dialogs.

## Step-by-Step

### 1. Create Pane Component

Create `/src/panes/{PaneName}Pane.tsx`:

```tsx
import React from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Button,
} from '@fluentui/react-components';
import { Edit24Regular } from '@fluentui/react-icons';
import type { SidePaneProps } from '@/types';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  item: {
    padding: tokens.spacingVerticalS,
    cursor: 'pointer',
    borderRadius: tokens.borderRadiusMedium,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
});

export function {PaneName}Pane({ onClose, onOpenDialog }: SidePaneProps) {
  const styles = useStyles();

  const handleEdit = (itemId: string) => {
    onOpenDialog?.('edit-{item}', { itemId });
  };

  return (
    <div className={styles.container}>
      {/* List items here */}
      {items.map((item) => (
        <div key={item.id} className={styles.item}>
          <Text>{item.name}</Text>
          <Button
            appearance="subtle"
            icon={<Edit24Regular />}
            onClick={() => handleEdit(item.id)}
          />
        </div>
      ))}
    </div>
  );
}
```

### 2. Open the Pane

From any component, use the pane manager:

```tsx
import { usePaneManager } from '@/app/PaneContext';
import { {Icon}24Regular } from '@fluentui/react-icons';
import { {PaneName}Pane } from '@/panes/{PaneName}Pane';

function SomeComponent() {
  const { openPane } = usePaneManager();

  const handleOpenPane = () => {
    openPane({
      id: '{pane-id}',
      title: '{Pane Title}',
      icon: <{Icon}24Regular />,
      component: {PaneName}Pane,
      data: { /* optional data */ },
    });
  };

  return (
    <Button onClick={handleOpenPane}>
      Open Pane
    </Button>
  );
}
```

### 3. Create Associated Dialog (if editing is needed)

If users need to edit items shown in the pane, create a dialog:

```tsx
// /src/dialogs/Edit{Item}Dialog.tsx

import React from 'react';
import {
  Dialog,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogActions,
  DialogContent,
  Button,
  Input,
  Label,
} from '@fluentui/react-components';
import { useDialogManager } from '@/app/DialogContext';

export function Edit{Item}Dialog() {
  const { dialogId, dialogData, closeDialog } = useDialogManager();
  const isOpen = dialogId === 'edit-{item}';

  return (
    <Dialog open={isOpen} onOpenChange={(_, data) => !data.open && closeDialog()}>
      <DialogSurface>
        <DialogBody>
          <DialogTitle>Edit {Item}</DialogTitle>
          <DialogContent>
            {/* Form fields */}
          </DialogContent>
          <DialogActions>
            <Button appearance="secondary" onClick={closeDialog}>Cancel</Button>
            <Button appearance="primary">Save</Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
}
```

### 4. Register the Dialog

In `/src/app/App.tsx`:

```tsx
import { Edit{Item}Dialog } from '@/dialogs/Edit{Item}Dialog';

// Inside the App component, after </PaneProvider>:
<Edit{Item}Dialog />
```

## Pane Manager API

### Opening a Pane

```tsx
openPane({
  id: string;          // Unique identifier
  title: string;       // Displayed in pane header
  icon: ReactNode;     // Icon for pane rail
  component: Component; // Pane content component
  data?: object;       // Optional data to pass
});
```

### Closing a Pane

```tsx
closePane(id: string);
closeAllPanes();
```

### Switching Active Pane

```tsx
setActivePane(id: string | null);
```

## Checklist

- [ ] Pane component created
- [ ] Uses `SidePaneProps` interface
- [ ] Content is read-only
- [ ] Edit action opens dialog
- [ ] Associated dialog created (if needed)
- [ ] Dialog registered in App
- [ ] Pane can be opened from relevant context
- [ ] Pattern documented
