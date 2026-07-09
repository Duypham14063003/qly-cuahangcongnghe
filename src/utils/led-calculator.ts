import { CalculationInput, CalculationResult, LedProduct, QuoteLineItem, SheetMetrics } from "../types";

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

function sellPriceFromCost(cost: number, marginRate: number) {
  const safeMargin = Math.min(Math.max(marginRate, 0), 99);
  if (safeMargin === 0) {
    return cost;
  }
  return round2(cost / (1 - safeMargin / 100));
}

function getFrameCostPerM2(product: LedProduct) {
  if (typeof product.frameCostPerM2 === "number") {
    return product.frameCostPerM2;
  }
  return round2(product.frameLaborPerM2 * 0.6);
}

function getInstallationCostPerM2(product: LedProduct) {
  if (typeof product.installationCostPerM2 === "number") {
    return product.installationCostPerM2;
  }
  return round2(product.frameLaborPerM2 * 0.4);
}

export function deriveSurveyWidthFromHeight(height: number) {
  return Math.round(Math.max(0, height) * 1.77);
}

export function calculateThreeStepWizardMetrics({
  surveyHeight,
  product,
}: {
  surveyHeight: number;
  product: LedProduct;
}): SheetMetrics {
  const requestedHeight = Math.max(0, surveyHeight);
  const requestedWidth = deriveSurveyWidthFromHeight(requestedHeight);
  const moduleCols = Math.ceil(requestedWidth / product.moduleWidth);
  const moduleRows = Math.ceil(requestedHeight / product.moduleHeight);
  const totalModules = moduleCols * moduleRows;
  const actualWidth = moduleCols * product.moduleWidth;
  const actualHeight = moduleRows * product.moduleHeight;
  const actualAreaM2 = round2((actualWidth * actualHeight) / 1_000_000);
  const resolutionWidth = moduleCols * product.pixelWidthPerModule;
  const resolutionHeight = moduleRows * product.pixelHeightPerModule;
  const totalPixels = resolutionWidth * resolutionHeight;
  const diagonalInches = Math.round(
    Math.sqrt(actualWidth * actualWidth + actualHeight * actualHeight) / 25.4,
  );
  const totalPowerSupplies = Math.floor(totalModules / 8);
  const totalReceivingCards = Math.floor(totalModules / 10);

  return {
    requestedWidth,
    requestedHeight,
    actualWidth,
    actualHeight,
    actualAreaM2,
    moduleCols,
    moduleRows,
    totalModules,
    totalPowerSupplies,
    totalReceivingCards,
    resolutionWidth,
    resolutionHeight,
    totalPixels,
    diagonalInches,
  };
}

export function calculateLedQuote(input: CalculationInput): CalculationResult {
  const { width, height, marginRate, vatRate, discountAmount, product } = input;
  const moduleCols = Math.ceil(width / product.moduleWidth);
  const moduleRows = Math.ceil(height / product.moduleHeight);
  const totalModules = moduleCols * moduleRows;
  const actualWidth = moduleCols * product.moduleWidth;
  const actualHeight = moduleRows * product.moduleHeight;
  const actualAreaM2 = round2((actualWidth * actualHeight) / 1_000_000);
  const resolutionWidth = moduleCols * product.pixelWidthPerModule;
  const resolutionHeight = moduleRows * product.pixelHeightPerModule;
  const totalPixels = resolutionWidth * resolutionHeight;
  const diagonalInches = round2(
    Math.sqrt(actualWidth * actualWidth + actualHeight * actualHeight) / 25.4,
  );
  const totalPowerSupplies = Math.ceil(totalModules / product.maxModulesPerPSU);
  const totalReceivingCards = Math.ceil(totalModules / product.maxModulesPerCard);
  const frameCostPerM2 = getFrameCostPerM2(product);
  const installationCostPerM2 = getInstallationCostPerM2(product);

  const lineItems: QuoteLineItem[] = [
    {
      label: `Module man hinh LED ${product.name}`,
      unit: "Tam",
      quantity: totalModules,
      unitPrice: sellPriceFromCost(product.unitPricePerModule, marginRate),
      amount: totalModules * sellPriceFromCost(product.unitPricePerModule, marginRate),
      description: product.moduleSpec,
    },
    {
      label: "Bo nguon man hinh LED",
      unit: "Bo",
      quantity: totalPowerSupplies,
      unitPrice: sellPriceFromCost(product.unitPricePerPSU, marginRate),
      amount: totalPowerSupplies * sellPriceFromCost(product.unitPricePerPSU, marginRate),
    },
    {
      label: "Card nhan tin hieu man hinh LED",
      unit: "Bo",
      quantity: totalReceivingCards,
      unitPrice: sellPriceFromCost(product.unitPricePerCard, marginRate),
      amount: totalReceivingCards * sellPriceFromCost(product.unitPricePerCard, marginRate),
    },
    {
      label: "Bo xu ly hinh anh va day cap",
      unit: "Bo",
      quantity: 1,
      unitPrice: sellPriceFromCost(product.processorPrice + product.cablePrice, marginRate),
      amount: sellPriceFromCost(product.processorPrice + product.cablePrice, marginRate),
    },
    {
      label: "Khung sat man hinh LED",
      unit: "m2",
      quantity: actualAreaM2,
      unitPrice: sellPriceFromCost(frameCostPerM2, marginRate),
      amount: round2(actualAreaM2 * sellPriceFromCost(frameCostPerM2, marginRate)),
    },
    {
      label: "Chi phi thi cong lap dat",
      unit: "m2",
      quantity: actualAreaM2,
      unitPrice: sellPriceFromCost(installationCostPerM2, marginRate),
      amount: round2(actualAreaM2 * sellPriceFromCost(installationCostPerM2, marginRate)),
    },
  ];

  const subtotal = lineItems.reduce((sum, item) => sum + item.amount, 0);
  const beforeTax = Math.max(0, subtotal - discountAmount);
  const vatAmount = round2(beforeTax * (vatRate / 100));
  const grandTotal = beforeTax + vatAmount;

  return {
    actualWidth,
    actualHeight,
    actualAreaM2,
    moduleCols,
    moduleRows,
    totalModules,
    totalPowerSupplies,
    totalReceivingCards,
    resolutionWidth,
    resolutionHeight,
    totalPixels,
    diagonalInches,
    subtotal,
    beforeTax,
    vatAmount,
    grandTotal,
    lineItems,
  };
}

export function buildQuoteFromSheetMetrics({
  metrics,
  product,
  marginRate,
  vatRate,
  discountAmount,
}: {
  metrics: SheetMetrics;
  product: LedProduct;
  marginRate: number;
  vatRate: number;
  discountAmount: number;
}): CalculationResult {
  const frameCostPerM2 = getFrameCostPerM2(product);
  const installationCostPerM2 = getInstallationCostPerM2(product);

  const lineItems: QuoteLineItem[] = [
    {
      label: `Module màn hình LED ${product.name}`,
      unit: "Tấm",
      quantity: metrics.totalModules,
      unitPrice: sellPriceFromCost(product.unitPricePerModule, marginRate),
      amount: metrics.totalModules * sellPriceFromCost(product.unitPricePerModule, marginRate),
      description: product.moduleSpec,
    },
    {
      label: "Bộ nguồn màn hình LED",
      unit: "Bộ",
      quantity: metrics.totalPowerSupplies,
      unitPrice: sellPriceFromCost(product.unitPricePerPSU, marginRate),
      amount: metrics.totalPowerSupplies * sellPriceFromCost(product.unitPricePerPSU, marginRate),
    },
    {
      label: "Card nhận tín hiệu màn hình LED",
      unit: "Bộ",
      quantity: metrics.totalReceivingCards,
      unitPrice: sellPriceFromCost(product.unitPricePerCard, marginRate),
      amount: metrics.totalReceivingCards * sellPriceFromCost(product.unitPricePerCard, marginRate),
    },
    {
      label: "Bộ xử lý hình ảnh và dây cáp",
      unit: "Bộ",
      quantity: 1,
      unitPrice: sellPriceFromCost(product.processorPrice + product.cablePrice, marginRate),
      amount: sellPriceFromCost(product.processorPrice + product.cablePrice, marginRate),
    },
    {
      label: "Khung sắt màn hình LED",
      unit: "m2",
      quantity: metrics.actualAreaM2,
      unitPrice: sellPriceFromCost(frameCostPerM2, marginRate),
      amount: round2(metrics.actualAreaM2 * sellPriceFromCost(frameCostPerM2, marginRate)),
    },
    {
      label: "Chi phí thi công lắp đặt",
      unit: "m2",
      quantity: metrics.actualAreaM2,
      unitPrice: sellPriceFromCost(installationCostPerM2, marginRate),
      amount: round2(metrics.actualAreaM2 * sellPriceFromCost(installationCostPerM2, marginRate)),
    },
  ];

  const subtotal = lineItems.reduce((sum, item) => sum + item.amount, 0);
  const beforeTax = Math.max(0, subtotal - discountAmount);
  const vatAmount = round2(beforeTax * (vatRate / 100));
  const grandTotal = beforeTax + vatAmount;

  return {
    actualWidth: metrics.actualWidth,
    actualHeight: metrics.actualHeight,
    actualAreaM2: metrics.actualAreaM2,
    moduleCols: metrics.moduleCols,
    moduleRows: metrics.moduleRows,
    totalModules: metrics.totalModules,
    totalPowerSupplies: metrics.totalPowerSupplies,
    totalReceivingCards: metrics.totalReceivingCards,
    resolutionWidth: metrics.resolutionWidth,
    resolutionHeight: metrics.resolutionHeight,
    totalPixels: metrics.totalPixels,
    diagonalInches: metrics.diagonalInches,
    subtotal,
    beforeTax,
    vatAmount,
    grandTotal,
    lineItems,
  };
}
