export type QuoteStatus = "draft" | "final";

export interface LedProduct {
  id: number;
  name: string;
  brand: string;
  origin: string;
  model: string;
  environment: string;
  ledPoint: string;
  moduleWidth: number;
  moduleHeight: number;
  pixelWidthPerModule: number;
  pixelHeightPerModule: number;
  maxModulesPerPSU: number;
  maxModulesPerCard: number;
  unitPricePerModule: number;
  unitPricePerPSU: number;
  unitPricePerCard: number;
  frameLaborPerM2: number;
  frameCostPerM2?: number;
  installationCostPerM2?: number;
  processorPrice: number;
  cablePrice: number;
  status: string;
  moduleSpec: string;
}

export interface Customer {
  id: number;
  name: string;
  company: string;
  phone: string;
  email: string;
  address: string;
  note: string;
}

export interface InventoryItem {
  id: number;
  sku: string;
  name: string;
  category: string;
  unit: string;
  unitPrice: number;
  note: string;
  status: string;
}

export interface Order {
  id: number;
  code: string;
  quoteId: number;
  customerId: number;
  status: string;
  totalAmount: number;
}

export interface AppMeta {
  key: string;
  value: string;
}

export interface QuoteLineItem {
  label: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  description?: string;
}

export type SheetDataValue = string | number | null;
export type SheetData = SheetDataValue[][];

export interface SheetCellStyle {
  backgroundColor?: string;
  color?: string;
  fontWeight?: number;
}

export type SheetStyleMap = Record<string, SheetCellStyle>;

export interface LedQuote {
  id: number;
  code: string;
  quoteDate: string;
  customerId?: number;
  customerName: string;
  projectName?: string;
  contactName: string;
  company: string;
  ledProductId: number;
  environment?: string;
  marginRate?: number;
  vatRate: number;
  discountAmount: number;
  requestedWidth: number;
  requestedHeight: number;
  actualWidth: number;
  actualHeight: number;
  actualAreaM2: number;
  moduleCols: number;
  moduleRows: number;
  totalModules: number;
  totalPowerSupplies: number;
  totalReceivingCards: number;
  resolutionWidth: number;
  resolutionHeight: number;
  totalPixels: number;
  diagonalInches: number;
  subtotal: number;
  beforeTax: number;
  vatAmount: number;
  grandTotal: number;
  note: string;
  status: QuoteStatus;
  lineItems: QuoteLineItem[];
  sheetData?: SheetData;
  sheetStyles?: SheetStyleMap;
}

export interface CalculationInput {
  width: number;
  height: number;
  marginRate: number;
  vatRate: number;
  discountAmount: number;
  product: LedProduct;
}

export interface CalculationResult {
  actualWidth: number;
  actualHeight: number;
  actualAreaM2: number;
  moduleCols: number;
  moduleRows: number;
  totalModules: number;
  totalPowerSupplies: number;
  totalReceivingCards: number;
  resolutionWidth: number;
  resolutionHeight: number;
  totalPixels: number;
  diagonalInches: number;
  subtotal: number;
  beforeTax: number;
  vatAmount: number;
  grandTotal: number;
  lineItems: QuoteLineItem[];
}

export interface SheetMetrics {
  requestedWidth: number;
  requestedHeight: number;
  actualWidth: number;
  actualHeight: number;
  actualAreaM2: number;
  moduleCols: number;
  moduleRows: number;
  totalModules: number;
  totalPowerSupplies: number;
  totalReceivingCards: number;
  resolutionWidth: number;
  resolutionHeight: number;
  totalPixels: number;
  diagonalInches: number;
}

export type SheetMetricKey = keyof SheetMetrics;

export interface LedQuoteFormInputs {
  requestedWidth: number;
  requestedHeight: number;
  moduleColsInput: number;
  moduleRowsInput: number;
  moduleWidth: number;
  moduleHeight: number;
  pixelWidthPerModule: number;
  pixelHeightPerModule: number;
  maxModulesPerPSU: number;
  maxModulesPerCard: number;
}

export type FormulaOverrides = Partial<Record<SheetMetricKey, string>>;

export interface LedQuoteFormState {
  requestedWidth: number;
  requestedHeight: number;
}
