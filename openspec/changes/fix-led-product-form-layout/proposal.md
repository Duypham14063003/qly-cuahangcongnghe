## Why

The LED product edit screen currently renders every input as a narrow fixed-width field inside a single vertical `SimpleForm`, which leaves most of the desktop canvas empty and makes the page look visually broken. This needs to be corrected now because the `led-products` resource is a core configuration surface that users rely on to define module dimensions and pricing for downstream quote workflows.

## What Changes

- Replace the current fixed-width single-column product form presentation with a responsive layout that uses the available edit page width more effectively.
- Group LED product fields into a clearer desktop-friendly structure while preserving one-column behavior on smaller screens.
- Keep the existing field set, data bindings, validation behavior, and save flow unchanged; this change is limited to presentation and form layout behavior.

## Capabilities

### New Capabilities
- `led-product-form-layout`: Provide a responsive edit/create layout for LED product configuration fields so the form no longer appears broken on wide screens.

### Modified Capabilities
- None.

## Impact

- Affected code: `src/resources/led-products/index.tsx` and any local styling helpers used by the LED product form inputs.
- APIs/data: no schema or persistence changes.
- Systems: impacts the `led-products` create and edit experience, including how product configuration fields are arranged and sized across viewport widths.
