## Context

The LED product form now reads mostly in Vietnamese, but the primary form actions still expose English labels such as `SAVE` and `DELETE`. These labels are highly visible at the bottom of the create/edit screen and create an inconsistent demo experience, especially because the rest of the page has already been adapted for Vietnamese users.

The likely implementation surface is not a hardcoded local button string inside the custom form body, but the action labels rendered by React Admin and/or Material UI wrappers around the `SimpleForm` and edit toolbar. The change should therefore focus on the narrowest override point that affects the LED product form actions without unintentionally changing unrelated resources.

## Goals / Non-Goals

**Goals:**
- Replace English `SAVE` labels shown on LED product create/edit pages and English `DELETE` labels shown on LED product edit pages with Vietnamese labels.
- Keep button behavior, permissions, and form submission logic unchanged.
- Scope the localization narrowly enough to avoid accidental UI regressions in unrelated resources.

**Non-Goals:**
- Do not redesign form layout or navigation.
- Do not localize every English string in the whole app as part of this change.
- Do not alter delete semantics, confirmation flow, or save logic.

## Decisions

### 1. Override action labels at the UI integration layer, not in business logic
- Decision: change the rendered save/delete labels through React Admin-compatible button/action overrides or localized labels rather than touching data flow.
- Rationale: this is purely a presentation issue, so the safest fix is to modify only the action rendering layer.
- Alternatives considered:
  - Replace or reimplement the whole toolbar manually. Rejected unless necessary because it broadens scope and risks duplicating built-in behavior.

### 2. Keep the localization scoped to LED product create/edit where possible
- Decision: prefer a local override specific to the LED product form screen if the label source can be replaced there cleanly.
- Rationale: the reported issue is concrete and screen-specific; broad localization changes should only happen if the framework makes narrow scoping impractical.
- Alternatives considered:
  - Global admin-wide translation override. Rejected for now because it may affect other resources that have not yet been reviewed.

## Risks / Trade-offs

- [React Admin may source these labels from default translation keys rather than local props] → Mitigation: inspect the actual render source during implementation and choose the narrowest override that still changes the visible labels reliably.
- [A local toolbar override may drift from framework defaults] → Mitigation: reuse built-in action components where possible and change labels only.

## Migration Plan

No migration is required. This is a UI-only localization change.

Rollback is straightforward: remove the label override and allow the default framework strings to render again.

## Open Questions

- Whether the cleanest implementation point is a local form toolbar override or a scoped translation/provider override for the resource.
