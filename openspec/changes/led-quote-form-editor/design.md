## Context

The current LED quote editor is implemented as an Excel-like spreadsheet grid in `src/components/quotes/LedQuoteSpreadsheet.tsx`. It uses a spreadsheet UI with formula cells and a sheet data model, but the interface is heavy and can feel slow for users. The requested change is to replace that grid-centric experience with a form-driven editor that still supports formula configuration and quote generation.

## Goals / Non-Goals

**Goals:**
- Replace the Excel-style editor with a structured form interface for LED quote input.
- Preserve formula-driven calculated fields for core quote metrics like module count, area, resolution, power supply count, and card count.
- Keep the generation flow explicit: user updates inputs and formulas, then triggers quote generation.
- Improve performance and usability by removing the spreadsheet UI from the primary edit path.

**Non-Goals:**
- Do not implement full Excel import/export or advanced spreadsheet features.
- Do not add multi-sheet support, macros, or collaborative editing.
- Do not replace the existing quote PDF template or pricing rules beyond the form input path.

## Decisions

- Use a form-first editor instead of a full grid spreadsheet component.
  - Rationale: A form is lighter and avoids the lag associated with large spreadsheet renderers.
  - Alternatives: keep the current spreadsheet UI or build a custom cell grid. Rejected because they preserve the heavy UX and complexity.

- Keep formula evaluation behind a dedicated formula engine or utility rather than in raw React state.
  - Rationale: This preserves the ability to configure formulas while keeping the UI simple.
  - Alternatives: hardcode every calculation in React. Rejected because users explicitly want formula setup and because formulas should remain editable.

- Keep the current quote generation pipeline, but translate form values into the same `CalculatorResult`/quote model as before.
  - Rationale: This avoids changing downstream preview or persistence behavior.
  - Alternatives: create a separate quote model. Rejected because it would duplicate business logic.

- Remove or deprecate the heavy `LedQuoteSpreadsheet` component from the main quote resource flow, but preserve it as a reference implementation while the form editor is built.

## Risks / Trade-offs

- [Performance] The form-based editor will be faster, but supporting formula editing still requires a parser or expression engine.
  - Mitigation: keep formula syntax simple and validate formulas on submit.

- [User expectations] Users may still expect an Excel-like cell grid.
  - Mitigation: preserve the same set of editable fields and provide a formula panel that explains formula-backed values.

- [Compatibility] Existing quote drafts stored with sheet state may not map cleanly to the new form structure.
  - Mitigation: support loading legacy sheet state into the new form model during migration, if needed.
