## 1. Seed lifecycle persistence

- [x] 1.1 Add local metadata storage for demo seed initialization state in the Dexie database
- [x] 1.2 Update seed initialization logic to use the persistent marker instead of `ledProducts.count() === 0`
- [x] 1.3 Ensure existing populated browsers receive the marker without duplicating demo rows

## 2. Delete behavior protection

- [ ] 2.1 Verify deleting all LED products does not cause demo products to reappear on the next list/load
- [ ] 2.2 Verify a brand-new database still receives the expected demo products, customers, inventory items, quotes, and orders

## 3. Regression verification

- [ ] 3.1 Verify create, list, edit, and delete flows still work for `led-products` after the seed lifecycle change
- [ ] 3.2 Verify other resources continue loading normally through the shared data provider
