## Why

The LED product form still shows English action labels such as `SAVE` and `DELETE`, which breaks the otherwise Vietnamese demo flow and makes the interface feel unfinished. This should be corrected now because the remaining English labels are highly visible in create/edit screens and distract from the intended localized experience.

## What Changes

- Replace remaining English primary action labels on the LED product form with Vietnamese equivalents.
- Ensure the save action on LED product create/edit screens displays `LƯU`, and the delete action on LED product edit screens displays `XÓA`.
- Keep the existing action behavior, permissions, and data flow unchanged; this is a presentation/localization adjustment only.

## Capabilities

### New Capabilities
- `led-product-vietnamese-actions`: Show Vietnamese labels for the main save/delete actions on the LED product form screens.

### Modified Capabilities
- None.

## Impact

- Affected code: LED product create/edit UI configuration and any local translation or action-label overrides used by React Admin.
- APIs/data: no schema or persistence changes.
- Systems: impacts only the visible action labels in the `led-products` create/edit experience.
