## ADDED Requirements

### Requirement: LED quote export uses a dedicated static print DOM
The system SHALL provide a dedicated export-safe DOM representation of an LED quote for PDF generation, separate from the interactive preview subtree.

#### Scenario: User exports from the quote builder
- **WHEN** the user clicks `TẢI PDF` from the quote builder screen
- **THEN** the system SHALL generate the PDF from the dedicated static print DOM
- **AND** the system SHALL NOT depend on the visible interactive preview subtree as the capture source

#### Scenario: User exports from the quote show screen
- **WHEN** the user clicks `TẢI PDF` from the quote show page
- **THEN** the system SHALL use the same dedicated static print DOM strategy for export

### Requirement: Static print DOM avoids unsupported runtime style functions
The system SHALL render the export capture source using styling that is compatible with the client-side HTML-to-canvas export pipeline.

#### Scenario: Export-safe DOM styling
- **WHEN** the system renders the export capture DOM
- **THEN** it SHALL avoid unsupported runtime color functions such as `oklch` in the capture source styling path
- **AND** it SHALL use plain HTML structure and export-safe CSS values

### Requirement: PDF export no longer fails on current MUI color-function parsing
The system SHALL complete PDF export without throwing the current unsupported color-function error.

#### Scenario: User downloads a quote PDF
- **WHEN** the user clicks `TẢI PDF` for a valid quote preview
- **THEN** the export flow SHALL complete without an `oklch` parsing error
- **AND** the system SHALL download a `.pdf` file for the quote

### Requirement: Static export preserves quote document content
The system SHALL preserve the core quote document content when rendering the static print DOM for export.

#### Scenario: Exported document content
- **WHEN** a quote is exported to PDF
- **THEN** the exported document SHALL include the company header, quote title, customer/project information, technical summary table, detailed line items, and totals

#### Scenario: Long quote export
- **WHEN** the quote content exceeds a single PDF page
- **THEN** the export flow SHALL continue splitting the document across multiple pages
