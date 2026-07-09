## Why

The current LED quote editor relies on an Excel-like spreadsheet UI, which is slow and cumbersome for users. This change replaces that grid-heavy experience with a direct form-based editor while preserving formula-driven calculations for quote generation.

## What Changes

- Replace the Excel-style LED quote editor with a form-driven editor that exposes the same input and calculated values as structured form fields.
- Preserve the ability to configure and evaluate formulas for calculated quote fields, but move formula entry into a simpler form panel instead of a spreadsheet grid.
- Keep the existing generate workflow: user edits inputs, triggers generation, and produces quote summary, line items, and preview output.
- Remove the heavy spreadsheet interaction surface from the main quote editing flow to improve performance and usability.

## Capabilities

### New Capabilities
- `led-quote-form-editor`: Provide a form-based LED quote editor that supports direct input of quote parameters, formula-driven calculated fields, and explicit quote generation.

### Modified Capabilities

## Impact

- Affected code: `src/resources/led-quotes/index.tsx`, `src/components/quotes/LedQuoteSpreadsheet.tsx`, `src/utils/led-sheet.ts`, and `src/types/index.ts`.
- Dependencies: may simplify or remove the heavy spreadsheet UI dependency and keep formula evaluation logic.
- Systems: affects the LED quote editor flow, quote generation pipeline, and any quote persistence that stores editable form/sheet state.
