## 1. Export foundation

- [x] 1.1 Add client-side PDF export dependencies for HTML capture and PDF generation
- [x] 1.2 Create a reusable LED quote PDF export utility that captures the rendered quote preview and downloads a `.pdf` file

## 2. Quote preview integration

- [x] 2.1 Attach a stable export target ref or container to `QuotePreview`
- [x] 2.2 Replace `window.print()` export usage in the quote builder toolbar with the real PDF export flow
- [x] 2.3 Replace `window.print()` export usage in the quote show screen with the same real PDF export flow

## 3. Export behavior and validation

- [x] 3.1 Ensure export is disabled or blocked when preview data is unavailable
- [x] 3.2 Handle multi-page PDF output when quote content exceeds one page
- [x] 3.3 Verify exported output matches the visible preview for representative quote scenarios
