# Procedures

## Adding a Module

1. Create folder `/src/modules/{module-name}/`
2. Create `index.tsx` exporting a component with nested `<Routes>`:
   ```tsx
   import { Routes, Route } from 'react-router-dom';
   import { {Name}List } from './{Name}List';
   import { {Name}Detail } from './{Name}Detail';

   export function {Name}Module() {
     return (
       <Routes>
         <Route index element={<{Name}List />} />
         <Route path=":id" element={<{Name}Detail />} />
       </Routes>
     );
   }
   ```
3. Create `{Name}List.tsx` - list page with DataGrid
4. Create `{Name}Detail.tsx` - detail page with tabs and TwoColumnLayout
5. Register in `/src/app/App.tsx`:
   ```tsx
   <Route path="/{path}/*" element={<{Name}Module />} />
   ```
6. Add nav item to `/src/components/NavRail.tsx` (both `navItems` and `activeIcons`)

## Adding a Side Pane

1. Create `/src/panes/{Name}Pane.tsx`
2. Implement `SidePaneProps` interface:
   ```tsx
   import type { SidePaneProps } from '@/types';

   export function {Name}Pane({ onClose, onOpenDialog }: SidePaneProps) {
     // Pane content - READ ONLY
     // Use onOpenDialog('dialog-id', { data }) to open edit dialog
   }
   ```
3. Open pane from any component:
   ```tsx
   const { openPane } = usePaneManager();
   openPane({
     id: '{pane-id}',
     title: '{Title}',
     icon: <Icon24Regular />,
     component: {Name}Pane,
   });
   ```

**Rule:** Panes are read-only. Editing happens in dialogs.

## Adding a Dialog

1. Create `/src/dialogs/{Name}Dialog.tsx`
2. Use dialog manager to control open state:
   ```tsx
   import { useDialogManager } from '@/app/DialogContext';

   export function {Name}Dialog() {
     const { dialogId, dialogData, closeDialog } = useDialogManager();
     const isOpen = dialogId === '{dialog-id}';

     return (
       <Dialog open={isOpen} onOpenChange={(_, d) => !d.open && closeDialog()}>
         {/* Dialog content */}
       </Dialog>
     );
   }
   ```
3. Register in `/src/app/App.tsx` (after `</PaneProvider>`):
   ```tsx
   <{Name}Dialog />
   ```
4. Open from pane: `onOpenDialog('{dialog-id}', { data })`

## Adding a Tab

1. Add to `TabList` in detail component:
   ```tsx
   <Tab value="{tab-id}">{Tab Label}</Tab>
   ```
2. Create tab content component if complex
3. Render based on `selectedTab` state
