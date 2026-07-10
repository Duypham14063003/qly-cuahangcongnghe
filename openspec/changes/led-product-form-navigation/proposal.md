## Why

The LED product create and edit screens currently drop users directly into a large custom form without any clear back action or page-level navigation context. This is increasingly confusing now that the form is more customized and visually separated from the default React Admin chrome, so users need an explicit way to return to the product list and understand where they are.

## What Changes

- Add explicit page-level navigation controls to the LED product create and edit screens.
- Introduce a visible back action that returns users to the LED product list.
- Add lightweight navigation context near the top of the page so users can orient themselves within the `led-products` flow.
- Keep form fields, save behavior, and import flow unchanged outside the added navigation/header elements.

## Capabilities

### New Capabilities
- `led-product-form-navigation`: Provide visible navigation context and a back action on LED product create/edit screens.

### Modified Capabilities
- None.

## Impact

- Affected code: `src/resources/led-products/index.tsx` and any local helper components used to render the create/edit page header.
- APIs/data: no data model or persistence changes.
- Systems: impacts only the `led-products` create/edit user experience and page navigation affordances.
