# Multi-Step Dialog - Working Notes

## 2025-12-27

Initial implementation of Variant A (Linear Wizard).

### Implementation Details

- Using Fluent UI v9 Dialog component as base
- Custom step indicator with numbered circles
- ProgressBar for visual progress feedback
- Form state managed with useState

### Open Questions

1. Should we support non-linear navigation (clicking directly to a step)?
2. How to handle validation per step?
3. Should incomplete steps be visually different from unvisited?

### References

- Fluent UI Dialog: https://react.fluentui.dev/?path=/docs/components-dialog--docs
- Wizard pattern guidance: [internal design docs]

## TODO

- [ ] Add form validation per step
- [ ] Implement Variant B (tabs style)
- [ ] Test with keyboard navigation
- [ ] Test with screen reader
