## 1. Wizard calculation model

- [ ] 1.1 Replace the current formula-override-driven technical metric evaluation with a wizard-specific calculation path for the three-step flow
- [ ] 1.2 Implement Step 1 ratio logic so survey width derives automatically from survey height using `1.77`
- [ ] 1.3 Implement Step 2 and Step 3 derived calculations using the approved rounding rules for module counts, inches, power supplies, and signal cards

## 2. Quote builder UI

- [ ] 2.1 Restructure the technical section in `src/resources/led-quotes/index.tsx` into the three-step wizard layout
- [ ] 2.2 Populate Step 2 from the existing LED product configuration list and display product-driven module and pixel values
- [ ] 2.3 Render Step 3 as a read-only completed metrics section and remove the editable formula panel from the primary flow

## 3. Integration and persistence

- [ ] 3.1 Connect the wizard-derived metrics to the existing quote preview and quote generation actions
- [ ] 3.2 Ensure create and edit flows can preload and save quotes using the existing `LedQuote` schema without migration
- [ ] 3.3 Update or remove parity messaging that assumes the previous calculation logic is still the source of truth

## 4. Validation

- [ ] 4.1 Validate required Step 1 and Step 2 inputs before generation or save
- [ ] 4.2 Verify representative scenarios against the approved sample math, including `P2 indoor`, rounded inches, and floored `/8` and `/10` component totals
