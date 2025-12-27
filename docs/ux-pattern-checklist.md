# UX Pattern Checklist

Use this checklist for every new UX pattern implementation.

## Pattern Information

- **Pattern Name**: _________________________________
- **Date Created**: _________________________________
- **Author**: _________________________________

## Problem Definition

- [ ] Clear problem statement documented
- [ ] User need identified
- [ ] Existing patterns reviewed for reuse

## Pattern Details

### Where is it used?

- [ ] Module: _________________________________
- [ ] Page type: [ ] List / [ ] Detail / [ ] Dashboard
- [ ] Context: _________________________________

### Components Involved

- [ ] List Fluent UI v9 components used:
  - _________________________________
  - _________________________________
  - _________________________________

### Surface Type Decision

Choose one:

- [ ] **Tab** - For organizing related content within a record
- [ ] **Side Pane** - For read-only preview/quick reference
- [ ] **Dialog** - For editing/creating data
- [ ] **Inline** - For direct page content

### Justification

Why was this surface type chosen?

_________________________________________________________________
_________________________________________________________________

## Implementation Checklist

- [ ] Uses only Fluent UI v9 components
- [ ] TypeScript types defined
- [ ] Follows 66/34 layout if applicable
- [ ] Side panes are read-only
- [ ] Editing happens in dialogs
- [ ] No custom styling beyond layout
- [ ] Responsive behavior considered

## Accessibility

- [ ] Keyboard navigation works
- [ ] Focus management correct
- [ ] Screen reader announcements appropriate
- [ ] Color contrast sufficient (using Fluent tokens)
- [ ] Touch targets adequate size

## Documentation

- [ ] Pattern documented in `/.claude/patterns/`
- [ ] Screenshot captured in `/docs/screenshots/`
- [ ] Added to pattern index if new

## Testing

- [ ] Navigable without errors
- [ ] All interactive elements functional
- [ ] Mock data displays correctly
- [ ] No console errors

## Sign-Off

- [ ] Pattern reviewed
- [ ] Screenshot approved
- [ ] Ready for reference in production implementation
