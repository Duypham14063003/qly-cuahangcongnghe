## ADDED Requirements

### Requirement: LED product form uses responsive page width
The system SHALL render the LED product create and edit forms using a responsive layout that uses the available page width instead of constraining every field to a narrow fixed desktop column.

#### Scenario: User opens product edit on desktop
- **WHEN** the user opens an LED product create or edit page on a wide viewport
- **THEN** the system SHALL display the form using a layout that expands across the available content area

#### Scenario: User opens product form on mobile
- **WHEN** the user opens an LED product create or edit page on a small viewport
- **THEN** the system SHALL keep the form readable in a single-column stacked layout

### Requirement: LED product fields remain editable in grouped sections
The system SHALL keep the existing LED product fields editable while arranging them into a clearer grouped form structure for scanning and maintenance.

#### Scenario: User reviews basic and technical fields
- **WHEN** the user views the LED product form
- **THEN** the system SHALL present related fields in a structured grouping rather than as one long visually broken narrow column

#### Scenario: User edits a product field
- **WHEN** the user changes any existing LED product field value
- **THEN** the system SHALL preserve the current input binding and allow the value to be saved through the existing React Admin form flow

### Requirement: Long-form fields fit the responsive layout without clipping
The system SHALL size multiline or long-content fields so they remain usable within the responsive product form layout.

#### Scenario: User edits module description
- **WHEN** the user edits the multiline module description field
- **THEN** the system SHALL display that field with enough width and height to read and edit the content without clipping important text
