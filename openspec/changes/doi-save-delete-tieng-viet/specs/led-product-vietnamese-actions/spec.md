## ADDED Requirements

### Requirement: LED product form actions use Vietnamese labels
The system SHALL display Vietnamese labels for the primary save action on the LED product create and edit screens, and for the delete action on the LED product edit screen.

#### Scenario: User views the product form actions
- **WHEN** the user is on the LED product create or edit page
- **THEN** the primary save action SHALL be labeled `LƯU`

#### Scenario: User views edit-specific actions
- **WHEN** the user is on the LED product edit page
- **THEN** the delete action SHALL be labeled `XÓA`

### Requirement: Action label localization does not change behavior
The system SHALL keep the existing behavior of the save and delete actions while only changing their visible labels.

#### Scenario: User clicks a localized action
- **WHEN** the user clicks the Vietnamese-labeled save or delete action
- **THEN** the system SHALL execute the same save or delete behavior that existed before the label change
