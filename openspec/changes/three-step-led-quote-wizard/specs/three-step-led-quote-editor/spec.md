## ADDED Requirements

### Requirement: Three-step technical wizard for LED quote configuration
The system SHALL provide a three-step technical wizard for LED quote configuration on the LED quote create and edit screens.

#### Scenario: User opens the quote editor
- **WHEN** the user opens the LED quote create or edit page
- **THEN** the system SHALL display the technical quote configuration as three ordered steps

#### Scenario: Technical steps remain distinct
- **WHEN** the user views the technical quote configuration area
- **THEN** the system SHALL separate the flow into Step 1 survey size input, Step 2 LED module selection, and Step 3 read-only completed metrics

### Requirement: Step 1 derives survey width from survey height
The system SHALL allow the user to enter only the initial survey height and SHALL derive the initial survey width using a fixed 16:9 ratio approximation.

#### Scenario: User changes initial survey height
- **WHEN** the user enters or updates the Step 1 survey height
- **THEN** the system SHALL calculate the Step 1 survey width as `surveyHeight * 1.77`

#### Scenario: Step 1 width is not manually edited
- **WHEN** the user is on Step 1
- **THEN** the system SHALL show the derived width as a calculated value rather than a separate free-entry input

### Requirement: Step 2 derives module counts from selected LED product configuration
The system SHALL populate module dimensions and pixel density from the selected LED product and SHALL derive module counts using round-up division.

#### Scenario: User selects an LED module product
- **WHEN** the user selects a product from the LED product configuration list
- **THEN** the system SHALL display the product's module width, module height, pixel width per module, and pixel height per module in Step 2

#### Scenario: System calculates module columns and rows
- **WHEN** the user has a Step 1 survey size and a selected Step 2 LED module product
- **THEN** the system SHALL calculate `moduleCols = ceil(step1Width / moduleWidth)` and `moduleRows = ceil(step1Height / moduleHeight)`

### Requirement: Step 3 shows read-only completed technical metrics
The system SHALL display completed LED screen metrics in Step 3 using fixed business-approved calculation rules and SHALL prevent direct editing of those values.

#### Scenario: System calculates final display dimensions and area
- **WHEN** Step 1 and Step 2 values are available
- **THEN** the system SHALL calculate `actualWidth = moduleWidth * moduleCols`, `actualHeight = moduleHeight * moduleRows`, and `actualAreaM2 = round((actualWidth * actualHeight) / 1000000, 2)`

#### Scenario: System calculates resolution and total pixel count
- **WHEN** Step 1 and Step 2 values are available
- **THEN** the system SHALL calculate `resolutionWidth = moduleCols * pixelWidthPerModule`, `resolutionHeight = moduleRows * pixelHeightPerModule`, and `totalPixels = resolutionWidth * resolutionHeight`

#### Scenario: System calculates diagonal inches using nearest-integer rounding
- **WHEN** Step 3 dimensions are available
- **THEN** the system SHALL calculate the diagonal inches as `round(sqrt(actualWidth^2 + actualHeight^2) / 25.4)`

#### Scenario: System calculates total modules, power supplies, and signal cards
- **WHEN** Step 3 metrics are available
- **THEN** the system SHALL calculate `totalModules = moduleCols * moduleRows`, `totalPowerSupplies = floor(totalModules / 8)`, and `totalReceivingCards = floor(totalModules / 10)`

#### Scenario: Step 3 values are read-only
- **WHEN** the user views Step 3 metrics
- **THEN** the system SHALL present those completed values without allowing direct manual input

### Requirement: Quote generation and persistence remain compatible with current output
The system SHALL continue to generate, preview, and save LED quotes using the derived wizard metrics without requiring a storage schema change.

#### Scenario: User generates quote from wizard state
- **WHEN** the user generates a quote after completing the required wizard inputs
- **THEN** the system SHALL map the Step 3 metrics into the existing quote summary and line-item generation pipeline

#### Scenario: User saves quote generated from wizard state
- **WHEN** the user saves a quote generated from the wizard
- **THEN** the system SHALL persist the existing `LedQuote` metric fields needed to reopen the quote later
