## Context

The current quote preview is already rendered as a styled HTML component (`QuotePreview`) and the export action is exposed from both the create/edit screen toolbar and the quote show screen. Today that action only calls `window.print()`, which is browser-dependent and does not guarantee a real file download.

This change needs a client-side export path that works directly from the current preview component without introducing a backend PDF service. The repo currently has no PDF-generation dependency, so the design must include a new frontend export library path.

## Goals / Non-Goals

**Goals:**
- Replace browser print export with a real downloadable PDF export for LED quotes.
- Reuse the existing `QuotePreview` HTML layout as the visual source of truth.
- Support export from both the quote builder screen and the quote show screen.
- Keep export logic local-first and fully client-side.

**Non-Goals:**
- Do not introduce a backend PDF rendering service.
- Do not redesign the quote preview layout unless needed for export correctness.
- Do not implement editable PDF templates, digital signatures, or multi-format document export.
- Do not change quote persistence or pricing logic.

## Decisions

- Use a client-side HTML-to-PDF pipeline instead of `window.print()`.
  - Rationale: this produces a real file download and avoids browser print dialog dependence.
  - Alternatives considered: keep print flow with a label change, or build a server-side PDF endpoint. Rejected because the user explicitly wants real PDF export and the app is local-first.

- Use the rendered `QuotePreview` as the export source.
  - Rationale: it preserves layout parity between on-screen preview and exported PDF while minimizing duplicate template work.
  - Alternatives considered: create a second standalone PDF-only template. Rejected for the first iteration because it duplicates layout maintenance.

- Prefer a library combination such as `html2canvas` plus `jsPDF`.
  - Rationale: this is a straightforward fit for capturing an existing React-rendered DOM subtree and packaging it into a downloadable PDF in the browser.
  - Alternatives considered: `@react-pdf/renderer`. Rejected for now because it would require rebuilding the full quote layout in a separate rendering system.

- Isolate export logic in a dedicated utility rather than placing capture details inline in the page component.
  - Rationale: both create/edit and show flows need the same export behavior, and the DOM capture / PDF assembly code should stay reusable and testable.

## Risks / Trade-offs

- [Image-based PDF quality] HTML capture exports can blur small text or produce large files.
  - Mitigation: render at a higher capture scale and constrain output to a consistent page size.

- [Long content pagination] The quote preview may exceed one page depending on line items and notes.
  - Mitigation: design export logic to split the captured content into multiple PDF pages when the rendered height exceeds a single page.

- [DOM-dependent export] Export logic depends on the preview being rendered and stable in the DOM.
  - Mitigation: attach export to a dedicated preview container ref and disable export while preview data is unavailable.

- [Style drift] Some browser-only styles may not capture exactly as expected.
  - Mitigation: test export against the main quote scenarios and adjust preview styles only where needed for capture fidelity.
