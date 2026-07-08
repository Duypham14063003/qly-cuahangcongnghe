import { DataProvider } from "react-admin";

import { db } from "./db";
import { ensureSeedData } from "./seed";

const resourceMap = {
  "led-quotes": db.ledQuotes,
  "led-products": db.ledProducts,
  "inventory-items": db.inventoryItems,
  customers: db.customers,
  orders: db.orders,
} as const;

type ResourceName = keyof typeof resourceMap;

async function getTable(resource: string) {
  await ensureSeedData();
  const table = resourceMap[resource as ResourceName];
  if (!table) {
    throw new Error(`Unknown resource: ${resource}`);
  }
  return table;
}

function applySort<T>(rows: T[], field?: string, order?: "ASC" | "DESC") {
  if (!field) {
    return rows;
  }
  return [...rows].sort((left: any, right: any) => {
    const a = left[field];
    const b = right[field];
    if (a === b) {
      return 0;
    }
    const result = a > b ? 1 : -1;
    return order === "DESC" ? -result : result;
  });
}

export const dataProvider: DataProvider = {
  async getList(resource, params) {
    const table = await getTable(resource);
    const rows = (await table.toArray()) as any[];
    const sorted = applySort<any>(rows, params.sort?.field, params.sort?.order);
    const page = params.pagination?.page ?? 1;
    const perPage = params.pagination?.perPage ?? (sorted.length || 10);
    const start = (page - 1) * perPage;
    return {
      data: sorted.slice(start, start + perPage),
      total: sorted.length,
    } as any;
  },
  async getOne(resource, params) {
    const table = await getTable(resource);
    const record = await table.get(Number(params.id));
    if (!record) {
      throw new Error("Record not found");
    }
    return { data: record } as any;
  },
  async getMany(resource, params) {
    const table = await getTable(resource);
    const items = await table.bulkGet(params.ids.map(Number));
    return { data: items.filter(Boolean) as any[] } as any;
  },
  async getManyReference(resource, params) {
    return dataProvider.getList(resource, params as any);
  },
  async create(resource, params) {
    const table = await getTable(resource);
    const id = await table.add(params.data as any);
    return { data: { ...params.data, id } } as any;
  },
  async update(resource, params) {
    const table = await getTable(resource);
    await table.update(Number(params.id), params.data);
    return { data: { ...params.data, id: params.id } } as any;
  },
  async updateMany(resource, params) {
    const table = await getTable(resource);
    await Promise.all(params.ids.map((id) => table.update(Number(id), params.data)));
    return { data: params.ids } as any;
  },
  async delete(resource, params) {
    const table = await getTable(resource);
    const existing = await table.get(Number(params.id));
    await table.delete(Number(params.id));
    return { data: existing as any };
  },
  async deleteMany(resource, params) {
    const table = await getTable(resource);
    await table.bulkDelete(params.ids.map(Number));
    return { data: params.ids } as any;
  },
};
