import { DEMO_SEED_META_KEY, DEMO_SEED_VERSION } from "./seedMeta";
import { Customer, InventoryItem, LedProduct, Order } from "../types";
import { generateOrderCode, generateQuoteCode } from "../utils/ids";
import { calculateLedQuote } from "../utils/led-calculator";
import { createLedSheetData, DEFAULT_SHEET_STYLES } from "../utils/led-sheet";

const ledProducts: Omit<LedProduct, "id">[] = [
  {
    name: "P3 Indoor",
    brand: "Qiangli",
    origin: "China",
    model: "Q3-H",
    environment: "Trong nhà",
    ledPoint: "P3.076",
    moduleWidth: 320,
    moduleHeight: 160,
    pixelWidthPerModule: 104,
    pixelHeightPerModule: 52,
    maxModulesPerPSU: 8,
    maxModulesPerCard: 15,
    unitPricePerModule: 450000,
    unitPricePerPSU: 320000,
    unitPricePerCard: 1250000,
    frameLaborPerM2: 850000,
    frameCostPerM2: 500000,
    installationCostPerM2: 350000,
    processorPrice: 4500000,
    cablePrice: 1200000,
    status: "active",
    moduleSpec:
      "Module màn hình LED trong nhà, kích thước 320x160 mm, độ phân giải 104x52 dots.",
  },
  {
    name: "P2.5 Indoor",
    brand: "Nationstar",
    origin: "China",
    model: "P2.5 Pro",
    environment: "Trong nhà",
    ledPoint: "P2.5",
    moduleWidth: 320,
    moduleHeight: 160,
    pixelWidthPerModule: 128,
    pixelHeightPerModule: 64,
    maxModulesPerPSU: 6,
    maxModulesPerCard: 12,
    unitPricePerModule: 620000,
    unitPricePerPSU: 320000,
    unitPricePerCard: 1250000,
    frameLaborPerM2: 900000,
    frameCostPerM2: 540000,
    installationCostPerM2: 360000,
    processorPrice: 5200000,
    cablePrice: 1500000,
    status: "active",
    moduleSpec: "Module màn hình LED P2.5 trong nhà, độ nét cao cho showroom và sân khấu.",
  },
  {
    name: "P4 Outdoor",
    brand: "Qiangli",
    origin: "China",
    model: "P4 Outdoor",
    environment: "Ngoài trời",
    ledPoint: "P4",
    moduleWidth: 320,
    moduleHeight: 160,
    pixelWidthPerModule: 80,
    pixelHeightPerModule: 40,
    maxModulesPerPSU: 8,
    maxModulesPerCard: 16,
    unitPricePerModule: 520000,
    unitPricePerPSU: 350000,
    unitPricePerCard: 1450000,
    frameLaborPerM2: 1100000,
    frameCostPerM2: 650000,
    installationCostPerM2: 450000,
    processorPrice: 5800000,
    cablePrice: 1800000,
    status: "active",
    moduleSpec: "Module ngoài trời độ sáng cao, phù hợp mặt tiền cửa hàng và biển quảng cáo.",
  },
];

const customers: Omit<Customer, "id">[] = [
  {
    name: "Tran Thien Tin",
    company: "Khách lẻ",
    phone: "0901234567",
    email: "thientin@example.com",
    address: "04 Chu Văn An, Phường Bình Thạnh, TP.HCM",
    note: "",
  },
  {
    name: "Cong ty TNHH Thuong Mai Cong Nghe Mien Nam",
    company: "Cong ty TNHH Thuong Mai Cong Nghe Mien Nam",
    phone: "02812345678",
    email: "sales@congnghemiennam.vn",
    address: "315/175/652, TPHCM",
    note: "Khách hàng seed cho demo",
  },
];

const inventoryItems: Omit<InventoryItem, "id">[] = [
  {
    sku: "MOD-P3",
    name: "Module P3 Indoor",
    category: "module",
    unit: "Tam",
    unitPrice: 450000,
    note: "",
    status: "active",
  },
  {
    sku: "PSU-200W",
    name: "Nguồn 200W",
    category: "power",
    unit: "Bo",
    unitPrice: 320000,
    note: "",
    status: "active",
  },
  {
    sku: "CARD-REC",
    name: "Card nhận tín hiệu",
    category: "card",
    unit: "Bo",
    unitPrice: 1250000,
    note: "",
    status: "active",
  },
];

type AppMetaTable = {
  put(record: { key: string; value: string }): Promise<unknown>;
};

type TableWithBulkAdd<T> = {
  bulkAdd(records: T[]): Promise<unknown>;
  toArray(): Promise<T[]>;
  get(id: number): Promise<T | undefined>;
};

type LedQuoteTable = {
  add(record: Record<string, unknown>): Promise<unknown>;
  get(id: number): Promise<{ grandTotal: number } | undefined>;
};

type SeedTarget = {
  appMeta?: AppMetaTable;
  customers: TableWithBulkAdd<Customer>;
  inventoryItems: TableWithBulkAdd<InventoryItem>;
  ledProducts: TableWithBulkAdd<LedProduct>;
  ledQuotes: LedQuoteTable;
  orders: TableWithBulkAdd<Order>;
};

export async function populateDemoData(target: SeedTarget) {
  await target.ledProducts.bulkAdd(ledProducts as LedProduct[]);
  await target.customers.bulkAdd(customers as Customer[]);
  await target.inventoryItems.bulkAdd(inventoryItems as InventoryItem[]);

  const createdProducts = await target.ledProducts.toArray();
  const baseProduct = createdProducts[0];
  const sheetData = createLedSheetData(baseProduct, 2655, 1500);
  const calculation = calculateLedQuote({
    width: 2655,
    height: 1500,
    marginRate: 30,
    vatRate: 10,
    discountAmount: 0,
    product: baseProduct,
  });

  await target.ledQuotes.add({
    id: 1,
    code: generateQuoteCode(),
    quoteDate: new Date().toISOString().slice(0, 10),
    customerId: 1,
    customerName: customers[0].name,
    projectName: "Showroom demo LED",
    contactName: customers[0].name,
    company: customers[1].company,
    ledProductId: baseProduct.id,
    environment: baseProduct.environment,
    marginRate: 30,
    vatRate: 10,
    discountAmount: 0,
    requestedWidth: 2655,
    requestedHeight: 1500,
    actualWidth: calculation.actualWidth,
    actualHeight: calculation.actualHeight,
    actualAreaM2: calculation.actualAreaM2,
    moduleCols: calculation.moduleCols,
    moduleRows: calculation.moduleRows,
    totalModules: calculation.totalModules,
    totalPowerSupplies: calculation.totalPowerSupplies,
    totalReceivingCards: calculation.totalReceivingCards,
    resolutionWidth: calculation.resolutionWidth,
    resolutionHeight: calculation.resolutionHeight,
    totalPixels: calculation.totalPixels,
    diagonalInches: calculation.diagonalInches,
    subtotal: calculation.subtotal,
    beforeTax: calculation.beforeTax,
    vatAmount: calculation.vatAmount,
    grandTotal: calculation.grandTotal,
    note: "Bảo hành 24 tháng. Thi công trong 5-7 ngày.",
    status: "draft",
    lineItems: calculation.lineItems,
    sheetData,
    sheetStyles: DEFAULT_SHEET_STYLES,
  });

  const orders: Omit<Order, "id">[] = [
    {
      code: generateOrderCode(),
      quoteId: 1,
      customerId: 1,
      status: "Đang xử lý",
      totalAmount: 0,
    },
  ];

  const firstQuote = await target.ledQuotes.get(1);
  if (firstQuote) {
    orders[0].totalAmount = firstQuote.grandTotal;
  }

  await target.orders.bulkAdd(orders as Order[]);

  if (target.appMeta) {
    await target.appMeta.put({
      key: DEMO_SEED_META_KEY,
      value: DEMO_SEED_VERSION,
    });
  }
}
