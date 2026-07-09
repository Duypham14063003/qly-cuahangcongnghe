## ADDED Requirements

### Requirement: LED quote can be exported as a real PDF file
The system SHALL export an LED quote as a real downloadable PDF file instead of relying only on the browser print dialog.

#### Scenario: User exports quote from quote builder
- **WHEN** the user clicks the PDF export action from the quote create or edit screen and quote preview data is available
- **THEN** the system SHALL generate and download a `.pdf` file for the current quote

#### Scenario: User exports quote from quote show page
- **WHEN** the user clicks the PDF export action from the quote show page
- **THEN** the system SHALL generate and download a `.pdf` file for the displayed quote

### Requirement: Exported PDF uses the quote preview as the visual source
The system SHALL generate the exported PDF from the rendered quote preview so the downloaded document matches the visible quote layout as closely as practical.

#### Scenario: User previews and exports the same quote
- **WHEN** the user exports a quote that is already visible in the preview
- **THEN** the exported PDF SHALL preserve the same quote content sections, totals, and line items shown in the preview

### Requirement: Export action handles unavailable preview state safely
The system SHALL prevent PDF export when required quote preview data is unavailable.

#### Scenario: User has not generated or loaded preview data yet
- **WHEN** the quote preview is unavailable or incomplete
- **THEN** the system SHALL disable or block the export action rather than attempting to create an invalid PDF

### Requirement: Export supports multi-page output when needed
The system SHALL support exporting quote content even when the rendered preview exceeds a single page.

#### Scenario: Quote content is longer than one page
- **WHEN** the rendered quote preview height exceeds a single PDF page
- **THEN** the system SHALL split the content into multiple pages in the exported PDF instead of truncating the quote
