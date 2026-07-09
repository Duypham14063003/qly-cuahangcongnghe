import Handsontable from "handsontable";

import { FormulaOverrides, LedProduct, LedQuoteFormInputs, SheetData, SheetMetricKey, SheetMetrics, SheetStyleMap } from "../types";

export const LED_SHEET_ROWS = 11;
export const LED_SHEET_COLS = 6;

export const LED_MERGE_CELLS = [
  { row: 0, col: 0, rowspan: 1, colspan: 6 },
  { row: 1, col: 3, rowspan: 2, colspan: 1 },
  { row: 7, col: 0, rowspan: 2, colspan: 1 },
];

export const DEFAULT_SHEET_STYLES: SheetStyleMap = {
  "0:0": { backgroundColor: "#315d1c", color: "#ffffff", fontWeight: 700 },
  "1:0": { backgroundColor: "#4e7fd2" },
  "1:1": { backgroundColor: "#ff3b0d", color: "#ffffff", fontWeight: 700 },
  "1:2": { backgroundColor: "#ff3b0d", color: "#ffffff", fontWeight: 700 },
  "1:3": { backgroundColor: "#fff200", color: "#111111", fontWeight: 700 },
  "1:4": { backgroundColor: "#ff3b0d", color: "#ffffff", fontWeight: 700 },
  "1:5": { backgroundColor: "#ff3b0d", color: "#ffffff", fontWeight: 700 },
  "2:3": { backgroundColor: "#fff200", color: "#111111", fontWeight: 700 },
  "2:4": { backgroundColor: "#bfe0c4", color: "#d32f2f", fontWeight: 700 },
  "2:5": { backgroundColor: "#bfe0c4", color: "#d32f2f", fontWeight: 700 },
  "3:3": { backgroundColor: "#fff200", color: "#111111", fontWeight: 700 },
  "4:3": { backgroundColor: "#fff200", color: "#111111", fontWeight: 700 },
  "5:3": { backgroundColor: "#fff200", color: "#111111", fontWeight: 700 },
  "6:3": { backgroundColor: "#fff200", color: "#111111", fontWeight: 700 },
  "7:0": { backgroundColor: "#fff200", color: "#111111", fontWeight: 700 },
  "7:1": { backgroundColor: "#fff200", color: "#111111", fontWeight: 700 },
  "7:2": { backgroundColor: "#fff200", color: "#111111", fontWeight: 700 },
  "7:3": { backgroundColor: "#c9c9c9", color: "#111111", fontWeight: 700 },
  "8:1": { backgroundColor: "#fff200", color: "#111111", fontWeight: 700 },
  "8:2": { backgroundColor: "#fff200", color: "#111111", fontWeight: 700 },
  "8:3": { backgroundColor: "#c9c9c9", color: "#111111", fontWeight: 700 },
  "9:3": { backgroundColor: "#c9c9c9", color: "#111111", fontWeight: 700 },
  "9:4": { backgroundColor: "#fff200", color: "#d32f2f", fontWeight: 700 },
};

const FORMULA_CELL_KEYS = new Set([
  "2:4",
  "2:5",
  "3:1",
  "3:4",
  "4:2",
  "4:4",
  "4:5",
  "5:4",
  "6:4",
  "7:4",
  "8:4",
  "9:4",
]);

const METRIC_VALIDATION_MAP: Array<{
  field: keyof SheetMetrics;
  row: number;
  col: number;
  label: string;
}> = [
  { field: "requestedWidth", row: 8, col: 1, label: "Chiều rộng khảo sát ban đầu (B9)" },
  { field: "requestedHeight", row: 8, col: 2, label: "Chiều cao khảo sát ban đầu (C9)" },
  { field: "actualWidth", row: 2, col: 4, label: "Kích thước hiển thị chiều rộng (E3)" },
  { field: "actualHeight", row: 2, col: 5, label: "Kích thước hiển thị chiều cao (F3)" },
  { field: "actualAreaM2", row: 3, col: 4, label: "Diện tích thực tế (E4)" },
  { field: "moduleCols", row: 3, col: 1, label: "Số cột module (B4)" },
  { field: "moduleRows", row: 4, col: 2, label: "Số hàng module (C5)" },
  { field: "totalModules", row: 7, col: 4, label: "Tổng số module (E8)" },
  { field: "totalPowerSupplies", row: 8, col: 4, label: "Tổng số nguồn (E9)" },
  { field: "totalReceivingCards", row: 9, col: 4, label: "Tổng số card (E10)" },
  { field: "resolutionWidth", row: 4, col: 4, label: "Độ phân giải rộng (E5)" },
  { field: "resolutionHeight", row: 4, col: 5, label: "Độ phân giải cao (F5)" },
  { field: "totalPixels", row: 5, col: 4, label: "Tổng số pixel (E6)" },
  { field: "diagonalInches", row: 6, col: 4, label: "Số inch màn hình (E7)" },
];

function toNumber(value: unknown) {
  if (typeof value === "number") {
    return value;
  }
  if (typeof value === "string") {
    const normalized = value.replace(/\./g, "").replace(",", ".");
    return Number(normalized);
  }
  return Number(value);
}

export function createLedSheetData(product: LedProduct, requestedWidth: number, requestedHeight: number): SheetData {
  return [
    [`MÀN HÌNH LED ${product.name.toUpperCase()}`, null, null, null, null, null],
    ["", "Chiều Rộng (Wx mm)", "Chiều Cao (Hx mm)", "Kích Thước Hiển Thị", "Chiều Rộng (Wx mm)", "Chiều Cao (Hx mm)"],
    ["Kích thước module", product.moduleWidth, product.moduleHeight, "Kích thước hiển thị", "=B4*B3", "=C5*C3"],
    ["Số cột rộng (W,mm)", "=ROUNDUP(B9/B3,0)", null, "Diện Tích (m2)", "=ROUND((E3*F3)/1000000,2)", null],
    ["Số hàng cao (H,mm)", null, "=ROUNDUP(C9/C3,0)", "Độ Phân Giải (WxH;Px)", "=B4*B6", "=C5*C7"],
    ["Độ phân giải rộng (W,Pixel)", product.pixelWidthPerModule, null, "Tổng Số Pixel", "=E5*F5", null],
    ["Độ phân giải cao (H,Pixel)", null, product.pixelHeightPerModule, "Số Inch ('')", "=ROUND(SQRT(E3^2+F3^2)/25.4,2)", null],
    ["Kích thước khảo sát ban đầu (theo tỉ lệ 16:9)", "Chiều Rộng (Wx mm)", "Chiều Cao (Hx mm)", "Tổng Số Module", "=B4*C5", null],
    ["", requestedWidth, requestedHeight, "Tổng Nguồn Module", "=ROUNDUP(E8/B10,0)", null],
    ["Số module / nguồn", product.maxModulesPerPSU, null, "Tổng Card Module", "=ROUNDUP(E8/B11,0)", null],
    ["Số module / card", product.maxModulesPerCard, null, null, null, null],
  ];
}

export function getDefaultColumnWidths() {
  return [260, 210, 210, 250, 210, 210];
}

export function getDefaultRowHeights() {
  return [58, 52, 52, 50, 50, 50, 50, 54, 58, 54, 54];
}

export function isFormulaDrivenCell(row: number, col: number) {
  return FORMULA_CELL_KEYS.has(`${row}:${col}`);
}

export function isFormulaValue(value: unknown) {
  return typeof value === "string" && value.trim().startsWith("=");
}

export function extractSheetMetrics(hot: Handsontable.Core): SheetMetrics {
  const metrics: SheetMetrics = {
    requestedWidth: toNumber(hot.getDataAtCell(8, 1)),
    requestedHeight: toNumber(hot.getDataAtCell(8, 2)),
    actualWidth: toNumber(hot.getDataAtCell(2, 4)),
    actualHeight: toNumber(hot.getDataAtCell(2, 5)),
    actualAreaM2: toNumber(hot.getDataAtCell(3, 4)),
    moduleCols: toNumber(hot.getDataAtCell(3, 1)),
    moduleRows: toNumber(hot.getDataAtCell(4, 2)),
    totalModules: toNumber(hot.getDataAtCell(7, 4)),
    totalPowerSupplies: toNumber(hot.getDataAtCell(8, 4)),
    totalReceivingCards: toNumber(hot.getDataAtCell(9, 4)),
    resolutionWidth: toNumber(hot.getDataAtCell(4, 4)),
    resolutionHeight: toNumber(hot.getDataAtCell(4, 5)),
    totalPixels: toNumber(hot.getDataAtCell(5, 4)),
    diagonalInches: toNumber(hot.getDataAtCell(6, 4)),
  };

  return metrics;
}

export function validateSheetMetrics(metrics: SheetMetrics) {
  return METRIC_VALIDATION_MAP.filter(({ field }) => {
    const value = metrics[field];
    return !Number.isFinite(value) || value <= 0;
  }).map(({ label, row, col }) => ({
    label,
    row,
    col,
  }));
}

export function evaluateFormulaField(formula: string, inputs: Record<string, number>) {
  if (!formula || !formula.trim()) {
    return NaN;
  }

  const expression = formula.trim().replace(/^=/, "");
  const safeExpression = expression.replace(/([A-Za-z_][A-Za-z0-9_]*)/g, (match) => {
    if (Object.prototype.hasOwnProperty.call(inputs, match)) {
      return `inputs.${match}`;
    }
    return match;
  });

  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function("inputs", `return ${safeExpression};`);
    return Number(fn(inputs));
  } catch {
    return NaN;
  }
}

export function evaluateFormState(formInputs: LedQuoteFormInputs, formulaOverrides: FormulaOverrides) {
  const results: Record<SheetMetricKey, number> = {
    requestedWidth: formInputs.requestedWidth,
    requestedHeight: formInputs.requestedHeight,
    actualWidth: 0,
    actualHeight: 0,
    actualAreaM2: 0,
    moduleCols: 0,
    moduleRows: 0,
    totalModules: 0,
    totalPowerSupplies: 0,
    totalReceivingCards: 0,
    resolutionWidth: 0,
    resolutionHeight: 0,
    totalPixels: 0,
    diagonalInches: 0,
  };

  const formulaKeys: SheetMetricKey[] = [
    "actualWidth",
    "actualHeight",
    "actualAreaM2",
    "moduleCols",
    "moduleRows",
    "totalModules",
    "totalPowerSupplies",
    "totalReceivingCards",
    "resolutionWidth",
    "resolutionHeight",
    "totalPixels",
    "diagonalInches",
  ];

  const inputs = {
    ...results,
    ...formInputs,
  } as Record<string, number>;

  formulaKeys.forEach((key) => {
    const formula = formulaOverrides[key] ?? defaultFormulaForMetric(key);
    results[key] = evaluateFormulaField(formula, inputs);
    inputs[key] = results[key];
  });

  return results;
}

function defaultFormulaForMetric(key: SheetMetricKey) {
  switch (key) {
    case "actualWidth":
      return "moduleCols * moduleWidth";
    case "actualHeight":
      return "moduleRows * moduleHeight";
    case "actualAreaM2":
      return "(actualWidth * actualHeight) / 1000000";
    case "moduleCols":
      return "moduleColsInput > 0 ? moduleColsInput : Math.ceil(requestedWidth / moduleWidth)";
    case "moduleRows":
      return "moduleRowsInput > 0 ? moduleRowsInput : Math.ceil(requestedHeight / moduleHeight)";
    case "totalModules":
      return "moduleCols * moduleRows";
    case "totalPowerSupplies":
      return "Math.ceil(totalModules / maxModulesPerPSU)";
    case "totalReceivingCards":
      return "Math.ceil(totalModules / maxModulesPerCard)";
    case "resolutionWidth":
      return "moduleCols * pixelWidthPerModule";
    case "resolutionHeight":
      return "moduleRows * pixelHeightPerModule";
    case "totalPixels":
      return "resolutionWidth * resolutionHeight";
    case "diagonalInches":
      return "Math.sqrt(actualWidth * actualWidth + actualHeight * actualHeight) / 25.4";
    default:
      return "0";
  }
}
