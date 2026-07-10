import UploadFileIcon from "@mui/icons-material/UploadFile";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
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
  DeleteButton,
  Edit,
  EditButton,
  List,
  NumberField,
  NumberInput,
  SaveButton,
  SimpleForm,
  TextField,
  TextInput,
  TopToolbar,
  Toolbar,
  useNotify,
  useRecordContext,
  useRedirect,
} from "react-admin";

import { db } from "../../data/db";
import { ensureSeedData } from "../../data/seed";
import { InventoryItem, LedProduct } from "../../types";

const FORM_PRIMARY = "#0B3C5D";
const FORM_INPUT_BG = "#f5f5f5";
const FORM_INPUT_BORDER = "#cfd8e3";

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
  width: "100%",
  minWidth: 0,
  "& .MuiFilledInput-root": {
    alignItems: "flex-end",
    // background: FORM_INPUT_BG,
    borderRadius: 0,
    minHeight: 54,
    overflow: "hidden",
    transition: "background-color 0.18s ease, box-shadow 0.18s ease",
  },
  "& .MuiFilledInput-root:hover": {
    background: "#f0f2f5",
  },
  "& .MuiFilledInput-root.Mui-focused": {
    background: "#f7f8fa",
    boxShadow: "inset 0 -2px 0 #eda42f",
  },
  "& .MuiFilledInput-root:before": {
    borderBottom: `1px solid ${FORM_INPUT_BORDER} !important`,
  },
  "& .MuiFilledInput-root:hover:not(.Mui-disabled, .Mui-error):before": {
    borderBottom: `1px solid ${FORM_INPUT_BORDER} !important`,
  },
  "& .MuiFilledInput-root:after": {
    borderBottom: "2px solid #eda42f !important",
  },
  "& .MuiFilledInput-input": {
    fontSize: 18,
    lineHeight: 1.35,
    padding: "28px 16px 10px",
  },
  "& .MuiInputLabel-root": {
    color: "#6b7280",
    fontSize: 14,
    left: 4,
    transform: "translate(12px, 10px) scale(1)",
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: "#eda42f",
  },
  "& .MuiInputLabel-root.MuiInputLabel-shrink": {
    color: "#eda42f",
    transform: "translate(12px, 8px) scale(0.88)",
  },
  "& .MuiFormHelperText-root": {
    marginLeft: 0,
  },
  "& .MuiSelect-select": {
    minHeight: "0 !important",
  },
} as const;

function ProductTextInput(props: React.ComponentProps<typeof TextInput>) {
  return <TextInput variant="filled" {...props} sx={{ ...productInputSx, ...(props.sx || {}) }} />;
}

function ProductNumberInput(props: React.ComponentProps<typeof NumberInput>) {
  return <NumberInput variant="filled" {...props} sx={{ ...productInputSx, ...(props.sx || {}) }} />;
}

function ProductSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card sx={{ border: "none", boxShadow: "none", background: "transparent" }}>
      <CardContent sx={{ p: 2.25 }}>
        <Stack spacing={0.5} sx={{ mb: 2 }}>
          <Typography fontSize={15} fontWeight={500} sx={{ color: FORM_PRIMARY }}>
            {title}
          </Typography>
          {description ? (
            <Typography color="text.secondary" sx={{ fontSize: 13 }} variant="body2">
              {description}
            </Typography>
          ) : null}
        </Stack>
        <Grid container spacing={1.5}>
          {children}
        </Grid>
      </CardContent>
    </Card>
  );
}

function ProductFormToolbar({ mode }: { mode: "create" | "edit" }) {
  return (
    <Toolbar sx={{ display: "flex", justifyContent: "space-between", gap: 1, width: "100%" }}>
      <SaveButton label="LƯU" />
      {mode === "edit" ? <DeleteButton label="XÓA" /> : <Box />}
    </Toolbar>
  );
}

function ProductPageHeader({ mode }: { mode: "create" | "edit" }) {
  const redirect = useRedirect();
  const record = useRecordContext<LedProduct>();
  const contextLabel =
    mode === "create"
      ? "Tạo mới"
      : record?.model
        ? `Chỉnh sửa / ${record.model}`
        : "Chỉnh sửa";

  return (
    <Stack
      direction={{ sm: "row", xs: "column" }}
      justifyContent="space-between"
      spacing={1.5}
      sx={{ alignItems: { sm: "center", xs: "flex-start" }, mb: 1 }}
    >
      {/* <Stack spacing={0.5}>
        <Button
          onClick={() => redirect("/led-products")}
          size="small"
          startIcon={<ArrowBackRoundedIcon />}
          sx={{ minWidth: 0, px: 0.5 }}
          type="button"
        >
          Quay lại danh sách
        </Button>
        <Typography fontSize={18} fontWeight={500} sx={{ color: FORM_PRIMARY }}>
          Cấu hình sản phẩm LED / {contextLabel}
        </Typography>
      </Stack> */}

      <Button
        onClick={() => redirect("/led-products/import")}
        size="small"
        startIcon={<UploadFileIcon />}
        type="button"
      >
        Nhập nhanh từ Excel
      </Button>
    </Stack>
  );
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

function ProductForm({ mode }: { mode: "create" | "edit" }) {
  return (
    <SimpleForm
      toolbar={<ProductFormToolbar mode={mode} />}
      sx={{
        maxWidth: "none",
        px: { md: 1, xs: 0 },
        "& .RaSimpleForm-form": {
          maxWidth: "none",
        },
      }}
    >
      <Stack spacing={2.5} sx={{ width: "100%" }}>
        <ProductPageHeader mode={mode} />

        <Grid container spacing={2.5}>
          <Grid size={{ lg: 6, xs: 12 }}>
            <ProductSection
              title="Thông tin sản phẩm"
            >
              <Grid size={{ sm: 6, xs: 12 }}><ProductTextInput label="Tên sản phẩm" source="name" /></Grid>
              <Grid size={{ sm: 6, xs: 12 }}><ProductTextInput label="Model" source="model" /></Grid>
              <Grid size={{ sm: 6, xs: 12 }}><ProductTextInput label="Thương hiệu" source="brand" /></Grid>
              <Grid size={{ sm: 6, xs: 12 }}><ProductTextInput label="Xuất xứ" source="origin" /></Grid>
              <Grid size={{ sm: 6, xs: 12 }}><ProductTextInput label="Môi trường" source="environment" /></Grid>
              <Grid size={{ sm: 6, xs: 12 }}><ProductTextInput label="Trạng thái" source="status" /></Grid>
            </ProductSection>
          </Grid>

          <Grid border={"none"} size={{ lg: 6, xs: 12 }}>
            <ProductSection
              title="Thông số module"
            >
              <Grid size={{ sm: 6, xs: 12 }}><ProductTextInput label="Điểm ảnh LED" source="ledPoint" /></Grid>
              <Grid size={{ sm: 6, xs: 12 }}><ProductNumberInput label="Rộng module" source="moduleWidth" /></Grid>
              <Grid size={{ sm: 6, xs: 12 }}><ProductNumberInput label="Cao module" source="moduleHeight" /></Grid>
              <Grid size={{ sm: 6, xs: 12 }}><ProductNumberInput label="Pixel rộng / module" source="pixelWidthPerModule" /></Grid>
              <Grid size={{ sm: 6, xs: 12 }}><ProductNumberInput label="Pixel cao / module" source="pixelHeightPerModule" /></Grid>
              <Grid size={{ sm: 6, xs: 12 }}><ProductNumberInput label="Số module / nguồn" source="maxModulesPerPSU" /></Grid>
              <Grid size={{ sm: 6, xs: 12 }}><ProductNumberInput label="Số module / card" source="maxModulesPerCard" /></Grid>
            </ProductSection>
          </Grid>

          <Grid size={{ lg: 6, xs: 12 }}>
            <ProductSection
              title="Giá module và điều khiển"
            >
              <Grid size={{ sm: 6, xs: 12 }}><ProductNumberInput label="Đơn giá module" source="unitPricePerModule" /></Grid>
              <Grid size={{ sm: 6, xs: 12 }}><ProductNumberInput label="Đơn giá nguồn" source="unitPricePerPSU" /></Grid>
              <Grid size={{ sm: 6, xs: 12 }}><ProductNumberInput label="Đơn giá card" source="unitPricePerCard" /></Grid>
              <Grid size={{ sm: 6, xs: 12 }}><ProductNumberInput label="Giá bộ xử lý" source="processorPrice" /></Grid>
              <Grid size={{ sm: 6, xs: 12 }}><ProductNumberInput label="Giá dây cáp" source="cablePrice" /></Grid>
            </ProductSection>
          </Grid>

          {/* <Grid size={{ lg: 6, xs: 12 }}>
            <ProductSection
              title="Khung, thi công và cấu hình kỹ thuật"
              description="Gần với cột cấu hình kỹ thuật trong Excel, dành cho chi phí thi công và mô tả kỹ thuật dài."
            >
              <Grid size={{ sm: 6, xs: 12 }}><ProductNumberInput label="Khung sắt / m2" source="frameCostPerM2" /></Grid>
              <Grid size={{ sm: 6, xs: 12 }}><ProductNumberInput label="Thi công / m2" source="installationCostPerM2" /></Grid>
              <Grid size={{ xs: 12 }}><ProductNumberInput label="Tổng khung + thi công / m2" source="frameLaborPerM2" /></Grid>
              <Grid size={{ xs: 12 }}>
                <ProductTextInput
                  label="Mô tả module / cấu hình kỹ thuật"
                  multiline
                  source="moduleSpec"
                  sx={{
                    ...productInputSx,
                    "& .MuiFilledInput-root": {
                      ...productInputSx["& .MuiFilledInput-root"],
                      alignItems: "flex-start",
                    },
                    "& .MuiFilledInput-input": {
                      ...productInputSx["& .MuiFilledInput-input"],
                    },
                  }}
                />
              </Grid>
            </ProductSection>
          </Grid> */}
        </Grid>
      </Stack>
    </SimpleForm>
  );
}

export function LedProductCreate() {
  return (
    <Create>
      <ProductForm mode="create" />
    </Create>
  );
}

export function LedProductEdit() {
  return (
    <Edit>
      <ProductForm mode="edit" />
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

        </Box>
        <Stack direction="row" spacing={1}>
          <Button  onClick={() => redirect("/led-products")}>
            Quay lại
          </Button>
          <Button disabled={isSaving} startIcon={<UploadFileIcon />} onClick={handleImport}>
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
            <Typography fontWeight={500}>Preview dữ liệu sẽ nhập</Typography>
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
