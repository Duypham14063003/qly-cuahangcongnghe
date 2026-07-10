## ADDED Requirements

### Requirement: LED product create/edit screens show a visible back action
The system SHALL provide a visible back action on the LED product create and edit screens so users can return directly to the LED product list.

#### Scenario: User wants to leave the edit screen
- **WHEN** the user is on the LED product create or edit page
- **THEN** the system SHALL display a visible back action near the top of the page

#### Scenario: User clicks the back action
- **WHEN** the user activates the back action from the LED product create or edit screen
- **THEN** the system SHALL navigate the user to the LED product list route

### Requirement: LED product create/edit screens show local navigation context
The system SHALL show lightweight navigation context near the top of the LED product create and edit pages so users can understand which resource flow they are in.

#### Scenario: User opens the create screen
- **WHEN** the user opens the LED product create page
- **THEN** the system SHALL display page context indicating the user is creating a product within the LED product resource

#### Scenario: User opens the edit screen
- **WHEN** the user opens an LED product edit page
- **THEN** the system SHALL display page context indicating the user is editing a product within the LED product resource
