## Why

The current LED quote screen only mimics an Excel layout with custom React components, so editing a cell does not trigger spreadsheet-style formulas or recalculation. The demo needs a real spreadsheet experience now because users expect to click into cells, adjust values and presentation directly, and then generate downstream quote details from the computed sheet.

## What Changes

- Replace the custom div-based calculation grid with a true spreadsheet-style editor that supports cell editing, formula evaluation, and reactive recalculation.
- Add an Excel-like interaction model where users can click cells, edit values and formulas, and change basic presentation such as text and background color.
- Introduce a generate action that reads the computed sheet state and produces the downstream quote summary, material breakdown, and PDF preview.
- Preserve the existing LED business calculation rules, but express them through spreadsheet-backed cells so the sheet becomes the user-facing source of truth for the demo flow.
- Keep customer and quote metadata entry integrated with the quote flow while separating spreadsheet editing from generated outputs.

## Capabilities

### New Capabilities
- `excel-led-sheet-editor`: Provide an interactive spreadsheet-style LED configuration editor with editable cells, formulas, recalculation, and basic formatting controls.
- `led-quote-sheet-generation`: Generate quote calculations, material breakdown, and PDF-ready data from the current spreadsheet state when the user explicitly triggers generation.

### Modified Capabilities
- None.

## Impact

- Affected code: `src/resources/led-quotes/index.tsx`, `src/styles.css`, quote-related utilities, and local persistence structures for quote drafts.
- Dependencies: likely adds a spreadsheet library and possibly a formula engine dependency.
- Systems: impacts the main demo workflow for LED quote creation, the quote preview pipeline, and the PDF export handoff.
