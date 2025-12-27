# UI Standards

This document defines the UI standards for the Spaarke UX Prototype.

## Component Library

**Fluent UI React v9** is the only approved UI component library.

- Package: `@fluentui/react-components`
- Icons: `@fluentui/react-icons`

### Prohibited Libraries

Do not use:
- Tailwind CSS
- shadcn/ui
- Material UI (MUI)
- Chakra UI
- Bootstrap
- Any other UI framework

## Styling Approach

### Tokens

Always use Fluent UI tokens for:
- Colors: `tokens.colorNeutralBackground1`, `tokens.colorBrandBackground`, etc.
- Spacing: `tokens.spacingHorizontalM`, `tokens.spacingVerticalL`, etc.
- Typography: `tokens.fontSizeBase300`, `tokens.fontWeightSemibold`, etc.
- Borders: `tokens.borderRadiusMedium`, `tokens.strokeWidthThin`, etc.

### makeStyles

Use Fluent's `makeStyles` for component-specific styles:

```tsx
import { makeStyles, tokens } from '@fluentui/react-components';

const useStyles = makeStyles({
  container: {
    padding: tokens.spacingHorizontalL,
    backgroundColor: tokens.colorNeutralBackground1,
  },
});
```

### Global Styles

Minimal global CSS in `/src/styles/global.css`:
- Reset styles
- Layout utilities (app shell, two-column layout)
- No visual styling - delegate to Fluent

## Layout Patterns

### App Shell

```
┌─────────────────────────────────────────────────┐
│  Header (48px)                                  │
├───────┬─────────────────────────┬───────────────┤
│       │                         │               │
│  Nav  │   Main Content         │  Side Pane    │
│ Rail  │                         │  Area         │
│(48px) │                         │               │
│       │                         │               │
└───────┴─────────────────────────┴───────────────┘
```

### Two-Column Layout (66/34)

Used within record detail pages:
- Primary column: 66% width (flex: 2)
- Secondary column: 34% width (flex: 1)
- Gap: `tokens.spacingHorizontalL`

### Record Page Structure

```
┌─────────────────────────────────────────────────┐
│  Record Header (back, title, status, actions)   │
├─────────────────────────────────────────────────┤
│  Tab List (Overview | Documents | Budget | ...) │
├─────────────────────────────────────────────────┤
│                                                 │
│  Tab Content (Two-Column Layout)                │
│                                                 │
└─────────────────────────────────────────────────┘
```

## Component Standards

### Cards

```tsx
<Card>
  <CardHeader header={<Text weight="semibold">Title</Text>} />
  <div style={{ padding: tokens.spacingHorizontalM }}>
    {/* Content */}
  </div>
</Card>
```

### Buttons

- Primary action: `appearance="primary"`
- Secondary action: `appearance="secondary"`
- Tertiary/icon: `appearance="subtle"`

### Data Display

Use `DataGrid` for tabular data with:
- Column definitions via `createTableColumn`
- Sorting enabled where appropriate
- Selection mode as needed

### Forms (in Dialogs)

- Use `Label` + `Input` pairs
- Group related fields in rows
- Required fields marked with `required` prop

## Responsive Behavior

- Side panes collapse on smaller screens
- Two-column layout stacks on mobile
- Navigation rail may expand to drawer

## Color Usage

### Status Colors

- Active/Primary: `colorBrandBackground`
- Warning/Pending: Use `warning` badge color
- Success/Complete: Use `success` badge color
- Error/Danger: Use `danger` badge color

### Backgrounds

- Page background: `colorNeutralBackground1`
- Card background: `colorNeutralBackground1`
- Hover states: `colorNeutralBackground1Hover`
- Nav rail: `colorNeutralBackground2`
