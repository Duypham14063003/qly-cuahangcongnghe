## ADDED Requirements

### Requirement: Form-based LED quote editor replaces spreadsheet UI
The system SHALL provide a form-based LED quote editor that exposes LED quote input fields and calculated outputs in a structured form layout instead of a full spreadsheet grid.

#### Scenario: Opening the LED quote editor
- **WHEN** the user opens the LED quote editor
- **THEN** the system SHALL display a form with input fields for quote dimensions, module settings, and product parameters

#### Scenario: User edits quote parameters
- **WHEN** the user updates a quote input field such as requested width, requested height, or module configuration
- **THEN** the system SHALL accept the change and preserve it as the current quote state

### Requirement: Formula-driven calculated fields
The system SHALL support formula-backed calculated fields within the form editor so that derived metrics can be configured and computed from user inputs.

#### Scenario: User views computed field values
- **WHEN** the user opens the form editor after entering required inputs
- **THEN** the system SHALL display computed values for derived fields such as module count, area, resolution, and component totals

#### Scenario: User edits a formula definition
- **WHEN** the user updates the formula for a calculated field
- **THEN** the system SHALL re-evaluate the formula and update dependent computed values when generation is triggered

### Requirement: Explicit generate workflow
The system SHALL separate form editing from quote generation so that changes do not automatically overwrite the generated quote output until the user explicitly triggers generation.

#### Scenario: User modifies inputs but does not generate
- **WHEN** the user changes form inputs or formula definitions without clicking generate
- **THEN** the system SHALL keep the existing generated quote result until the user explicitly regenerates it

#### Scenario: User generates quote from current form state
- **WHEN** the user clicks the generate button
- **THEN** the system SHALL validate the current form inputs and formulas, compute the quote results, and update the quote summary and line items

### Requirement: Maintain downstream quote output compatibility
The system SHALL preserve downstream quote generation behavior by mapping form values and computed metrics into the existing quote summary and line item model.

#### Scenario: Generated quote preview uses form state
- **WHEN** the user generates a quote from the form editor
- **THEN** the system SHALL render the quote preview and summary using the computed values from the form state

#### Scenario: Persisted quote data remains compatible
- **WHEN** a quote is saved from the form editor
- **THEN** the system SHALL store enough form and calculated state to reload the quote for later editing
