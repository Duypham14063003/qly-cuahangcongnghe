import { db } from "./db";

let ensureSeedPromise: Promise<void> | null = null;

export async function ensureSeedData() {
  if (!ensureSeedPromise) {
    ensureSeedPromise = Promise.resolve(db.open())
      .then(() => undefined)
      .finally(() => {
        ensureSeedPromise = null;
      });
  }

  await ensureSeedPromise;
}
