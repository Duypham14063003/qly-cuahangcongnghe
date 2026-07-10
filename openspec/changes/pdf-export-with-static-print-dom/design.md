## Context

The current quote preview is rendered inside a React + MUI component tree. Even after cloning and sanitizing the subtree before `html2canvas`, runtime export still fails on `oklch`. Investigation showed this color function originates from the Material UI v7 styling pipeline rather than from application CSS in `src`.

That creates a structural mismatch:

- The on-screen preview is optimized for app UI composition and interactivity.
- The PDF export pipeline requires a DOM subtree with very conservative, parser-safe CSS.

Trying to sanitize the live MUI subtree after the fact is proving unreliable because the renderer can still encounter unsupported style sources during capture. A stronger separation is needed.

## Goals / Non-Goals

**Goals:**
- Make LED quote PDF export stable even in the presence of MUI runtime styles.
- Preserve the current visual layout closely enough that exported output still matches the visible quote design.
- Keep the export trigger points the same in quote create/edit/show flows.
- Limit the export DOM to plain elements and safe CSS values that `html2canvas` can reliably process.

**Non-Goals:**
- Do not rebuild export as a server-side feature.
- Do not replace the user-facing preview editor with a non-MUI screen.
- Do not redesign quote pricing, line item generation, or persistence.
- Do not aim for pixel-perfect parity with every interactive UI detail if that harms export safety.

## Decisions

### 1. Split preview-for-screen from preview-for-export
- Decision: maintain a dedicated static print DOM for export instead of using the same subtree as the interactive preview.
- Rationale: this isolates export from Material UI runtime styling while preserving the current visible preview for the app itself.
- Alternatives considered:
  - Continue sanitizing the existing subtree. Rejected because the current failure proves this approach is still leaky.
  - Generate PDF directly with jsPDF drawing commands only. Rejected for now because it would require a larger template rewrite.

### 2. Use only plain HTML elements and safe CSS in the export DOM
- Decision: build the export DOM from plain `div`, `table`, `tr`, `td`, `span`, etc., with inline or narrowly-scoped CSS using hex/rgb colors.
- Rationale: `html2canvas` is substantially more reliable when the source DOM avoids framework-generated color spaces and advanced CSS constructs.
- Alternatives considered:
  - Continue using MUI layout primitives in the export DOM. Rejected because they are part of the problematic style generation path.

### 3. Reuse quote data, not preview styling infrastructure
- Decision: reuse the same quote data object and line item data, but render it through a separate export-safe component/template.
- Rationale: the data model is fine; the rendering source is the unstable part.
- Alternatives considered:
  - Duplicate business calculations for export. Rejected because it creates correctness drift.

### 4. Keep the export utility focused on capture/pagination only
- Decision: the export utility should take an export-safe element and remain responsible only for capture and multi-page PDF assembly.
- Rationale: this keeps rendering concerns in the export DOM component and keeps the utility reusable.

## Risks / Trade-offs

- [Two preview templates must stay visually aligned] -> Mitigation: keep the export template structurally close to the visible preview and centralize shared textual content/data mapping.
- [Export-safe DOM may omit some decorative UI details] -> Mitigation: prioritize stable rendering of the quote document itself over UI chrome fidelity.
- [Maintenance overhead for export template] -> Mitigation: scope it narrowly to the final printable sheet, not the full editor UI.

## Migration Plan

- Introduce an export-only DOM component or helper within the LED quote resource.
- Attach a dedicated ref to that export DOM.
- Update export actions to capture that dedicated DOM instead of the visible preview subtree.
- Keep the current preview available for on-screen use until the new export path is validated.

Rollback:
- Revert export wiring back to the current subtree capture path, recognizing that this reintroduces the `oklch` failure.

## Open Questions

- None. The failure mode and the replacement direction are both clear from current runtime behavior.
