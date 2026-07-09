## ADDED Requirements

### Requirement: Interactive spreadsheet editor for LED configuration
The system SHALL provide an Excel-like spreadsheet editor for LED quote setup where users can click cells, edit cell values directly, and work within a visible sheet layout instead of a custom static grid.

#### Scenario: User edits sheet input cells
- **WHEN** the user opens the LED quote editor and selects an editable input cell
- **THEN** the system SHALL allow the user to change the cell value inside the spreadsheet surface

#### Scenario: User reopens the editor
- **WHEN** the user returns to a saved quote draft in the browser
- **THEN** the system SHALL restore the current spreadsheet layout and its saved editable state

### Requirement: Formula-backed recalculation
The spreadsheet editor SHALL support formula-backed cells so that dependent calculation cells recalculate from edited inputs without requiring custom hand-written UI recalculation logic per cell.

#### Scenario: Updating a driving input recalculates dependent values
- **WHEN** the user changes a driving input such as requested width, requested height, module dimensions, or pixel dimensions
- **THEN** all dependent cells tied to those inputs SHALL recalculate through the spreadsheet formula engine

#### Scenario: Formula cell remains non-manual
- **WHEN** a cell is designated as formula-driven output
- **THEN** the system SHALL preserve it as a computed cell rather than silently replacing it with a plain static value during editing

### Requirement: Basic cell formatting controls
The system SHALL allow users to change a limited set of cell presentation properties to support demo-time adjustments while preserving spreadsheet usability.

#### Scenario: User changes a selected cell appearance
- **WHEN** the user selects a cell and applies an allowed style change
- **THEN** the system SHALL update the selected cell's visible formatting

#### Scenario: Formatting controls stay within allowed scope
- **WHEN** the user edits cell presentation
- **THEN** the system SHALL limit formatting changes to the supported subset defined for the demo editor

### Requirement: Spreadsheet layout aligned with LED quote workflow
The system SHALL render the spreadsheet with a predefined LED configuration layout that includes input zones, computed summary zones, and labeled output zones required by the quote flow.

#### Scenario: Opening a new quote shows the expected layout
- **WHEN** the user starts a new LED quote
- **THEN** the editor SHALL display the predefined worksheet layout for LED sizing and calculation

#### Scenario: Layout exposes key LED fields
- **WHEN** the user views the spreadsheet
- **THEN** the layout SHALL include fields for requested dimensions, module configuration, resolution-related values, and output totals
