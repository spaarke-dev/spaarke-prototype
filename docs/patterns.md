# UX Patterns Index

This document indexes all documented UX patterns in the Spaarke prototype.

## Navigation Patterns

### Left Navigation Rail

**Location**: `/src/components/NavRail.tsx`

A compact vertical navigation with icons only, showing tooltips on hover.

- Uses `Tooltip` for accessibility
- Active state indicated by filled icon and background
- Fixed width: 48px

### Record Back Navigation

**Location**: `/src/layouts/RecordHeader.tsx`

Back button in record header returns to list view.

## Layout Patterns

### Two-Column Layout (66/34)

**Location**: `/src/layouts/TwoColumnLayout.tsx`

Primary content on left (66%), supporting content on right (34%).

Use cases:
- Record detail pages
- Dashboard views

### Record Header

**Location**: `/src/layouts/RecordHeader.tsx`

Consistent header for record detail pages with:
- Back navigation
- Title and subtitle
- Status badge
- Action buttons

## Content Patterns

### Data Grid List

**Location**: `/src/modules/matters/MattersList.tsx`

Sortable, selectable table for list views.

Features:
- Column definitions with sort comparators
- Click row to navigate to detail
- Status badges in cells

### Tabbed Content

**Location**: `/src/modules/matters/MatterDetail.tsx`

Tab-based organization of record sections.

- Overview (default)
- Related entities (Documents, Budget, Invoices)
- Activity/timeline

## Side Pane Patterns

### Read-Only Preview Pane

**Location**: `/src/panes/ContactsPane.tsx`

Side pane showing list of related items.

- Read-only display
- Click to edit opens dialog
- Quick actions (email, call)

### Pane Rail

**Location**: `/src/panes/PaneRail.tsx`

Vertical rail showing open panes.

- Icon buttons for each pane
- Active pane highlighted
- Close all button at bottom

## Dialog Patterns

### Edit Dialog

**Location**: `/src/dialogs/EditContactDialog.tsx`

Modal dialog for editing a single record.

- Form fields in vertical layout
- Cancel and Save actions
- Close button in header

## Interaction Patterns

### Open Pane from Card

Click "View All" or item in sidebar card → opens side pane.

### Open Dialog from Pane

Click edit button in pane item → opens edit dialog.

### Navigate from List to Detail

Click row in DataGrid → navigates to detail page.

## Adding New Patterns

1. Implement the pattern using Fluent UI v9
2. Add entry to this index
3. Create detailed pattern doc in `/.claude/patterns/`
4. Capture screenshot in `/docs/screenshots/`
5. Complete the UX Pattern Checklist
