import UploadFileIcon from "@mui/icons-material/UploadFile";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField as MuiTextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import {
  Create,
  Datagrid,
  Edit,
  EditButton,
  List,
  NumberField,
  NumberInput,
  SimpleForm,
  TextField,
  TextInput,
  TopToolbar,
  useNotify,
  useRedirect,
} from "react-admin";

import { db } from "../../data/db";
import { ensureSeedData } from "../../data/seed";
import { InventoryItem, LedProduct } from "../../types";

const FORM_PRIMARY = "#0B3C5D";
const FORM_INPUT_BG = "#eef4fb";
const FORM_INPUT_BORDER = "#a8c2df";

const SAMPLE_IMPORT_TEXT = `Model\tChiều Rộng Module\tChiều Cao Module\tPixel Rộng\tPixel Cao\tGiá nhập
P1.2 indoor\t320\t160\t256\t128\t1.330.000
P1.5 indoor\t320\t160\t208\t104\t790.000
P1.8 indoor\t320\t160\t172\t86\t480.000
P2 indoor\t320\t160\t160\t80\t450.000
P2.5 indoor\t320\t160\t128\t64\t315.000
P3 indoor\t320\t160\t104\t52\t300.000
P4 indoor\t320\t160\t80\t40\t220.000
P5 indoor\t320\t160\t64\t32\t175.000
P2.5 outdoor\t320\t160\t128\t64\t760.000
P3 outdoor\t320\t160\t104\t52\t450.000
P4 outdoor\t320\t160\t80\t40\t315.000
P5 outdoor\t320\t160\t64\t32\t250.000
X2M\t\t\t\t\t2.900.000
X4M\t\t\t\t\t4.800.000
X6\t\t\t\t\t11.500.000
AX06\t\t\t\t\t16.000.000
AX08\t\t\t\t\t26.500.000
E120\t\t\t\t\t330.000
5A75E\t\t\t\t\t380.000
CZCL\t\t\t\t\t240.000`;

interface ParsedImportRow {
  model: string;
  moduleWidth: number;
  moduleHeight: number;
  pixelWidthPerModule: number;
  pixelHeightPerModule: number;
  importPrice: number;
  type: "led-product" | "inventory-item";
}

function parseNumber(value: string) {
  const normalized = value.trim().replace(/[^\d-]/g, "");
  return Number(normalized) || 0;
}

function getEnvironment(model: string) {
  return model.toLowerCase().includes("outdoor") ? "Ngoài trời" : "Trong nhà";
}

function getLedPoint(model: string) {
  return model.split(/\s+/)[0] || model;
}

function getInventorySku(model: string) {
  return model
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseImportRows(text: string): ParsedImportRow[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line, index) => index !== 0 || !line.toLowerCase().includes("model"))
    .map((line) => {
      const cells = line.includes("\t") ? line.split("\t") : line.split(",");
      const [model = "", moduleWidth = "", moduleHeight = "", pixelWidth = "", pixelHeight = "", importPrice = ""] = cells;
      const parsed: ParsedImportRow = {
        model: model.trim(),
        moduleWidth: parseNumber(moduleWidth),
        moduleHeight: parseNumber(moduleHeight),
        pixelWidthPerModule: parseNumber(pixelWidth),
        pixelHeightPerModule: parseNumber(pixelHeight),
        importPrice: parseNumber(importPrice),
        type: "inventory-item",
      };
      parsed.type =
        parsed.moduleWidth > 0 &&
        parsed.moduleHeight > 0 &&
        parsed.pixelWidthPerModule > 0 &&
        parsed.pixelHeightPerModule > 0
          ? "led-product"
          : "inventory-item";
      return parsed;
    })
    .filter((row) => row.model && row.importPrice > 0);
}

function buildLedProduct(row: ParsedImportRow): Omit<LedProduct, "id"> {
  const environment = getEnvironment(row.model);
  const ledPoint = getLedPoint(row.model);
  return {
    name: row.model,
    brand: "",
    origin: "China",
    model: row.model,
    environment,
    ledPoint,
    moduleWidth: row.moduleWidth,
    moduleHeight: row.moduleHeight,
    pixelWidthPerModule: row.pixelWidthPerModule,
    pixelHeightPerModule: row.pixelHeightPerModule,
    maxModulesPerPSU: 8,
    maxModulesPerCard: 15,
    unitPricePerModule: row.importPrice,
    unitPricePerPSU: 320000,
    unitPricePerCard: 1250000,
    frameLaborPerM2: environment === "Ngoài trời" ? 1100000 : 850000,
    frameCostPerM2: environment === "Ngoài trời" ? 650000 : 500000,
    installationCostPerM2: environment === "Ngoài trời" ? 450000 : 350000,
    processorPrice: 0,
    cablePrice: 0,
    status: "active",
    moduleSpec: `Module màn hình LED ${row.model}, kích thước ${row.moduleWidth}x${row.moduleHeight} mm, độ phân giải ${row.pixelWidthPerModule}x${row.pixelHeightPerModule} dots.`,
  };
}

function buildInventoryItem(row: ParsedImportRow): Omit<InventoryItem, "id"> {
  return {
    sku: getInventorySku(row.model),
    name: row.model,
    category: "thiết bị LED",
    unit: "Bộ",
    unitPrice: row.importPrice,
    note: "Nhập nhanh từ bảng giá",
    status: "active",
  };
}

function LedProductListActions() {
  const redirect = useRedirect();
  return (
    <TopToolbar>
      <Button startIcon={<UploadFileIcon />} variant="contained" onClick={() => redirect("/led-products/import")}>
        Nhập nhanh từ Excel
      </Button>
    </TopToolbar>
  );
}

const productInputSx = {
  width: { sm: 420, xs: "100%" },
  "& .MuiFilledInput-root": {
    alignItems: "flex-end",
    background: FORM_INPUT_BG,
    border: "1px solid transparent",
    borderRadius: 2.5,
    minHeight: 76,
    overflow: "hidden",
    transition: "border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease",
  },
  "& .MuiFilledInput-root:hover": {
    background: "#e8eff8",
  },
  "& .MuiFilledInput-root.Mui-focused": {
    background: "#f4f8fd",
    borderColor: FORM_INPUT_BORDER,
    boxShadow: "0 0 0 3px rgba(11, 60, 93, 0.1)",
  },
  "& .MuiFilledInput-root:before": {
    borderBottom: `1px solid ${FORM_INPUT_BORDER}`,
  },
  "& .MuiFilledInput-root:hover:not(.Mui-disabled, .Mui-error):before": {
    borderBottom: `1px solid ${FORM_INPUT_BORDER}`,
  },
  "& .MuiFilledInput-root:after": {
    borderBottom: `2px solid ${FORM_PRIMARY}`,
  },
  "& .MuiFilledInput-input": {
    fontSize: 24,
    lineHeight: 1.25,
    padding: "34px 22px 14px",
  },
  "& .MuiInputLabel-root": {
    color: "#667386",
    fontSize: 18,
    left: 10,
    transform: "translate(12px, 14px) scale(1)",
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: "#526175",
  },
  "& .MuiInputLabel-root.MuiInputLabel-shrink": {
    transform: "translate(12px, 11px) scale(0.9)",
  },
  "& .MuiFormHelperText-root": {
    marginLeft: 0,
  },
} as const;

function ProductTextInput(props: React.ComponentProps<typeof TextInput>) {
  return <TextInput variant="filled" {...props} sx={{ ...productInputSx, ...(props.sx || {}) }} />;
}

function ProductNumberInput(props: React.ComponentProps<typeof NumberInput>) {
  return <NumberInput variant="filled" {...props} sx={{ ...productInputSx, ...(props.sx || {}) }} />;
}

export function LedProductList() {
  return (
    <List actions={<LedProductListActions />}>
      <Datagrid rowClick="edit">
        <TextField source="name" />
        <TextField source="brand" />
        <TextField source="model" />
        <TextField source="environment" />
        <NumberField label="Rộng module" source="moduleWidth" />
        <NumberField label="Cao module" source="moduleHeight" />
        <NumberField label="Pixel rộng" source="pixelWidthPerModule" />
        <NumberField label="Pixel cao" source="pixelHeightPerModule" />
        <NumberField label="Giá nhập" source="unitPricePerModule" />
        <EditButton />
      </Datagrid>
    </List>
  );
}

function ProductForm() {
  return (
    <SimpleForm>
      <ProductTextInput label="Tên sản phẩm" source="name" />
      <ProductTextInput label="Thương hiệu" source="brand" />
      <ProductTextInput label="Xuất xứ" source="origin" />
      <ProductTextInput label="Model" source="model" />
      <ProductTextInput label="Môi trường" source="environment" />
      <ProductTextInput label="Điểm ảnh LED" source="ledPoint" />
      <ProductNumberInput label="Rộng module" source="moduleWidth" />
      <ProductNumberInput label="Cao module" source="moduleHeight" />
      <ProductNumberInput label="Pixel rộng / module" source="pixelWidthPerModule" />
      <ProductNumberInput label="Pixel cao / module" source="pixelHeightPerModule" />
      <ProductNumberInput label="Số module / nguồn" source="maxModulesPerPSU" />
      <ProductNumberInput label="Số module / card" source="maxModulesPerCard" />
      <ProductNumberInput label="Đơn giá module" source="unitPricePerModule" />
      <ProductNumberInput label="Đơn giá nguồn" source="unitPricePerPSU" />
      <ProductNumberInput label="Đơn giá card" source="unitPricePerCard" />
      <ProductNumberInput label="Tổng khung + thi công / m2" source="frameLaborPerM2" />
      <ProductNumberInput label="Khung sắt / m2" source="frameCostPerM2" />
      <ProductNumberInput label="Thi công / m2" source="installationCostPerM2" />
      <ProductNumberInput label="Giá bộ xử lý" source="processorPrice" />
      <ProductNumberInput label="Giá dây cáp" source="cablePrice" />
      <ProductTextInput
        label="Mô tả module"
        multiline
        source="moduleSpec"
        sx={{
          ...productInputSx,
          "& .MuiFilledInput-root": {
            ...productInputSx["& .MuiFilledInput-root"],
            alignItems: "flex-start",
            minHeight: 150,
          },
          "& .MuiFilledInput-input": {
            ...productInputSx["& .MuiFilledInput-input"],
            paddingTop: "48px",
          },
        }}
      />
      <ProductTextInput label="Trạng thái" source="status" />
    </SimpleForm>
  );
}

export function LedProductCreate() {
  return (
    <Create>
      <ProductForm />
    </Create>
  );
}

export function LedProductEdit() {
  return (
    <Edit>
      <ProductForm />
    </Edit>
  );
}

export function LedProductImport() {
  const notify = useNotify();
  const redirect = useRedirect();
  const [rawText, setRawText] = useState(SAMPLE_IMPORT_TEXT);
  const [isSaving, setIsSaving] = useState(false);
  const rows = parseImportRows(rawText);
  const ledProductRows = rows.filter((row) => row.type === "led-product");
  const inventoryRows = rows.filter((row) => row.type === "inventory-item");

  async function handleImport() {
    if (rows.length === 0) {
      notify("Không có dòng hợp lệ để nhập.", { type: "warning" });
      return;
    }

    setIsSaving(true);
    try {
      await ensureSeedData();
      if (ledProductRows.length > 0) {
        await db.ledProducts.bulkAdd(ledProductRows.map(buildLedProduct) as LedProduct[]);
      }
      if (inventoryRows.length > 0) {
        await db.inventoryItems.bulkAdd(inventoryRows.map(buildInventoryItem) as InventoryItem[]);
      }
      notify(`Đã nhập ${ledProductRows.length} cấu hình LED và ${inventoryRows.length} vật tư.`, { type: "success" });
      redirect("/led-products");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Không thể nhập dữ liệu.", { type: "error" });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Box sx={{ p: { md: 3, xs: 2 } }}>
      <Stack direction={{ sm: "row", xs: "column" }} justifyContent="space-between" spacing={2} sx={{ mb: 2 }}>
        <Box>
          <Typography variant="h4">Nhập nhanh bảng giá LED</Typography>
          <Typography color="text.secondary" variant="body2">
            Dán dữ liệu từ Excel/Google Sheets theo cột: Model, Chiều Rộng Module, Chiều Cao Module, Pixel Rộng, Pixel Cao, Giá nhập.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" onClick={() => redirect("/led-products")}>
            Quay lại
          </Button>
          <Button disabled={isSaving} startIcon={<UploadFileIcon />} variant="contained" onClick={handleImport}>
            Nhập dữ liệu
          </Button>
        </Stack>
      </Stack>

      <Alert severity="info" sx={{ mb: 2 }}>
        Dòng có đủ kích thước module và pixel sẽ lưu vào Cấu hình sản phẩm. Dòng chỉ có model và giá sẽ lưu vào Danh mục vật tư.
      </Alert>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <MuiTextField
            fullWidth
            multiline
            minRows={12}
            label="Dữ liệu bảng giá"
            value={rawText}
            onChange={(event) => setRawText(event.target.value)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack direction={{ sm: "row", xs: "column" }} justifyContent="space-between" spacing={1} sx={{ mb: 1.5 }}>
            <Typography fontWeight={700}>Preview dữ liệu sẽ nhập</Typography>
            <Typography color="text.secondary" variant="body2">
              {ledProductRows.length} cấu hình LED, {inventoryRows.length} vật tư
            </Typography>
          </Stack>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Loại</TableCell>
                <TableCell>Model</TableCell>
                <TableCell align="right">Rộng module</TableCell>
                <TableCell align="right">Cao module</TableCell>
                <TableCell align="right">Pixel rộng</TableCell>
                <TableCell align="right">Pixel cao</TableCell>
                <TableCell align="right">Giá nhập</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={`${row.type}-${row.model}`}>
                  <TableCell>{row.type === "led-product" ? "Cấu hình LED" : "Vật tư"}</TableCell>
                  <TableCell>{row.model}</TableCell>
                  <TableCell align="right">{row.moduleWidth || "-"}</TableCell>
                  <TableCell align="right">{row.moduleHeight || "-"}</TableCell>
                  <TableCell align="right">{row.pixelWidthPerModule || "-"}</TableCell>
                  <TableCell align="right">{row.pixelHeightPerModule || "-"}</TableCell>
                  <TableCell align="right">{row.importPrice.toLocaleString("vi-VN")}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Box>
  );
}
