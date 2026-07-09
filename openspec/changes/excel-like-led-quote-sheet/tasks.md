## 1. Spreadsheet Foundation

- [x] 1.1 Evaluate and select the spreadsheet library and formula engine strategy for the LED quote editor
- [x] 1.2 Add the chosen spreadsheet dependency stack and isolate it behind a dedicated quote-sheet component
- [x] 1.3 Replace the current custom div-grid quote editor entry point with the new spreadsheet host component

## 2. Sheet Model and Editing Experience

- [x] 2.1 Recreate the LED configuration layout as a predefined worksheet with stable cell locations for inputs and outputs
- [x] 2.2 Wire editable input cells for requested dimensions and core LED product parameters
- [x] 2.3 Define formula-backed cells for derived values such as module counts, display size, area, resolution, pixel totals, and diagonal inches
- [x] 2.4 Add controlled formatting tools for selected cells, limited to the approved demo formatting set

## 3. Generation Pipeline

- [x] 3.1 Implement a Generate action that reads the computed worksheet state and converts it into a normalized quote output model
- [x] 3.2 Map generated worksheet outputs into quote summary metrics and material breakdown rows
- [x] 3.3 Block generation when required inputs or computed cells are invalid and surface actionable validation messages

## 4. Preview, Persistence, and Validation

- [x] 4.1 Connect the generated output snapshot to the existing quote preview and PDF export path
- [x] 4.2 Persist the minimum viable worksheet state and generated quote data in IndexedDB for draft reopening
- [x] 4.3 Verify representative sheet-driven calculations against the current LED pricing logic for parity during migration
