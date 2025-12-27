# Pattern: Edit Dialog

## Problem
Users need to edit data, but panes are read-only.

## Solution
Modal dialog opened from pane or button. Uses Fluent `Dialog` component.

## Location
`/src/dialogs/{Name}Dialog.tsx`

## Template
```tsx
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

export function EditContactDialog() {
  const { dialogId, dialogData, closeDialog } = useDialogManager();
  const isOpen = dialogId === 'edit-contact';

  const handleSave = () => {
    // Save logic (mock in prototype)
    closeDialog();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(_, d) => !d.open && closeDialog()}>
      <DialogSurface>
        <DialogBody>
          <DialogTitle>Edit Contact</DialogTitle>
          <DialogContent>
            <Label htmlFor="name">Name</Label>
            <Input id="name" />
          </DialogContent>
          <DialogActions>
            <Button appearance="secondary" onClick={closeDialog}>Cancel</Button>
            <Button appearance="primary" onClick={handleSave}>Save</Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
}
```

## Registration
Add to `/src/app/App.tsx` after `</PaneProvider>`:
```tsx
<EditContactDialog />
```

## Opening from Pane
```tsx
onOpenDialog?.('edit-contact', { contactId: id });
```

## Dialog Manager API
- `dialogId` - Currently open dialog ID (or null)
- `dialogData` - Data passed when opening
- `openDialog(id, data)` - Open a dialog
- `closeDialog()` - Close current dialog
