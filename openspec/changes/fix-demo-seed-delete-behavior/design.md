## Context

The React Admin demo persists data in IndexedDB through Dexie. Every resource access goes through `getTable()` in `src/data/dataProvider.ts`, which currently calls `ensureSeedData()`. Inside `src/data/seed.ts`, `ensureSeedData()` checks `db.ledProducts.count()`. If the count is zero, it seeds all demo data again.

That implementation conflates two different states:

- First run: the database is new and needs initial demo content.
- User-cleared state: the database exists, but the user intentionally deleted records.

Because both states can present as an empty table, delete operations cannot be stable. This is why LED product rows come back after deletion.

## Goals / Non-Goals

**Goals:**
- Seed demo data automatically on a fresh database.
- Never reseed solely because a business table becomes empty after user actions.
- Keep the current demo dataset and lazy initialization pattern intact where practical.

**Non-Goals:**
- Do not redesign the demo dataset itself.
- Do not introduce remote persistence or server-backed seed coordination.
- Do not preserve deleted demo records; deletion should remain final unless the whole local database is reset.

## Decisions

### 1. Persist an explicit seed initialization marker
- Decision: store a dedicated local marker indicating that demo seed initialization has already been completed.
- Rationale: a persistent marker distinguishes first-run setup from later user edits, which an empty table check cannot do.
- Alternatives considered:
  - Continue using `count() === 0`. Rejected because it recreates deleted data.
  - Infer initialization from multiple tables. Rejected because all tables can still be emptied deliberately and the ambiguity remains.

### 2. Keep seed bootstrap lazy but gate it by the marker
- Decision: keep calling seed initialization from the data access path, but only execute the seed dataset insert when the marker is absent.
- Rationale: this minimizes flow changes and avoids broad app startup rewiring while fixing the incorrect reseed trigger.
- Alternatives considered:
  - Move seeding entirely into app startup. Rejected for this change because it broadens scope without solving the core problem better.

### 3. Version the marker for future seed evolution
- Decision: model the marker so it can represent a seed version rather than a simple boolean, even if the first implementation only uses a single version value.
- Rationale: versioning makes later demo-data migrations or one-time upgrades easier without reintroducing table-count heuristics.
- Alternatives considered:
  - Store a plain boolean. Rejected because it is less extensible and provides weaker upgrade semantics.

## Risks / Trade-offs

- [Existing browsers with an already-seeded DB but no marker] -> Mitigation: on first run after this change, the app should initialize the marker without duplicating existing data.
- [Dexie schema update adds local migration behavior] -> Mitigation: keep the new metadata store isolated and avoid rewriting business records during migration.
- [Future changes to the seed dataset may require upgrade logic] -> Mitigation: capture a versioned marker now so later one-time migrations can be added intentionally.

## Migration Plan

- Add a small metadata store to the Dexie schema for local application flags such as seed initialization version.
- On startup/access after the schema upgrade:
  - if the seed marker is missing and the database is otherwise empty, seed demo data and write the marker;
  - if the seed marker is missing but business data already exists, write the marker without injecting duplicate demo records.

Rollback:
- Remove the metadata gating and revert to the previous seed logic if necessary, recognizing that this would reintroduce the delete regression.

## Open Questions

- None. The intended behavior is clear: demo seed is first-run initialization, not a self-healing dataset after user deletion.
