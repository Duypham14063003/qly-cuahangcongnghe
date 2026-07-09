## Why

The current `TẢI PDF` action on LED quotes only calls `window.print()`, which depends on browser print support and does not create a real downloadable PDF file. Users want a deterministic export action that always produces a PDF document from the quote preview itself.

## What Changes

- Replace the current browser print-based quote export action with a real client-side PDF generation flow.
- Generate the PDF from the existing `QuotePreview` layout so exported output matches the on-screen quote preview as closely as possible.
- Add a reliable download action that saves a `.pdf` file directly to the user's machine.
- Keep quote generation, preview rendering, and persistence behavior unchanged outside the export flow.
- Handle common export concerns such as page sizing, image capture quality, and disabled state while data is missing.

## Capabilities

### New Capabilities
- `led-quote-pdf-export`: Export an LED quote preview as a real downloadable PDF file from the quote create, edit, and show flows.

### Modified Capabilities

## Impact

- Affected code: `src/resources/led-quotes/index.tsx`, `src/styles.css`, and any new PDF export utility module added for the quote preview.
- Dependencies: likely adds client-side PDF generation libraries for HTML capture and PDF creation.
- Systems: affects the quote preview toolbar actions and the quote show page export behavior.
