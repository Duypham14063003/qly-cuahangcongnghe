import TuneIcon from "@mui/icons-material/Tune";
import { Box, Card, CardContent, Stack, Switch, TextField, Typography } from "@mui/material";
import { HotTable, type HotTableRef } from "@handsontable/react-wrapper";
import Handsontable from "handsontable";
import { registerAllModules } from "handsontable/registry";
import { HyperFormula } from "hyperformula";
import "handsontable/styles/handsontable.css";
import "handsontable/styles/ht-theme-main.css";
import {
  memo,
  startTransition,
  useCallback,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
} from "react";

import { SheetCellStyle, SheetData, SheetStyleMap } from "../../types";
import {
  DEFAULT_SHEET_STYLES,
  getDefaultColumnWidths,
  getDefaultRowHeights,
  isFormulaDrivenCell,
  isFormulaValue,
  LED_MERGE_CELLS,
} from "../../utils/led-sheet";

registerAllModules();

export interface SheetSelection {
  row: number;
  col: number;
}

interface LedQuoteSpreadsheetProps {
  hotRef: MutableRefObject<HotTableRef | null>;
  sheetData: SheetData;
  sheetStyles: SheetStyleMap;
  selectedCell: SheetSelection | null;
  onSelectedCellChange: (selection: SheetSelection | null) => void;
  onSheetDataChange: (data: SheetData) => void;
  onSelectedCellValueChange: (value: string) => void;
  onSelectedCellStyleChange: (patch: SheetCellStyle) => void;
}

interface SpreadsheetGridProps {
  hotRef: MutableRefObject<HotTableRef | null>;
  sheetData: SheetData;
  sheetStyles: SheetStyleMap;
  onSelectedCellChange: (selection: SheetSelection | null) => void;
  onSheetDataChange: (data: SheetData) => void;
}

interface CellEditorPanelProps {
  selectedCell: SheetSelection | null;
  sheetData: SheetData;
  sheetStyles: SheetStyleMap;
  onSelectedCellValueChange: (value: string) => void;
  onSelectedCellStyleChange: (patch: SheetCellStyle) => void;
}

function cellKey(row: number, col: number) {
  return `${row}:${col}`;
}

function toExcelColumnLabel(col: number) {
  let current = col + 1;
  let label = "";

  while (current > 0) {
    const remainder = (current - 1) % 26;
    label = String.fromCharCode(65 + remainder) + label;
    current = Math.floor((current - 1) / 26);
  }

  return label;
}

function toExcelCellLabel(row: number, col: number) {
  return `${toExcelColumnLabel(col)}${row + 1}`;
}

const SpreadsheetGrid = memo(function SpreadsheetGrid({
  hotRef,
  sheetData,
  sheetStyles,
  onSelectedCellChange,
  onSheetDataChange,
}: SpreadsheetGridProps) {
  const contextMenuOpenRef = useRef(false);
  const rightMouseDownRef = useRef(false);

  const renderCell: Handsontable.renderers.BaseRenderer = useCallback((
    instance,
    td,
    row,
    col,
    prop,
    value,
    cellProperties,
  ) => {
    Handsontable.renderers.TextRenderer(
      instance,
      td,
      row,
      col,
      prop,
      value,
      cellProperties,
    );
    td.style.textAlign = "center";
    td.style.verticalAlign = "middle";
    td.style.borderColor = "#2c2c2c";
    td.style.fontWeight = "600";
    td.style.fontSize =
      row === 0 ? "1.25rem" : row >= 7 && col >= 1 && col <= 2 ? "1.5rem" : "1rem";

    const style =
      sheetStyles[cellKey(row, col)] ?? DEFAULT_SHEET_STYLES[cellKey(row, col)] ?? {};
    td.style.backgroundColor = style.backgroundColor ?? "#ffffff";
    td.style.color = style.color ?? "#1f2937";
    td.style.fontWeight = String(style.fontWeight ?? 600);
  }, [sheetStyles]);

  const handleAfterChange = useCallback((
    _changes: Handsontable.CellChange[] | null,
    source: Handsontable.ChangeSource,
  ) => {
    if (source === "loadData") {
      return;
    }
    const nextData = hotRef.current?.hotInstance?.getSourceDataArray() as SheetData | undefined;
    if (nextData) {
      startTransition(() => {
        onSheetDataChange(nextData.map((row) => [...row]));
      });
    }
  }, [hotRef, onSheetDataChange]);

  const handleAfterSelectionEnd = useCallback((row: number, col: number) => {
    if (contextMenuOpenRef.current || rightMouseDownRef.current) {
      return;
    }
    onSelectedCellChange({ row, col });
  }, [onSelectedCellChange]);

  const handleBeforeOnCellMouseDown = useCallback((event: MouseEvent) => {
    rightMouseDownRef.current = event.button === 2;
  }, []);

  const handleAfterOnCellContextMenu = useCallback((event: MouseEvent, _coords: { row: number; col: number }) => {
    event.preventDefault();
    contextMenuOpenRef.current = true;
    rightMouseDownRef.current = false;
  }, []);

  const handleAfterContextMenuHide = useCallback(() => {
    contextMenuOpenRef.current = false;
    rightMouseDownRef.current = false;
  }, []);

  const cells = useCallback((row: number, col: number) => ({
    renderer: renderCell,
    className: "htCenter htMiddle",
    readOnly: isFormulaDrivenCell(row, col),
  }), [renderCell]);

  return (
    <Box sx={{ flex: 1, minWidth: 0 }}>
      {sheetData.length > 0 ? (
        <HotTable
          ref={hotRef}
          autoWrapCol
          autoWrapRow
          afterChange={handleAfterChange}
          afterContextMenuHide={handleAfterContextMenuHide}
          afterOnCellContextMenu={handleAfterOnCellContextMenu}
          afterSelectionEnd={handleAfterSelectionEnd}
          beforeOnCellMouseDown={handleBeforeOnCellMouseDown}
          cells={cells}
          colHeaders={(index: number) => toExcelColumnLabel(index)}
          columnWidths={getDefaultColumnWidths()}
          contextMenu={{
            uiContainer: document.body,
            items: {
              row_above: {},
              row_below: {},
              col_left: {},
              col_right: {},
              remove_row: {},
              remove_col: {},
              undo: {},
              redo: {},
            },
          }}
          data={sheetData}
          formulas={{ engine: HyperFormula }}
          height="auto"
          licenseKey="non-commercial-and-evaluation"
          mergeCells={LED_MERGE_CELLS}
          outsideClickDeselects={false}
          readOnlyCellClassName="htDimmed"
          rowHeaderWidth={56}
          rowHeaders={(index: number) => String(index + 1)}
          rowHeights={getDefaultRowHeights()}
          selectionMode="single"
          stretchH="all"
          themeName="ht-theme-main"
        />
      ) : null}
    </Box>
  );
});

const CellEditorPanel = memo(function CellEditorPanel({
  selectedCell,
  sheetData,
  sheetStyles,
  onSelectedCellValueChange,
  onSelectedCellStyleChange,
}: CellEditorPanelProps) {
  const selectedCellKey = selectedCell ? cellKey(selectedCell.row, selectedCell.col) : null;
  const selectedCellRawValue = selectedCell
    ? sheetData[selectedCell.row]?.[selectedCell.col] ?? ""
    : "";
  const selectedCellStyle = selectedCellKey ? sheetStyles[selectedCellKey] ?? {} : {};
  const selectedCellIsFormulaDriven = selectedCell
    ? isFormulaDrivenCell(selectedCell.row, selectedCell.col)
    : false;
  const selectedCellLabel = selectedCell
    ? toExcelCellLabel(selectedCell.row, selectedCell.col)
    : "";
  const [draftValue, setDraftValue] = useState(String(selectedCellRawValue ?? ""));

  useEffect(() => {
    setDraftValue(String(selectedCellRawValue ?? ""));
  }, [selectedCellKey, selectedCellRawValue]);

  const commitDraftValue = useCallback(() => {
    if (!selectedCell || selectedCellIsFormulaDriven) {
      return;
    }
    if (String(selectedCellRawValue ?? "") === draftValue) {
      return;
    }
    onSelectedCellValueChange(draftValue);
  }, [
    draftValue,
    onSelectedCellValueChange,
    selectedCell,
    selectedCellIsFormulaDriven,
    selectedCellRawValue,
  ]);

  return (
    <Card
      className="excel-side-panel"
      sx={{ minWidth: { lg: 320, xs: "100%" }, width: { lg: 320, xs: "100%" } }}
    >
      <CardContent>
        <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
          <TuneIcon color="secondary" />
          <Typography fontWeight={700}>Tùy chỉnh ô</Typography>
        </Stack>
        <Typography color="text.secondary" variant="body2">
          Bấm vào ô bất kỳ để sửa nội dung hoặc công thức. Công thức ví dụ:
          {" "}
          <code>=ROUNDUP(B9/B3,0)</code>
        </Typography>
        {selectedCell ? (
          <Stack spacing={1.5} sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label={`Ô ${selectedCellLabel}`}
              helperText={
                selectedCellIsFormulaDriven
                  ? "Ô công thức chỉ cho phép giữ công thức tính tự động, không nhập tay giá trị tĩnh."
                  : undefined
              }
              onBlur={commitDraftValue}
              onChange={(event) => setDraftValue(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  commitDraftValue();
                  (event.target as HTMLInputElement).blur();
                }
              }}
              size="small"
              value={draftValue}
              disabled={selectedCellIsFormulaDriven && isFormulaValue(selectedCellRawValue)}
            />
            <TextField
              fullWidth
              label="Màu nền"
              onChange={(event) =>
                onSelectedCellStyleChange({ backgroundColor: event.target.value })
              }
              size="small"
              type="color"
              value={selectedCellStyle.backgroundColor ?? "#ffffff"}
            />
            <TextField
              fullWidth
              label="Màu chữ"
              onChange={(event) => onSelectedCellStyleChange({ color: event.target.value })}
              size="small"
              type="color"
              value={selectedCellStyle.color ?? "#111111"}
            />
            <Stack alignItems="center" direction="row" justifyContent="space-between">
              <Typography variant="body2">Chữ đậm</Typography>
              <Switch
                checked={Number(selectedCellStyle.fontWeight ?? 400) >= 700}
                onChange={(event) =>
                  onSelectedCellStyleChange({
                    fontWeight: event.target.checked ? 700 : 400,
                  })
                }
              />
            </Stack>
          </Stack>
        ) : (
          <Typography color="text.secondary" sx={{ mt: 2 }} variant="body2">
            Chưa chọn ô nào.
          </Typography>
        )}
      </CardContent>
    </Card>
  );
});

export function LedQuoteSpreadsheet({
  hotRef,
  sheetData,
  sheetStyles,
  selectedCell,
  onSelectedCellChange,
  onSheetDataChange,
  onSelectedCellValueChange,
  onSelectedCellStyleChange,
}: LedQuoteSpreadsheetProps) {
  const deferredSheetData = useDeferredValue(sheetData);

  return (
    <Stack direction={{ lg: "row", xs: "column" }} spacing={2}>
      <SpreadsheetGrid
        hotRef={hotRef}
        onSelectedCellChange={onSelectedCellChange}
        onSheetDataChange={onSheetDataChange}
        sheetData={deferredSheetData}
        sheetStyles={sheetStyles}
      />
      <CellEditorPanel
        onSelectedCellStyleChange={onSelectedCellStyleChange}
        onSelectedCellValueChange={onSelectedCellValueChange}
        selectedCell={selectedCell}
        sheetData={deferredSheetData}
        sheetStyles={sheetStyles}
      />
    </Stack>
  );
}
