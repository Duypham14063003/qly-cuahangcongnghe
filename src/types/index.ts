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

export interface QuoteLineItem {
  label: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  description?: string;
}

export interface LedQuote {
  id: number;
  code: string;
  quoteDate: string;
  customerId?: number;
  customerName: string;
  contactName: string;
  company: string;
  ledProductId: number;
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
}

export interface CalculationInput {
  width: number;
  height: number;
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
