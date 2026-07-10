## ADDED Requirements

### Requirement: Demo seed initialization runs only for uninitialized local databases
The system SHALL apply demo seed data automatically only when the local database has not yet been initialized for demo content.

#### Scenario: Fresh local database receives demo data
- **WHEN** the user opens the app with a brand-new local database
- **THEN** the system SHALL insert the default demo dataset
- **AND** the system SHALL persist that demo seed initialization has been completed

#### Scenario: Existing initialized database loads data
- **WHEN** the user opens the app with a local database that has already completed demo seed initialization
- **THEN** the system SHALL NOT reinsert demo seed records during normal resource access

### Requirement: Empty business tables do not trigger demo reseeding
The system SHALL NOT use an empty `led-products` table by itself as a reason to regenerate demo records.

#### Scenario: User deletes all LED products
- **WHEN** the user deletes all records from the `led-products` resource
- **THEN** subsequent reads of the `led-products` resource SHALL return the empty result
- **AND** the system SHALL NOT recreate demo LED products automatically

#### Scenario: User deletes the final demo product and revisits the list
- **WHEN** the last remaining demo LED product has been deleted
- **THEN** revisiting the LED product list SHALL keep the list empty until the user creates or imports data

### Requirement: Existing populated databases are adopted without duplicate seed insertion
The system SHALL support browsers that already contain demo or user data before the seed lifecycle marker exists.

#### Scenario: Existing populated database upgrades to the new seed lifecycle
- **WHEN** the app runs in a browser that already has local data but no seed lifecycle marker yet
- **THEN** the system SHALL record the seed lifecycle marker
- **AND** the system SHALL NOT insert duplicate demo data into existing tables
