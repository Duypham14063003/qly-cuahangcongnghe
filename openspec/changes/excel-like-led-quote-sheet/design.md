## Context

The current LED quote screen renders an Excel-like layout with custom React components and a separate `calculateLedQuote()` function. This gives visual similarity, but it does not provide a spreadsheet runtime: cells do not hold formulas, dependent values do not automatically recalculate through a sheet graph, and formatting changes are only superficial UI state.

The requested demo direction is closer to a real spreadsheet workflow:

- users click cells directly and edit values or formulas
- users can adjust basic formatting such as text and background color
- the system recalculates dependent cells like an Excel sheet
- users explicitly trigger generation to produce the downstream quote summary, material breakdown, and PDF preview

This is a cross-cutting change because it affects the main quote editor UI, calculation model, local persistence expectations, and the quote preview pipeline.

## Goals / Non-Goals

**Goals:**
- Introduce a real spreadsheet-style editing surface for the LED configuration page.
- Support formula-backed cells so dependent values can recalculate from user edits.
- Allow users to apply lightweight presentation edits to selected cells during the demo.
- Keep the existing LED quote generation flow, but source generated outputs from the computed spreadsheet state.
- Preserve a clear separation between "editing the sheet" and "generating quote outputs".

**Non-Goals:**
- Full Excel feature parity, including macros, pivot tables, multi-sheet collaboration, or advanced charting.
- Import/export of `.xlsx` files in the first implementation pass.
- Real-time multi-user spreadsheet collaboration.
- Replacing the PDF template or full business rules for quote pricing beyond what is needed to consume sheet results.

## Decisions

### 1. Use a real spreadsheet library instead of extending the custom div grid

Decision:
- Replace the current custom grid with a spreadsheet-capable library that provides cell editing, formulas, and formatting behavior.

Rationale:
- The current grid is presentation-only and would require recreating selection, formula parsing, dependency tracking, and editing semantics by hand.
- A spreadsheet library gives a tested runtime model that matches user expectations for Excel-like behavior.

Alternatives considered:
- Continue evolving the custom grid: rejected because formula evaluation and spreadsheet interactions would become a large custom subsystem.
- Keep formulas in React state only: rejected because it still does not create a true sheet editing experience.

### 2. Prefer a sheet-first architecture for the demo editor

Decision:
- Treat the spreadsheet model as the user-facing source of truth during editing.
- The generate action will read computed cells from the sheet and map them into the quote output model.

Rationale:
- This matches the demo expectation that users interact with "the sheet" directly.
- It avoids duplicated formula logic between a visible spreadsheet and a hidden React calculation engine.

Alternatives considered:
- Keep React business state as the primary source and use the sheet only as a view: rejected for the demo because it still weakens the Excel-like mental model.

### 3. Separate sheet editing from output generation with an explicit Generate action

Decision:
- Editing the sheet SHALL not automatically overwrite downstream quote artifacts.
- Users SHALL click Generate to snapshot the current computed sheet and populate quote summary, material breakdown, and PDF preview.

Rationale:
- This preserves a clear user checkpoint between experimentation and quote generation.
- It reduces accidental churn in the preview while users are still editing values or formulas.

Alternatives considered:
- Live-sync the preview on every cell edit: rejected because it is visually noisy and makes the demo less controlled.

### 4. Keep the quote output pipeline independent of spreadsheet vendor APIs

Decision:
- Introduce a mapping layer that reads specific sheet cells/ranges and converts them into a stable domain shape for quote generation.

Rationale:
- The PDF and quote summary should depend on a normalized output contract, not directly on library-specific workbook APIs.
- This lowers migration risk if the spreadsheet library changes later.

Alternatives considered:
- Build preview directly from raw workbook objects: rejected because it couples preview rendering too tightly to the chosen library.

### 5. Persist only the minimum viable sheet state for the demo

Decision:
- Persist the quote metadata, generated outputs, and enough workbook state to reopen the current sheet layout in the browser.

Rationale:
- The demo uses IndexedDB and does not need enterprise-grade workbook versioning.
- Saving the minimal viable state reduces complexity while still preserving the editing experience.

Alternatives considered:
- Full workbook history and cell-level audit trail: rejected as out of scope for the demo phase.

## Risks / Trade-offs

- [Spreadsheet library integration complexity] → Mitigation: choose a library with React integration and isolate it behind a quote-sheet component boundary.
- [Vendor lock-in around workbook APIs] → Mitigation: map sheet outputs into an internal quote generation contract before rendering summaries or PDFs.
- [Performance or bundle size growth] → Mitigation: lazy-load spreadsheet-specific code for the quote editor route if needed.
- [Mismatch between business formulas and sheet formulas] → Mitigation: define a canonical cell map and verify generated outputs against the existing `calculateLedQuote()` logic during migration.
- [Formatting edits break the expected demo layout] → Mitigation: restrict editable formatting to a controlled subset such as background color, text color, weight, and label text.

## Migration Plan

1. Introduce the spreadsheet component in parallel with the current quote editor behind the `led-quotes` create flow.
2. Recreate the existing LED calculation layout in the spreadsheet model with fixed cell addresses for key inputs and outputs.
3. Encode current pricing and calculation rules as spreadsheet formulas or formula-driven sheet cells.
4. Implement the Generate action to read the computed sheet and populate quote summary plus PDF preview.
5. Validate generated results against the current custom calculator for representative LED products and sizes.
6. Remove the old custom div-grid editor once the spreadsheet editor covers the demo workflow.

Rollback strategy:
- Keep the current custom calculator codepath available until the spreadsheet editor is validated.
- If spreadsheet integration proves unstable, revert the route to the existing editor while preserving the proposal artifacts for a follow-up change.

## Open Questions

- Which spreadsheet library should be adopted for the first implementation: a workbook-oriented UI such as Univer or a grid-plus-engine stack such as Handsontable with HyperFormula?
- How much formatting freedom should users get in the demo without risking layout breakage?
- Should generated outputs read named ranges, fixed cell coordinates, or a structured extraction map?
