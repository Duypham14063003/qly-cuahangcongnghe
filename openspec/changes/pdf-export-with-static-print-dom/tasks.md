## 1. Export-safe DOM foundation

- [x] 1.1 Add a dedicated static print DOM for LED quote export that does not depend on Material UI runtime styling
- [x] 1.2 Ensure the static print DOM uses only export-safe CSS values and plain HTML structure

## 2. PDF export integration

- [x] 2.1 Update the PDF export utility to capture the static print DOM instead of the live interactive preview subtree
- [x] 2.2 Wire the create/edit quote toolbar export action to the static print DOM
- [x] 2.3 Wire the quote show page export action to the same static print DOM

## 3. Validation

- [x] 3.1 Verify clicking `TẢI PDF` no longer throws `oklch` parsing errors
- [x] 3.2 Verify exported PDF still includes the expected quote header, summary table, detail table, and totals
- [x] 3.3 Verify multi-page export still works for longer quote content
