# Common Mistakes to Avoid

## UI Library Violations

**DON'T:** Import from non-Fluent libraries
```tsx
// WRONG
import { Button } from '@mui/material';
import { styled } from 'styled-components';
```

**DO:** Use only Fluent UI v9
```tsx
// CORRECT
import { Button } from '@fluentui/react-components';
```

## Styling Violations

**DON'T:** Use custom colors, shadows, or typography
```tsx
// WRONG
const useStyles = makeStyles({
  card: {
    backgroundColor: '#f5f5f5',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    fontFamily: 'Arial',
  },
});
```

**DO:** Use Fluent tokens
```tsx
// CORRECT
const useStyles = makeStyles({
  card: {
    backgroundColor: tokens.colorNeutralBackground2,
    // No custom shadows - use Fluent elevation if needed
    // No custom fonts - inherit from FluentProvider
  },
});
```

## Pane Violations

**DON'T:** Add edit functionality directly in panes
```tsx
// WRONG - Pane with inline editing
<Input value={name} onChange={setName} />
<Button onClick={save}>Save</Button>
```

**DO:** Open a dialog for editing
```tsx
// CORRECT - Pane opens dialog
<Button onClick={() => onOpenDialog('edit-contact', { id })}>Edit</Button>
```

## Dependency Violations

**DON'T:** Add npm packages without documenting
```bash
# WRONG
npm install lodash moment axios
```

**DO:** Document rationale if dependency is truly needed
```bash
# Add to /docs/decisions.md first, then install
```

## File Organization Violations

**DON'T:** Create deeply nested folders
```
/src/components/ui/buttons/primary/PrimaryButton.tsx  # TOO DEEP
```

**DO:** Keep structure flat
```
/src/components/PrimaryButton.tsx  # CORRECT
```

## Change Scope Violations

**DON'T:** Reformat unrelated files or rename things unnecessarily

**DO:** Keep changes scoped to the requested feature

## Accessibility Violations

**DON'T:** Create click-only interactions
```tsx
// WRONG
<div onClick={handleAction}>Click me</div>
```

**DO:** Use proper interactive elements
```tsx
// CORRECT
<Button onClick={handleAction}>Click me</Button>
```

**DON'T:** Forget labels on inputs
```tsx
// WRONG
<Input value={value} onChange={onChange} />
```

**DO:** Always include labels
```tsx
// CORRECT
<Label htmlFor="name">Name</Label>
<Input id="name" value={value} onChange={onChange} />
```
