## Context

The current LED product resource uses a plain `SimpleForm` where each input is rendered sequentially and each custom input style applies a fixed desktop width of `420px`. On wide screens this creates a narrow left column with a large empty area on the right, making the create/edit pages look broken even though the form still functions.

The change is intentionally local to `src/resources/led-products/index.tsx`. The page already uses React Admin form primitives and custom `sx` styling for the filled input appearance, so the safest implementation path is to restructure the form container while keeping the existing field bindings and save behavior intact.

## Goals / Non-Goals

**Goals:**
- Make the LED product create/edit form use the available page width on desktop screens.
- Preserve a single-column stacking behavior on small screens.
- Keep all existing product fields, save actions, and data binding behavior unchanged.
- Retain the current visual language of the filled inputs while removing the fixed-width bottleneck.

**Non-Goals:**
- Do not redesign the LED product list or import screens.
- Do not change validation, persistence, or field semantics.
- Do not introduce new product fields or remove any current inputs.

## Decisions

### 1. Move layout responsibility from individual inputs to the form container
- Decision: remove the hard-coded desktop width from the shared input style and let a form-level layout container define column behavior.
- Rationale: the current width constraint is the direct cause of the broken desktop composition. Inputs should fill their grid cell instead of dictating page structure.
- Alternatives considered:
  - Keep the fixed width and only center the column. Rejected because it still wastes most of the page width.
  - Increase the fixed width from `420px` to a larger number. Rejected because it remains brittle and does not adapt to different viewport sizes.

### 2. Use a responsive two-column grouping for desktop, one column for mobile
- Decision: wrap the `SimpleForm` contents in a responsive layout such as MUI `Grid` or equivalent grouped containers, with related fields split into logical sections.
- Rationale: the form has enough fields to benefit from desktop grouping, but mobile should remain linear and readable.
- Alternatives considered:
  - Keep a single full-width column. Rejected because it solves the empty space issue but still leaves the page unnecessarily long and harder to scan.
  - Build a custom show-style summary screen. Rejected because users need direct editing, not a separate presentation mode.

### 3. Keep the current input styling and save pipeline unchanged
- Decision: reuse the existing `ProductTextInput` and `ProductNumberInput` wrappers, limiting changes to sizing behavior and outer layout only.
- Rationale: this reduces regression risk and keeps the visual style consistent with the rest of the resource.
- Alternatives considered:
  - Replace the wrappers with default React Admin inputs. Rejected because it would change the established visual treatment without solving the core layout problem more effectively.

## Risks / Trade-offs

- [Layout density may still feel heavy if fields are grouped poorly] → Mitigation: organize inputs into sensible sections such as basic product info, module metrics, pricing, and notes.
- [Multiline field may not align cleanly with neighboring fields in a two-column layout] → Mitigation: allow the description field to span full width or occupy a dedicated row.
- [React Admin form wrappers can add extra spacing around grid children] → Mitigation: implement the layout inside the form body and verify that each input expands to `width: 100%` within its container.

## Migration Plan

No data migration is required. The change is a UI-only update to the create/edit form layout.

Rollback is straightforward: revert the form container/layout changes and restore the previous input width behavior if needed.

## Open Questions

- None at this time. The expected scope and behavior are already clear from the current broken layout and the validated root cause.
