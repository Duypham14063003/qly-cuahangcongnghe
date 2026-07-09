## 1. Setup

- [ ] 1.1 Add a new form-based LED quote editor component or page in `src/resources/led-quotes/index.tsx`
- [ ] 1.2 Keep the existing spreadsheet component available as a reference during migration

## 2. Data and formula model

- [ ] 2.1 Define a form state model for LED quote inputs and calculable fields in `src/types/index.ts`
- [ ] 2.2 Add utility functions for evaluating formula-backed calculated fields in `src/utils/led-sheet.ts`
- [ ] 2.3 Preserve the existing quote generation contract so computed results map to the current quote summary and line items

## 3. Form editor UI

- [ ] 3.1 Build form fields for requested dimensions, module dimensions, pixel values, and product configuration
- [ ] 3.2 Add a formula panel for editable calculated fields and show current computed values
- [ ] 3.3 Implement explicit generate action that validates form state and computes quote output

## 4. Integration and validation

- [ ] 4.1 Connect the form editor to the existing quote preview and generation flow
- [ ] 4.2 Ensure validation catches missing or invalid numeric inputs before generating a quote
- [ ] 4.3 Test that the generated quote preview matches expected values for representative LED products
