## Why

The current LED quote create screen mixes customer information, technical inputs, editable formulas, and generated outputs into a single flow. Users want a simpler Excel-like process that mirrors how they already calculate LED configurations in three fixed steps.

## What Changes

- Replace the flexible formula-editing experience on the LED quote create page with a three-step guided wizard.
- Add a Step 1 survey-size section where users enter only the initial height and the width is derived automatically using a fixed 16:9 ratio (`width = height * 1.77`).
- Add a Step 2 module-selection section that reads LED product configuration from the existing `led-products` resource and auto-fills module size and pixel density.
- Add a Step 3 read-only results section that shows completed technical metrics derived from Steps 1 and 2.
- Standardize wizard calculations to match the business rules confirmed during exploration:
  - module columns and rows use round-up division
  - display width and height are based on module dimensions multiplied by module counts
  - inch size uses nearest-integer rounding
  - module power supply count uses `floor(totalModules / 8)`
  - signal card count uses `floor(totalModules / 10)`
- Remove the formula override panel from the primary quote creation flow.

## Capabilities

### New Capabilities
- `three-step-led-quote-editor`: A guided LED quote editor that structures technical quote configuration into three fixed steps with deterministic calculations.

### Modified Capabilities

## Impact

- Affected code: `src/resources/led-quotes/index.tsx`, `src/utils/led-sheet.ts`, `src/utils/led-calculator.ts`, and `src/types/index.ts`.
- Affected systems: LED quote creation flow, quote metric calculation flow, and generated quote preview behavior.
- Dependencies: reuses the existing `led-products`, customer selection, quote persistence, and preview pipeline without requiring a storage schema change.
