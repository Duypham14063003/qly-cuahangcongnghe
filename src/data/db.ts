import Dexie, { Table } from "dexie";

import { Customer, InventoryItem, LedProduct, LedQuote, Order } from "../types";

export class LedscreenDemoDb extends Dexie {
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
  }
}

export const db = new LedscreenDemoDb();
