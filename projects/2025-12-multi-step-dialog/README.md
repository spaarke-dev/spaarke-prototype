# Experiment: Multi-Step Dialog Pattern

## Overview

**ID**: `2025-12-multi-step-dialog`
**Created**: 2025-12-27
**Status**: Draft
**Type**: Component

## Description

This experiment explores different approaches to implementing multi-step wizard dialogs in the Spaarke application. Multi-step dialogs are common for complex data entry workflows like creating new matters, documents, or projects.

## Hypothesis

Users will complete multi-step forms more successfully when:
- Progress is clearly visible (step indicator + progress bar)
- Navigation allows going back to previous steps
- A summary review step is provided before final submission

## Variants

### Variant A: Linear Wizard with Step Indicator
- Numbered step circles at the top
- Linear progress bar
- Back/Next navigation buttons
- Summary review as final step

### Variant B: Tabs-Style Navigation (Planned)
- Horizontal tabs for each step
- Users can click any tab to navigate
- Validation prevents skipping required steps
- No progress bar, uses tab visual state

## Design Decisions

1. **Step indicator at top** - Provides context for where user is in the flow
2. **Cancel always available** - User can exit at any point
3. **Summary step** - Reduces errors by letting users review before save
4. **Progress bar** - Additional visual feedback for progress

## Screenshots

| Variant | State | Screenshot |
|---------|-------|------------|
| A | Step 1 | `screenshots/variant-a-step1.png` |
| A | Step 2 | `screenshots/variant-a-step2.png` |
| A | Step 3 Review | `screenshots/variant-a-step3.png` |

## Findings

[To be documented after testing]

## Promotion Notes

If approved, extract:
- `MultiStepDialog` wrapper component to `/src/components/ui/`
- `StepIndicator` component
- `DialogWizard` layout pattern

---

## Checklist

- [x] Variant A implemented
- [ ] Variant B implemented
- [ ] Screenshots captured
- [x] Tested in Experiments Hub
- [ ] Stakeholder feedback collected
- [ ] Decision documented
