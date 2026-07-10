## Why

The current LED quote PDF export still fails at runtime with `Attempting to parse an unsupported color function "oklch"` when users click `TẢI PDF`. The failure persists even after sanitizing the captured DOM subtree because the export pipeline still traverses styles influenced by the Material UI runtime.

This means the current approach of capturing the live preview subtree is fundamentally brittle. The quote preview is visually correct for on-screen use, but it is not a safe rendering source for HTML-to-canvas PDF generation in this stack. The export path needs a dedicated static print DOM that avoids MUI runtime styling and uses only canvas-safe CSS.

## What Changes

- Introduce a dedicated static print DOM for LED quote export that is separate from the interactive on-screen preview subtree.
- Render the export DOM with plain HTML structure and CSS-safe colors instead of relying on Material UI runtime-generated styles.
- Update the PDF export utility to capture only the static print DOM.
- Keep the existing visible quote preview and quote business logic unchanged outside the export path.
- Preserve multi-page PDF behavior and download UX from the current export flow.

## Capabilities

### New Capabilities
- `led-quote-static-print-dom`: Provide a dedicated export-safe DOM representation of an LED quote for PDF generation.

### Modified Capabilities
- `led-quote-pdf-export`: Capture the static print DOM instead of the live interactive preview subtree.

## Impact

- Affected code: `src/resources/led-quotes/index.tsx`, `src/utils/led-quote-pdf.ts`, `src/styles.css`, and any new helper/component that renders the export-only DOM.
- User impact: `TẢI PDF` should stop failing on MUI color function parsing and produce a stable downloadable PDF.
- Scope boundary: no pricing logic, persistence logic, or list/show navigation changes.
