import Dexie, { Table } from "dexie";

import { populateDemoData } from "./demoSeed";
import { DEMO_SEED_META_KEY, DEMO_SEED_VERSION } from "./seedMeta";
import { AppMeta, Customer, InventoryItem, LedProduct, LedQuote, Order } from "../types";

export class LedscreenDemoDb extends Dexie {
  appMeta!: Table<AppMeta, string>;
  ledQuotes!: Table<LedQuote, number>;
  ledProducts!: Table<LedProduct, number>;
  inventoryItems!: Table<InventoryItem, number>;
  customers!: Table<Customer, number>;
  orders!: Table<Order, number>;

  constructor() {
    super("ledscreen-demo-db");
    this.version(1).stores({
      ledQuotes: "++id, code, quoteDate, customerName, ledProductId, status",
      ledProducts: "++id, name, environment, status",
      inventoryItems: "++id, sku, category, status",
      customers: "++id, name, company, phone",
      orders: "++id, code, status",
    });
    this.version(2).stores({
      appMeta: "&key",
      ledQuotes: "++id, code, quoteDate, customerName, ledProductId, status",
      ledProducts: "++id, name, environment, status",
      inventoryItems: "++id, sku, category, status",
      customers: "++id, name, company, phone",
      orders: "++id, code, status",
    }).upgrade((tx) => {
      return tx.table("appMeta").put({
        key: DEMO_SEED_META_KEY,
        value: DEMO_SEED_VERSION,
      });
    });
    this.on("populate", (tx) => {
      return populateDemoData({
        appMeta: tx.table("appMeta"),
        customers: tx.table("customers"),
        inventoryItems: tx.table("inventoryItems"),
        ledProducts: tx.table("ledProducts"),
        ledQuotes: tx.table("ledQuotes"),
        orders: tx.table("orders"),
      });
    });
  }
}

export const db = new LedscreenDemoDb();
