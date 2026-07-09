## ADDED Requirements

### Requirement: Explicit generation from spreadsheet state
The system SHALL require an explicit Generate action to convert the current spreadsheet state into downstream quote outputs.

#### Scenario: Generate after editing the spreadsheet
- **WHEN** the user clicks the Generate action after editing sheet inputs or formulas
- **THEN** the system SHALL read the current computed spreadsheet state and create updated quote outputs

#### Scenario: No generated output before confirmation
- **WHEN** the user has edited spreadsheet cells but has not clicked Generate
- **THEN** the system SHALL avoid treating the downstream quote artifacts as finalized generated output

### Requirement: Generate quote summary and material breakdown from sheet results
The system SHALL map computed spreadsheet outputs into quote summary values and a material breakdown suitable for the LED business workflow.

#### Scenario: Generated summary contains key computed fields
- **WHEN** generation succeeds
- **THEN** the output SHALL include computed dimensions, area, module totals, power supply totals, receiving card totals, and pricing totals

#### Scenario: Generated materials reflect current computed outputs
- **WHEN** generation succeeds after the user changes driving sheet inputs
- **THEN** the material breakdown SHALL reflect the latest computed sheet values rather than stale prior outputs

### Requirement: PDF preview depends on generated sheet outputs
The system SHALL render the quote preview and PDF-ready data from the last generated spreadsheet snapshot.

#### Scenario: Preview appears after generation
- **WHEN** the user completes generation
- **THEN** the system SHALL populate the quote preview using the generated output snapshot

#### Scenario: PDF export uses generated snapshot
- **WHEN** the user exports or prints the quote after generation
- **THEN** the system SHALL use the same generated output snapshot that powers the preview

### Requirement: Validation of spreadsheet-driven generation
The system SHALL prevent generation when required sheet inputs or required computed values are missing or invalid.

#### Scenario: Required inputs are missing
- **WHEN** the sheet does not contain valid required inputs for calculation
- **THEN** the system SHALL block generation and surface a validation message

#### Scenario: Computed values cannot be resolved
- **WHEN** a required formula output is unavailable or invalid
- **THEN** the system SHALL block generation and indicate which output must be corrected before proceeding
