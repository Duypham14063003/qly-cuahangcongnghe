## Why

The demo app currently reseeds sample data whenever the `ledProducts` table becomes empty. This makes delete behavior incorrect in real use: after a user removes all LED products, the next resource read silently restores the demo records. Users experience this as "xóa xong dữ liệu tự sinh lại".

The current trigger is not a reliable signal for first-run initialization. An empty table can mean either a brand-new database or a deliberate user action. The app needs a persistent way to distinguish those cases so demo data appears for a fresh install only once.

## What Changes

- Change demo data bootstrapping so it runs once for a fresh database instead of running whenever a resource table is empty.
- Introduce a persistent seed lifecycle marker that records whether the demo seed has already been applied.
- Preserve current first-run demo data creation for LED products, customers, inventory, quotes, and orders.
- Prevent deleted demo products from reappearing after users remove them from the UI.

## Capabilities

### New Capabilities
- `demo-seed-lifecycle`: Persist whether demo seed data has already been initialized for the local database.

### Modified Capabilities
- `demo-data-bootstrap`: Use the persistent seed lifecycle marker instead of checking whether `ledProducts` is empty.

## Impact

- Affected code: `src/data/db.ts`, `src/data/seed.ts`, `src/data/dataProvider.ts`, and any local helpers needed for seed metadata.
- Data model: local Dexie schema changes to store seed initialization state.
- User impact: demo data continues to appear on a fresh database, but deleted demo records no longer regenerate automatically.
