import { CalculationInput, CalculationResult, QuoteLineItem } from "../types";

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

export function calculateLedQuote(input: CalculationInput): CalculationResult {
  const { width, height, vatRate, discountAmount, product } = input;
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

  const lineItems: QuoteLineItem[] = [
    {
      label: `Module man hinh LED ${product.name}`,
      unit: "Tam",
      quantity: totalModules,
      unitPrice: product.unitPricePerModule,
      amount: totalModules * product.unitPricePerModule,
      description: product.moduleSpec,
    },
    {
      label: "Bo nguon man hinh LED",
      unit: "Bo",
      quantity: totalPowerSupplies,
      unitPrice: product.unitPricePerPSU,
      amount: totalPowerSupplies * product.unitPricePerPSU,
    },
    {
      label: "Card nhan tin hieu man hinh LED",
      unit: "Bo",
      quantity: totalReceivingCards,
      unitPrice: product.unitPricePerCard,
      amount: totalReceivingCards * product.unitPricePerCard,
    },
    {
      label: "Bo xu ly va day cap",
      unit: "Bo",
      quantity: 1,
      unitPrice: product.processorPrice + product.cablePrice,
      amount: product.processorPrice + product.cablePrice,
    },
    {
      label: "Khung gia do man hinh LED",
      unit: "m2",
      quantity: actualAreaM2,
      unitPrice: product.frameLaborPerM2,
      amount: round2(actualAreaM2 * product.frameLaborPerM2),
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
