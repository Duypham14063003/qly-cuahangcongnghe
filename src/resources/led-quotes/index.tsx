import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import ApartmentIcon from "@mui/icons-material/Apartment";
import PrintIcon from "@mui/icons-material/Print";
import SaveIcon from "@mui/icons-material/Save";
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import SettingsInputHdmiOutlinedIcon from "@mui/icons-material/SettingsInputHdmiOutlined";
import WbSunnyOutlinedIcon from "@mui/icons-material/WbSunnyOutlined";
import { Alert, Box, Button, Card, CardContent, Divider, Grid, MenuItem, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField as MuiTextField, Typography } from "@mui/material";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Datagrid, DateField, EditButton, List, NumberField, Show, SimpleShowLayout, TextField as RaTextField, useNotify, useRecordContext, useRedirect } from "react-admin";
import { useParams } from "react-router-dom";

import { appFieldSx, appMultilineFieldSx } from "../../app/formStyles";
import { BackPageAction, ResourcePageActions } from "../../components/resourcePageActions";
import { db } from "../../data/db";
import { ensureSeedData } from "../../data/seed";
import { CalculationResult, Customer, LedProduct, LedQuote, LedQuoteFormInputs } from "../../types";
import { formatCurrency } from "../../utils/currency";
import { generateQuoteCode } from "../../utils/ids";
import { buildQuoteFromSheetMetrics, calculateThreeStepWizardMetrics, deriveSurveyWidthFromHeight } from "../../utils/led-calculator";
import { exportLedQuoteElementToPdf } from "../../utils/led-quote-pdf";

type QuoteBuilderMode = "create" | "edit";

const DEFAULT_PRODUCT_ID = 1;
const BRAND_PRIMARY = "#0B3C5D";
const BRAND_SECONDARY = "#E67E22";
const BRAND_PRIMARY_SOFT = "#EAF1F6";
const BRAND_PRIMARY_BORDER = "#C9D7E3";
const BRAND_PRIMARY_MUTED = "#2F5B78";
const BRAND_SECONDARY_SOFT = "#FFF2E6";
const BRAND_SECONDARY_BORDER = "#F4C79A";

const COMPANY_INFO = {
  name: "CÔNG TY TNHH THƯƠNG MẠI CÔNG NGHỆ MIỀN NAM",   
  address: "Địa chỉ: 123 Đường ABC, Quận 1, TP. Hồ Chí Minh",
  contact: "Hotline: 0909 123 456 | Email: info@ledsolutions.vn",
  website: "Website: www.ledsolutions.vn",
};
const FORMAT = {
  header: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
  subHeader: "Độc lập - Tự do - Hạnh phúc",
};

const DEFAULT_SURVEY_HEIGHT = 1500;
const EXPORT_SHEET_WIDTH = 1120;

const exportStyles = {
  page: {
    background: "#ffffff",
    color: "#111111",
    fontFamily: "Arial, Helvetica, sans-serif",
    width: `${EXPORT_SHEET_WIDTH}px`,
    padding: "24px",
    boxSizing: "border-box" as const,
  },
  row: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "24px",
  },
  title: {
    color: BRAND_PRIMARY,
    fontSize: "28px",
    fontWeight: 700,
    lineHeight: 1.15,
    textTransform: "uppercase" as const,
  },
  bodyText: {
    fontSize: "13px",
    lineHeight: 1.5,
    margin: 0,
  },
  centeredText: {
    textAlign: "center" as const,
    fontSize: "13px",
    lineHeight: 1.35,
    margin: 0,
  },
  sectionHeading: {
    textAlign: "center" as const,
    background: BRAND_PRIMARY_SOFT,
    color: BRAND_PRIMARY,
    fontWeight: 700,
    padding: "8px 10px",
    border: "1px solid #cbd5e1",
    fontSize: "13px",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse" as const,
    marginTop: "16px",
    fontSize: "13px",
  },
  cell: {
    border: "1px solid #cbd5e1",
    padding: "8px 10px",
    verticalAlign: "top" as const,
  },
  accentCell: {
    color: "#c62828",
    fontWeight: 700,
  },
} satisfies Record<string, React.CSSProperties>;

function formatMetersFromMm(value: number, digits = 2) {
  return (value / 1000).toFixed(digits);
}

function SectionTitle({
  icon,
  title,
}: {
  icon?: React.ReactNode;
  title: string;
}) {
  return (
    <Stack alignItems="center" direction="row" spacing={1} sx={{ mb: 1.25 }}>
      {icon ? <Box sx={{ color: BRAND_PRIMARY, display: "inline-flex" }}>{icon}</Box> : null}
      <Typography fontSize={16} fontWeight={500}>
        {title}
      </Typography>
    </Stack>
  );
}

function MiniStat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <Box sx={{ minWidth: 132, p: 1 }}>
      <Typography color="text.secondary" sx={{ fontSize: 12 }} variant="body2">
        {label}
      </Typography>
      <Typography fontSize={15} fontWeight={700} sx={{ color: BRAND_PRIMARY, mt: 0.35 }}>
        {value}
      </Typography>
    </Box>
  );
}

function SummaryMetric({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ background: "#FFF7CC", border: "1px solid #E8D35B", minHeight: 88, p: 1.5 }}>
      <Typography fontWeight={500} variant="body2">
        {label}
      </Typography>
      <Typography color="error.main" sx={{ mt: 1 }} variant="h6">
        {value}
      </Typography>
    </Box>
  );
}

// Wrap MUI TextField to apply the filled-style input used in screenshots
const TextField = (props: React.ComponentProps<typeof MuiTextField>) => (
  <MuiTextField
    variant="filled"
    fullWidth
    {...props}
    InputLabelProps={{
      shrink: true,
      ...(props.InputLabelProps || {}),
    }}
    sx={{
      ...(props.multiline ? appMultilineFieldSx : appFieldSx),
      ...(props.sx || {}),
    }}
  />
);

function StaticQuotePrintDom({
  quote,
  product,
}: {
  quote: Partial<LedQuote>;
  product?: LedProduct | null;
}) {
  const lineItems = quote.lineItems ?? [];

  return (
    <div style={exportStyles.page}>
      <div style={exportStyles.row}>
        <div style={{ flex: 1, maxWidth: "62%" }}>
          <div style={exportStyles.title}>{COMPANY_INFO.name}</div>
          <p style={{ ...exportStyles.bodyText, marginTop: "10px" }}>{COMPANY_INFO.address}</p>
          <p style={exportStyles.bodyText}>{COMPANY_INFO.contact}</p>
          <p style={exportStyles.bodyText}>{COMPANY_INFO.website}</p>
        </div>

        <div style={{ minWidth: "320px", textAlign: "center" }}>
          <p style={{ ...exportStyles.centeredText, fontWeight: 700, textTransform: "uppercase" }}>{FORMAT.header}</p>
          <p style={{ ...exportStyles.centeredText, fontWeight: 700, marginTop: "6px" }}>{FORMAT.subHeader}</p>
          <div style={{ borderBottom: "1px solid #111111", margin: "8px auto 0", width: "132px" }} />
        </div>
      </div>

      <div style={{ color: "#0f172a", fontSize: "28px", fontWeight: 700, marginTop: "24px", textAlign: "center" }}>
        BẢNG CHÀO GIÁ MÀN HÌNH LED CHUYÊN DỤNG
      </div>

      <div style={{ ...exportStyles.row, marginTop: "18px", gap: "16px" }}>
        <div>
          <p style={exportStyles.bodyText}>Kính gửi: {quote.customerName ?? "Quý khách hàng"}</p>
          <p style={exportStyles.bodyText}>Tên dự án: {quote.projectName ?? "-"}</p>
        </div>
        <div>
          <p style={exportStyles.bodyText}>Mã báo giá: {quote.code ?? "-"}</p>
          <p style={exportStyles.bodyText}>Ngày báo giá: {quote.quoteDate ?? "-"}</p>
        </div>
      </div>

      <table style={exportStyles.table}>
        <thead>
          <tr>
            <th colSpan={4} style={exportStyles.sectionHeading}>THÔNG SỐ KỸ THUẬT TỔNG QUAN</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={exportStyles.cell}>Thương hiệu</td>
            <td style={exportStyles.cell}>{product?.brand ?? "-"}</td>
            <td style={exportStyles.cell}>Kích thước hiển thị (W x H)</td>
            <td style={{ ...exportStyles.cell, ...exportStyles.accentCell }}>{quote.actualWidth ?? 0} x {quote.actualHeight ?? 0}</td>
          </tr>
          <tr>
            <td style={exportStyles.cell}>Xuất xứ</td>
            <td style={exportStyles.cell}>{product?.origin ?? "-"}</td>
            <td style={exportStyles.cell}>Tổng diện tích (m2)</td>
            <td style={{ ...exportStyles.cell, ...exportStyles.accentCell }}>{quote.actualAreaM2 ?? 0}</td>
          </tr>
          <tr>
            <td style={exportStyles.cell}>Model LED</td>
            <td style={exportStyles.cell}>{product?.model ?? "-"}</td>
            <td style={exportStyles.cell}>Kích thước (inch)</td>
            <td style={{ ...exportStyles.cell, ...exportStyles.accentCell }}>{quote.diagonalInches ?? 0}</td>
          </tr>
          <tr>
            <td style={exportStyles.cell}>Điểm ảnh LED</td>
            <td style={exportStyles.cell}>{product?.ledPoint ?? "-"}</td>
            <td style={exportStyles.cell}>Độ phân giải</td>
            <td style={{ ...exportStyles.cell, ...exportStyles.accentCell }}>{quote.resolutionWidth ?? 0} x {quote.resolutionHeight ?? 0}</td>
          </tr>
          <tr>
            <td style={exportStyles.cell}>Môi trường hoạt động</td>
            <td style={exportStyles.cell}>{product?.environment ?? "-"}</td>
            <td style={exportStyles.cell}>Tổng số module</td>
            <td style={{ ...exportStyles.cell, ...exportStyles.accentCell }}>{quote.totalModules ?? 0}</td>
          </tr>
        </tbody>
      </table>

      <table style={exportStyles.table}>
        <thead>
          <tr>
            <th colSpan={6} style={exportStyles.sectionHeading}>CHI TIẾT BÁO GIÁ</th>
          </tr>
          <tr>
            {["STT", "DANH MỤC SẢN PHẨM", "ĐVT", "SỐ LƯỢNG", "ĐƠN GIÁ BÁN (VND)", "THÀNH TIỀN (VND)"].map((label) => (
              <th key={label} style={{ ...exportStyles.cell, fontWeight: 700, textAlign: "left" }}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lineItems.map((item, index) => (
            <tr key={`${item.label}-${index}`}>
              <td style={exportStyles.cell}>{index + 1}</td>
              <td style={exportStyles.cell}>
                <div style={{ fontWeight: 700 }}>{item.label}</div>
                {item.description ? <div style={{ color: "#475569", fontSize: "12px", marginTop: "4px" }}>{item.description}</div> : null}
              </td>
              <td style={exportStyles.cell}>{item.unit}</td>
              <td style={exportStyles.cell}>{item.quantity}</td>
              <td style={exportStyles.cell}>{formatCurrency(item.unitPrice)}</td>
              <td style={exportStyles.cell}>{formatCurrency(item.amount)}</td>
            </tr>
          ))}
          <tr>
            <td colSpan={4} style={exportStyles.cell} />
            <td style={{ ...exportStyles.cell, fontWeight: 700 }}>TỔNG CỘNG TRƯỚC VAT</td>
            <td style={{ ...exportStyles.cell, fontWeight: 700 }}>{formatCurrency(quote.beforeTax ?? 0)}</td>
          </tr>
          <tr>
            <td colSpan={4} style={exportStyles.cell} />
            <td style={{ ...exportStyles.cell, fontWeight: 700 }}>THUẾ VAT</td>
            <td style={{ ...exportStyles.cell, fontWeight: 700 }}>{formatCurrency(quote.vatAmount ?? 0)}</td>
          </tr>
          <tr>
            <td colSpan={4} style={exportStyles.cell} />
            <td style={{ ...exportStyles.cell, background: BRAND_PRIMARY, color: "#ffffff", fontWeight: 700 }}>TỔNG CỘNG</td>
            <td style={{ ...exportStyles.cell, background: BRAND_PRIMARY, color: "#ffffff", fontWeight: 700 }}>{formatCurrency(quote.grandTotal ?? 0)}</td>
          </tr>
        </tbody>
      </table>

      <div style={{ display: "grid", gap: "18px", gridTemplateColumns: "1.4fr 1fr 1fr", marginTop: "18px" }}>
        <div>
          <div style={{ color: BRAND_PRIMARY, fontSize: "13px", fontWeight: 700, marginBottom: "10px" }}>ĐIỀU KHOẢN THƯƠNG MẠI</div>
          <p style={exportStyles.bodyText}>• {quote.note ?? "Bảo hành 24 tháng. Thi công trong 5-7 ngày."}</p>
          <p style={exportStyles.bodyText}>• Thanh toán: 50% khi ký hợp đồng, 50% còn lại khi nghiệm thu.</p>
          <p style={exportStyles.bodyText}>• Báo giá có hiệu lực trong vòng 15 ngày.</p>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "13px", fontWeight: 700 }}>ĐẠI DIỆN CÔNG TY</div>
          <div style={{ fontSize: "12px", marginTop: "4px" }}>(Ký, ghi rõ họ tên)</div>
          <div style={{ height: "72px" }} />
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "13px", fontWeight: 700 }}>ĐẠI DIỆN KHÁCH HÀNG</div>
          <div style={{ fontSize: "12px", marginTop: "4px" }}>(Ký, ghi rõ họ tên)</div>
          <div style={{ height: "72px" }} />
        </div>
      </div>
    </div>
  );
}

const QuotePreview = React.forwardRef<HTMLDivElement, { quote: Partial<LedQuote>; product?: LedProduct | null }>(function QuotePreview(
  { quote, product },
  ref,
) {
  const lineItems = quote.lineItems ?? [];
  return (
    <Box ref={ref} className="print-sheet" sx={{ background: "#fff", border: `1px solid ${BRAND_PRIMARY_BORDER}`, color: "#111", p: { sm: 2.25, xs: 1.5 } }}>
      <Stack
        direction={{ sm: "row", xs: "column" }}
        justifyContent="space-between"
        spacing={{ sm: 2, xs: 1.5 }}
        sx={{ alignItems: "flex-start" }}
      >
        <Box sx={{ flex: 1, maxWidth: { sm: "62%", xs: "100%" }, pr: { sm: 2, xs: 0 } }}>
          <Typography
            sx={{
              color: BRAND_PRIMARY,
              fontSize: { sm: 25, xs: 20 },
              fontWeight: 500,
              lineHeight: 1.15,
              textTransform: "uppercase",
            }}
          >
            {COMPANY_INFO.name}
          </Typography>
          <Typography fontSize={12.5} sx={{ mt: 1.1 }} variant="body2">
            {COMPANY_INFO.address}
          </Typography>
          <Typography fontSize={12.5} sx={{ mt: 0.35 }} variant="body2">
            {COMPANY_INFO.contact}
          </Typography>
          <Typography fontSize={12.5} sx={{ mt: 0.35 }} variant="body2">
            {COMPANY_INFO.website}
          </Typography>
        </Box>

        <Box
          sx={{
            alignSelf: { sm: "flex-start", xs: "center" },
            minWidth: { sm: 320, xs: "100%" },
            pt: 0.5,
            textAlign: "center",
          }}
        >
          <Typography
            sx={{
              fontSize: 13.5,
              fontWeight: 500,
              lineHeight: 1.25,
              textTransform: "uppercase",
            }}
            variant="body2"
          >
            {FORMAT.header}
          </Typography>
          <Typography
            sx={{
              fontSize: 13,
              fontWeight: 500,
              lineHeight: 1.2,
              mt: 0.55,
            }}
            variant="body2"
          >
            {FORMAT.subHeader}
          </Typography>
          <Box
            sx={{
              borderBottom: "1px solid #111",
              mx: "auto",
              mt: 0.65,
              width: 132,
            }}
          />
        </Box>
      </Stack>

      <Typography align="center" fontSize={{ sm: 28, xs: 24 }} fontWeight={500} sx={{ color: "#0f172a", mt: 2.5 }} variant="h4">
        BẢNG CHÀO GIÁ MÀN HÌNH LED CHUYÊN DỤNG
      </Typography>

      <Stack direction={{ sm: "row", xs: "column" }} justifyContent="space-between" sx={{ mb: 2, mt: 1.75 }} spacing={1.5}>
        <Box>
          <Typography fontSize={13} variant="body2">Kính gửi: {quote.customerName ?? "Quý khách hàng"}</Typography>
          <Typography fontSize={13} sx={{ mt: 0.35 }} variant="body2">Tên dự án: {quote.projectName ?? "-"}</Typography>
        </Box>
        {/* ngày báo gía */}
        <Box>
          <Typography fontSize={13} variant="body2">Mã báo giá: {quote.code ?? "-"}</Typography>
          <Typography fontSize={13} sx={{ mt: 0.35 }} variant="body2">Ngày báo giá: {quote.quoteDate ?? "-"}</Typography>
        </Box>

      </Stack>

      <Table size="small" sx={{ mb: 2 }}>
        <TableHead>
          <TableRow sx={{ background: BRAND_PRIMARY_SOFT }}>
            <TableCell align="center" colSpan={4} sx={{ color: BRAND_PRIMARY, fontWeight: 500 }}>THÔNG SỐ KỸ THUẬT TỔNG QUAN</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>Thương hiệu</TableCell>
            <TableCell>{product?.brand ?? "-"}</TableCell>
            <TableCell>Kích thước hiển thị (W x H)</TableCell>
            <TableCell sx={{ color: "error.main", fontWeight: 500 }}>{quote.actualWidth ?? 0} x {quote.actualHeight ?? 0}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Xuất xứ</TableCell>
            <TableCell>{product?.origin ?? "-"}</TableCell>
            <TableCell>Tổng diện tích (m2)</TableCell>
            <TableCell sx={{ color: "error.main", fontWeight: 500 }}>{quote.actualAreaM2 ?? 0}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Model LED</TableCell>
            <TableCell>{product?.model ?? "-"}</TableCell>
            <TableCell>Kích thước (inch)</TableCell>
            <TableCell sx={{ color: "error.main", fontWeight: 500 }}>{quote.diagonalInches ?? 0}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Điểm ảnh LED</TableCell>
            <TableCell>{product?.ledPoint ?? "-"}</TableCell>
            <TableCell>Độ phân giải</TableCell>
            <TableCell sx={{ color: "error.main", fontWeight: 500 }}>{quote.resolutionWidth ?? 0} x {quote.resolutionHeight ?? 0}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Môi trường hoạt động</TableCell>
            <TableCell>{product?.environment ?? "-"}</TableCell>
            <TableCell>Tổng số module</TableCell>
            <TableCell sx={{ color: "error.main", fontWeight: 500 }}>{quote.totalModules ?? 0}</TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <Table size="small">
        <TableHead>
          <TableRow sx={{ background: BRAND_PRIMARY_SOFT }}>
            <TableCell align="center" colSpan={6} sx={{ color: BRAND_PRIMARY, fontWeight: 500 }}>CHI TIẾT BÁO GIÁ</TableCell>
          </TableRow>
          <TableRow>
            <TableCell sx={{ fontWeight: 500 }}>STT</TableCell>
            <TableCell sx={{ fontWeight: 500 }}>DANH MỤC SẢN PHẨM</TableCell>
            <TableCell sx={{ fontWeight: 500 }}>ĐVT</TableCell>
            <TableCell sx={{ fontWeight: 500 }}>SỐ LƯỢNG</TableCell>
            <TableCell sx={{ fontWeight: 500 }}>ĐƠN GIÁ BÁN (VND)</TableCell>
            <TableCell sx={{ fontWeight: 500 }}>THÀNH TIỀN (VND)</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {lineItems.map((item, index) => (
            <TableRow key={`${item.label}-${index}`}>
              <TableCell>{index + 1}</TableCell>
              <TableCell>
                <Typography fontWeight={500} variant="body2">{item.label}</Typography>
                {item.description ? <Typography variant="caption">{item.description}</Typography> : null}
              </TableCell>
              <TableCell>{item.unit}</TableCell>
              <TableCell>{item.quantity}</TableCell>
              <TableCell>{formatCurrency(item.unitPrice)}</TableCell>
              <TableCell>{formatCurrency(item.amount)}</TableCell>
            </TableRow>
          ))}
          <TableRow>
            <TableCell colSpan={4} />
            <TableCell sx={{ fontWeight: 500 }}>TỔNG CỘNG TRƯỚC VAT</TableCell>
            <TableCell sx={{ fontWeight: 500 }}>{formatCurrency(quote.beforeTax ?? 0)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell colSpan={4} />
            <TableCell sx={{ fontWeight: 500 }}>THUẾ VAT</TableCell>
            <TableCell sx={{ fontWeight: 500 }}>{formatCurrency(quote.vatAmount ?? 0)}</TableCell>
          </TableRow>
          <TableRow sx={{ background: BRAND_PRIMARY }}>
            <TableCell colSpan={4} />
            <TableCell sx={{ color: "#fff", fontWeight: 500 }}>TỔNG CỘNG</TableCell>
            <TableCell sx={{ color: "#fff", fontWeight: 500 }}>{formatCurrency(quote.grandTotal ?? 0)}</TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <Box sx={{  display: "grid", gap: 2, gridTemplateColumns: { sm: "1.4fr 1fr 1fr", xs: "1fr" }, mt: 1.75, p: 1.75 }}>
        <Box>
          <Typography fontWeight={500} sx={{ color: BRAND_PRIMARY }} variant="body2">ĐIỀU KHOẢN THƯƠNG MẠI</Typography>
          <Typography component="div" fontSize={13} sx={{ mt: 1 }} variant="body2">
            • {quote.note ?? "Bảo hành 24 tháng. Thi công trong 5-7 ngày."}
          </Typography>
          <Typography component="div" fontSize={13} variant="body2">• Thanh toán: 50% khi ký hợp đồng, 50% còn lại khi nghiệm thu.</Typography>
          <Typography component="div" fontSize={13} variant="body2">• Báo giá có hiệu lực trong vòng 15 ngày.</Typography>
        </Box>
        <Box sx={{ textAlign: "center" }}>
          <Typography fontWeight={500} variant="body2">ĐẠI DIỆN CÔNG TY</Typography>
          <Typography variant="caption">(Ký, ghi rõ họ tên)</Typography>
          <Box sx={{ height: 72 }} />
        </Box>
        <Box sx={{ textAlign: "center" }}>
          <Typography fontWeight={500} variant="body2">ĐẠI DIỆN KHÁCH HÀNG</Typography>
          <Typography variant="caption">(Ký, ghi rõ họ tên)</Typography>
          <Box sx={{ height: 72 }} />
        </Box>
      </Box>
    </Box>
  );
});

function defaultProductFormInputs(product: LedProduct, current: LedQuoteFormInputs): LedQuoteFormInputs {
  return {
    requestedWidth: current.requestedWidth,
    requestedHeight: current.requestedHeight,
    moduleColsInput: current.moduleColsInput,
    moduleRowsInput: current.moduleRowsInput,
    moduleWidth: product.moduleWidth,
    moduleHeight: product.moduleHeight,
    pixelWidthPerModule: product.pixelWidthPerModule,
    pixelHeightPerModule: product.pixelHeightPerModule,
    maxModulesPerPSU: product.maxModulesPerPSU,
    maxModulesPerCard: product.maxModulesPerCard,
  };
}

function QuoteBuilder({ mode }: { mode: QuoteBuilderMode }) {
  const params = useParams();
  const quoteId = mode === "edit" ? Number(params.id) : null;
  const notify = useNotify();
  const redirect = useRedirect();
  const [products, setProducts] = useState<LedProduct[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<number>(DEFAULT_PRODUCT_ID);
  const [selectedEnvironment, setSelectedEnvironment] = useState("Trong nhà");
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | "">("");
  const [quoteDate, setQuoteDate] = useState(new Date().toISOString().slice(0, 10));
  const [customerName, setCustomerName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [contactName, setContactName] = useState("");
  const [company, setCompany] = useState("");
  const [marginRate, setMarginRate] = useState(30);
  const [vatRate, setVatRate] = useState(10);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [note, setNote] = useState("Bảo hành 24 tháng. Thi công trong 5-7 ngày.");
  const [formInputs, setFormInputs] = useState<LedQuoteFormInputs>({
    requestedWidth: deriveSurveyWidthFromHeight(DEFAULT_SURVEY_HEIGHT),
    requestedHeight: DEFAULT_SURVEY_HEIGHT,
    moduleColsInput: 0,
    moduleRowsInput: 0,
    moduleWidth: 0,
    moduleHeight: 0,
    pixelWidthPerModule: 0,
    pixelHeightPerModule: 0,
    maxModulesPerPSU: 0,
    maxModulesPerCard: 0,
  });
  const [generatedQuote, setGeneratedQuote] = useState<CalculationResult | null>(null);
  const [existingQuoteCode, setExistingQuoteCode] = useState<string | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const exportPreviewRef = React.useRef<HTMLDivElement | null>(null);

  const filteredProducts = useMemo(
    () => products.filter((product) => product.environment === selectedEnvironment),
    [products, selectedEnvironment],
  );
  const selectedProduct = useMemo(() => products.find((product) => product.id === selectedProductId) ?? null, [products, selectedProductId]);

  useEffect(() => {
    let active = true;

    ensureSeedData().then(async () => {
      const [productRows, customerRows, quote] = await Promise.all([
        db.ledProducts.toArray(),
        db.customers.toArray(),
        quoteId ? db.ledQuotes.get(quoteId) : Promise.resolve(undefined),
      ]);

      if (!active) {
        return;
      }

      setProducts(productRows);
      setCustomers(customerRows);

      if (quote) {
        setExistingQuoteCode(quote.code);
        setSelectedProductId(quote.ledProductId);
        setSelectedEnvironment(productRows.find((item) => item.id === quote.ledProductId)?.environment ?? "Trong nhà");
        setSelectedCustomerId(quote.customerId ?? "");
        setQuoteDate(quote.quoteDate);
        setCustomerName(quote.customerName);
        setProjectName(quote.projectName ?? "");
        setContactName(quote.contactName);
        setCompany(quote.company);
        setMarginRate(quote.marginRate ?? 30);
        setVatRate(quote.vatRate);
        setDiscountAmount(quote.discountAmount);
        setNote(quote.note);
        setFormInputs((current) => defaultProductFormInputs(productRows.find((item) => item.id === quote.ledProductId) ?? productRows[0], {
          ...current,
          requestedWidth: quote.requestedWidth,
          requestedHeight: quote.requestedHeight,
          moduleColsInput: quote.moduleCols,
          moduleRowsInput: quote.moduleRows,
        }));
        setGeneratedQuote({
          actualWidth: quote.actualWidth,
          actualHeight: quote.actualHeight,
          actualAreaM2: quote.actualAreaM2,
          moduleCols: quote.moduleCols,
          moduleRows: quote.moduleRows,
          totalModules: quote.totalModules,
          totalPowerSupplies: quote.totalPowerSupplies,
          totalReceivingCards: quote.totalReceivingCards,
          resolutionWidth: quote.resolutionWidth,
          resolutionHeight: quote.resolutionHeight,
          totalPixels: quote.totalPixels,
          diagonalInches: quote.diagonalInches,
          subtotal: quote.subtotal,
          beforeTax: quote.beforeTax,
          vatAmount: quote.vatAmount,
          grandTotal: quote.grandTotal,
          lineItems: quote.lineItems,
        });
      } else {
        setExistingQuoteCode(null);
        const firstCustomer = customerRows[0];
        const firstProduct = productRows.find((product) => product.id === DEFAULT_PRODUCT_ID) ?? productRows[0];
        if (firstCustomer) {
          setSelectedCustomerId(firstCustomer.id);
          setCustomerName(firstCustomer.name);
          setContactName(firstCustomer.name);
          setCompany(firstCustomer.company);
        }
        if (firstProduct) {
          setSelectedProductId(firstProduct.id);
          setSelectedEnvironment(firstProduct.environment);
        }
      }
    });

    return () => {
      active = false;
    };
  }, [quoteId]);

  useEffect(() => {
    if (!selectedProduct) {
      return;
    }
    setFormInputs((current) => defaultProductFormInputs(selectedProduct, current));
  }, [selectedProduct]);

  useEffect(() => {
    if (filteredProducts.length === 0) {
      return;
    }
    if (!filteredProducts.some((product) => product.id === selectedProductId)) {
      setSelectedProductId(filteredProducts[0].id);
    }
  }, [filteredProducts, selectedProductId]);

  const handleProductChange = useCallback((productId: number) => {
    setSelectedProductId(productId);
    const product = products.find((item) => item.id === productId);
    if (product) {
      setSelectedEnvironment(product.environment);
    }
    setGeneratedQuote(null);
  }, [products]);

  const handleCustomerChange = useCallback((customerId: number) => {
    setSelectedCustomerId(customerId);
    const customer = customers.find((item) => item.id === customerId);
    if (!customer) {
      return;
    }
    setCustomerName(customer.name);
    setContactName(customer.name);
    setCompany(customer.company);
  }, [customers]);

  const handleGenerate = useCallback(() => {
    if (!selectedProduct) {
      notify("Dòng sản phẩm chưa được chọn.", { type: "warning" });
      return;
    }

    if (formInputs.requestedHeight <= 0) {
      notify("Cần nhập chiều cao khảo sát ban đầu lớn hơn 0.", { type: "warning" });
      return;
    }

    const metrics = calculateThreeStepWizardMetrics({
      surveyHeight: formInputs.requestedHeight,
      product: selectedProduct,
    });

    const result = buildQuoteFromSheetMetrics({
      metrics,
      product: selectedProduct,
      marginRate,
      vatRate,
      discountAmount,
    });

    setGeneratedQuote(result);
    notify("Đã Gen dữ liệu báo giá.", { type: "success" });
  }, [selectedProduct, formInputs.requestedHeight, marginRate, vatRate, discountAmount, notify]);

  const handleSave = useCallback(async () => {
    if (!selectedProduct || !generatedQuote || !customerName.trim()) {
      notify("Hãy bấm Gen và nhập đủ thông tin trước khi lưu.", { type: "warning" });
      return;
    }

    const payload: Omit<LedQuote, "id"> = {
      code: existingQuoteCode ?? generateQuoteCode(),
      quoteDate,
      customerId: typeof selectedCustomerId === "number" ? selectedCustomerId : undefined,
      customerName,
      projectName,
      contactName,
      company,
      ledProductId: selectedProduct.id,
      environment: selectedEnvironment,
      marginRate,
      vatRate,
      discountAmount,
      requestedWidth: formInputs.requestedWidth,
      requestedHeight: formInputs.requestedHeight,
      actualWidth: generatedQuote.actualWidth,
      actualHeight: generatedQuote.actualHeight,
      actualAreaM2: generatedQuote.actualAreaM2,
      moduleCols: generatedQuote.moduleCols,
      moduleRows: generatedQuote.moduleRows,
      totalModules: generatedQuote.totalModules,
      totalPowerSupplies: generatedQuote.totalPowerSupplies,
      totalReceivingCards: generatedQuote.totalReceivingCards,
      resolutionWidth: generatedQuote.resolutionWidth,
      resolutionHeight: generatedQuote.resolutionHeight,
      totalPixels: generatedQuote.totalPixels,
      diagonalInches: generatedQuote.diagonalInches,
      subtotal: generatedQuote.subtotal,
      beforeTax: generatedQuote.beforeTax,
      vatAmount: generatedQuote.vatAmount,
      grandTotal: generatedQuote.grandTotal,
      note,
      status: "draft",
      lineItems: generatedQuote.lineItems,
    };

    let id = quoteId;
    if (quoteId) {
      await db.ledQuotes.update(quoteId, payload);
    } else {
      id = await db.ledQuotes.add(payload as LedQuote);
    }

    notify("Đã lưu báo giá.", { type: "success" });
    redirect(`/led-quotes/${id}/show`);
  }, [company, contactName, customerName, discountAmount, existingQuoteCode, generatedQuote, marginRate, note, projectName, quoteDate, quoteId, redirect, selectedCustomerId, selectedEnvironment, selectedProduct, vatRate, formInputs, notify]);

  const previewQuote: Partial<LedQuote> = generatedQuote
    ? {
        quoteDate,
        customerName,
        projectName,
        note,
        company,
        requestedWidth: formInputs.requestedWidth,
        requestedHeight: formInputs.requestedHeight,
        actualWidth: generatedQuote.actualWidth,
        actualHeight: generatedQuote.actualHeight,
        actualAreaM2: generatedQuote.actualAreaM2,
        totalModules: generatedQuote.totalModules,
        totalPowerSupplies: generatedQuote.totalPowerSupplies,
        totalReceivingCards: generatedQuote.totalReceivingCards,
        resolutionWidth: generatedQuote.resolutionWidth,
        resolutionHeight: generatedQuote.resolutionHeight,
        totalPixels: generatedQuote.totalPixels,
        diagonalInches: generatedQuote.diagonalInches,
        beforeTax: generatedQuote.beforeTax,
        vatAmount: generatedQuote.vatAmount,
        grandTotal: generatedQuote.grandTotal,
        lineItems: generatedQuote.lineItems,
      }
    : {};

  const liveMetrics = useMemo(() => {
    if (!selectedProduct || formInputs.requestedHeight <= 0) {
      return null;
    }

    return calculateThreeStepWizardMetrics({
      surveyHeight: formInputs.requestedHeight,
      product: selectedProduct,
    });
  }, [selectedProduct, formInputs.requestedHeight]);

  const liveIssues = useMemo(() => {
    const issues: string[] = [];
    if (formInputs.requestedHeight <= 0) {
      issues.push("Cần nhập chiều cao khảo sát ban đầu lớn hơn 0.");
    }
    if (!selectedProduct) {
      issues.push("Cần chọn model LED.");
    }
    return issues;
  }, [formInputs.requestedHeight, selectedProduct]);

  const liveQuote = useMemo(() => {
    if (!selectedProduct || !liveMetrics || liveIssues.length > 0) {
      return null;
    }

    return buildQuoteFromSheetMetrics({
      metrics: liveMetrics,
      product: selectedProduct,
      marginRate,
      vatRate,
      discountAmount,
    });
  }, [discountAmount, liveIssues.length, liveMetrics, marginRate, selectedProduct, vatRate]);
  const previewResult = generatedQuote ?? liveQuote;

  const handleExportPdf = useCallback(async () => {
    if (!exportPreviewRef.current || !previewResult) {
      notify("Chưa có dữ liệu preview để xuất PDF.", { type: "warning" });
      return;
    }

    setIsExportingPdf(true);
    try {
      await exportLedQuoteElementToPdf({
        element: exportPreviewRef.current,
        filename: existingQuoteCode ?? generateQuoteCode(),
      });
      notify("Đã xuất file PDF.", { type: "success" });
    } catch (error) {
      notify(error instanceof Error ? error.message : "Không thể xuất PDF.", { type: "error" });
    } finally {
      setIsExportingPdf(false);
    }
  }, [existingQuoteCode, notify, previewResult]);

  const displayMetrics = generatedQuote
    ? {
        actualWidth: generatedQuote.actualWidth,
        actualHeight: generatedQuote.actualHeight,
        actualAreaM2: generatedQuote.actualAreaM2,
        moduleCols: generatedQuote.moduleCols,
        moduleRows: generatedQuote.moduleRows,
        totalModules: generatedQuote.totalModules,
        totalPowerSupplies: generatedQuote.totalPowerSupplies,
        totalReceivingCards: generatedQuote.totalReceivingCards,
        resolutionWidth: generatedQuote.resolutionWidth,
        resolutionHeight: generatedQuote.resolutionHeight,
        totalPixels: generatedQuote.totalPixels,
        diagonalInches: generatedQuote.diagonalInches,
      }
    : liveMetrics;

  return (
    <Box sx={{ margin: "5 auto", maxWidth: 1520, pb: 4 }}>
      <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 1 }}>
        <BackPageAction to="/led-quotes" />
      </Box>
      <Grid container spacing={1.75}>
        <Grid size={{ lg: 4, xs: 12 }}>
          <Card sx={{  overflow: "hidden", position: { lg: "sticky" }, top: { lg: 88 } }}>
            <Box sx={{ alignItems: "center", display: "flex", gap: 1, px: 2, py: 1.5 }}>
              <Typography fontSize={18} fontWeight={500}>THÔNG TIN BÁO GIÁ</Typography>
            </Box>
            <CardContent sx={{ p: 1.75 }}>
              <SectionTitle icon={<BusinessCenterIcon fontSize="small" />} title="1. THÔNG TIN KHÁCH HÀNG" />
              <Grid container spacing={1.5}>
                <Grid size={{ xs: 12 }}>
                  <TextField fullWidth label="Tên khách hàng" placeholder="Nhập tên khách hàng" size="small" value={customerName} onChange={(event) => setCustomerName(event.target.value)} />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField fullWidth label="Tên dự án" placeholder="Nhập tên dự án" size="small" value={projectName} onChange={(event) => setProjectName(event.target.value)} />
                </Grid>
              </Grid>

              <Divider sx={{ my: 2.25 }} />
              <SectionTitle icon={<HomeWorkOutlinedIcon fontSize="small" />} title="2. CẤU HÌNH KỸ THUẬT" />
              <Typography fontWeight={700} sx={{ mb: 0.75 }} variant="body2">Môi trường hiển thị</Typography>
              <Stack direction="row" spacing={1.25} sx={{ mb: 2 }}>
                <Button
                  onClick={() => {
                    setSelectedEnvironment("Trong nhà");
                    setGeneratedQuote(null);
                  }}
                  startIcon={<HomeWorkOutlinedIcon />}
                  size="small"
                  sx={{ borderRadius: 1, flex: 1, py: 0.9 }}
                  variant={selectedEnvironment === "Trong nhà" ? "contained" : "outlined"}
                >
                  Trong nhà
                </Button>
                <Button
                  onClick={() => {
                    setSelectedEnvironment("Ngoài trời");
                    setGeneratedQuote(null);
                  }}
                  startIcon={<WbSunnyOutlinedIcon />}
                  size="small"
                  sx={{ borderRadius: 1, flex: 1, py: 0.9 }}
                  variant={selectedEnvironment === "Ngoài trời" ? "contained" : "outlined"}
                >
                  Ngoài trời
                </Button>
              </Stack>

              <Stack spacing={1.5}>
                <Card sx={{ background: "#f8fbff", border: `1px solid ${BRAND_PRIMARY_BORDER}`, boxShadow: "none" }}>
                  <CardContent sx={{ p: 1.5 }}>
                    <SectionTitle title="BƯỚC 1. KÍCH THƯỚC YÊU CẦU" />
                    <Grid container spacing={1.5}>
                      <Grid size={{ xs: 6 }}>
                        <TextField
                          fullWidth
                          helperText="Tự động theo tỉ lệ 16:9"
                          label="Chiều rộng khảo sát (mm)"
                          size="small"
                          value={formInputs.requestedWidth}
                          InputProps={{ readOnly: true }}
                        />
                      </Grid>
                      <Grid size={{ xs: 6 }}>
                        <TextField
                          fullWidth
                          label="Chiều cao khảo sát (mm)"
                          placeholder="Nhập chiều cao khảo sát"
                          size="small"
                          type="number"
                          value={formInputs.requestedHeight}
                          onChange={(event) => {
                            const nextHeight = Number(event.target.value);
                            setFormInputs((current) => ({
                              ...current,
                              requestedHeight: nextHeight,
                              requestedWidth: deriveSurveyWidthFromHeight(nextHeight),
                            }));
                            setGeneratedQuote(null);
                          }}
                        />
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>

                <Card sx={{ background: "#fbffef", border: `1px solid ${BRAND_SECONDARY_BORDER}`, boxShadow: "none" }}>
                  <CardContent sx={{ p: 1.5 }}>
                    <SectionTitle  title="BƯỚC 2. CHỌN MODULE LED" />
                    <Grid container spacing={1.5}>
                      <Grid size={{ xs: 12 }}>
                        <TextField fullWidth label="Model LED" select size="small" value={selectedProductId} onChange={(event) => handleProductChange(Number(event.target.value))}>
                          {filteredProducts.map((product) => <MenuItem key={product.id} value={product.id}>{product.model} - {product.name}</MenuItem>)}
                        </TextField>
                      </Grid>
                      <Grid size={{ xs: 6 }}>
                        <TextField
                          fullWidth
                          label="Chiều rộng module (m)"
                          size="small"
                          value={selectedProduct ? formatMetersFromMm(selectedProduct.moduleWidth) : ""}
                          InputProps={{ readOnly: true }}
                        />
                      </Grid>
                      <Grid size={{ xs: 6 }}>
                        <TextField
                          fullWidth
                          label="Chiều cao module (m)"
                          size="small"
                          value={selectedProduct ? formatMetersFromMm(selectedProduct.moduleHeight) : ""}
                          InputProps={{ readOnly: true }}
                        />
                      </Grid>
                      <Grid size={{ xs: 6 }}>
                        <TextField
                          fullWidth
                          label="Độ phân giải rộng / module"
                          size="small"
                          value={selectedProduct?.pixelWidthPerModule ?? ""}
                          InputProps={{ readOnly: true }}
                        />
                      </Grid>
                      <Grid size={{ xs: 6 }}>
                        <TextField
                          fullWidth
                          label="Độ phân giải cao / module"
                          size="small"
                          value={selectedProduct?.pixelHeightPerModule ?? ""}
                          InputProps={{ readOnly: true }}
                        />
                      </Grid>
                      <Grid size={{ xs: 6 }}>
                        <TextField
                          fullWidth
                          label="Số cột rộng"
                          size="small"
                          value={displayMetrics?.moduleCols ?? ""}
                          InputProps={{ readOnly: true }}
                        />
                      </Grid>
                      <Grid size={{ xs: 6 }}>
                        <TextField
                          fullWidth
                          label="Số hàng cao"
                          size="small"
                          value={displayMetrics?.moduleRows ?? ""}
                          InputProps={{ readOnly: true }}
                        />
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>

                <Card sx={{ background: BRAND_SECONDARY_SOFT, border: `1px solid ${BRAND_SECONDARY_BORDER}`, boxShadow: "none" }}>
                  <CardContent sx={{ p: 1.5 }}>
                    <SectionTitle title="BƯỚC 3. THÔNG SỐ HOÀN CHỈNH" />
                    <Grid container spacing={1.25}>
                      <Grid size={{ xs: 6 }}><TextField fullWidth label="Chiều rộng hiển thị (m)" size="small" value={displayMetrics ? formatMetersFromMm(displayMetrics.actualWidth) : ""} InputProps={{ readOnly: true }} /></Grid>
                      <Grid size={{ xs: 6 }}><TextField fullWidth label="Chiều cao hiển thị (m)" size="small" value={displayMetrics ? formatMetersFromMm(displayMetrics.actualHeight) : ""} InputProps={{ readOnly: true }} /></Grid>
                      <Grid size={{ xs: 6 }}><TextField fullWidth label="Diện tích LED (m2)" size="small" value={displayMetrics ? displayMetrics.actualAreaM2.toFixed(2) : ""} InputProps={{ readOnly: true }} /></Grid>
                      <Grid size={{ xs: 6 }}><TextField fullWidth label="Số inch" size="small" value={displayMetrics?.diagonalInches ?? ""} InputProps={{ readOnly: true }} /></Grid>
                      <Grid size={{ xs: 6 }}><TextField fullWidth label="Độ phân giải rộng" size="small" value={displayMetrics?.resolutionWidth ?? ""} InputProps={{ readOnly: true }} /></Grid>
                      <Grid size={{ xs: 6 }}><TextField fullWidth label="Độ phân giải cao" size="small" value={displayMetrics?.resolutionHeight ?? ""} InputProps={{ readOnly: true }} /></Grid>
                      <Grid size={{ xs: 6 }}><TextField fullWidth label="Tổng số pixel" size="small" value={displayMetrics?.totalPixels ?? ""} InputProps={{ readOnly: true }} /></Grid>
                      <Grid size={{ xs: 6 }}><TextField fullWidth label="Tổng số module" size="small" value={displayMetrics?.totalModules ?? ""} InputProps={{ readOnly: true }} /></Grid>
                      <Grid size={{ xs: 6 }}><TextField fullWidth label="Tổng nguồn module" size="small" value={displayMetrics?.totalPowerSupplies ?? ""} InputProps={{ readOnly: true }} /></Grid>
                      <Grid size={{ xs: 6 }}><TextField fullWidth label="Tổng card tín hiệu" size="small" value={displayMetrics?.totalReceivingCards ?? ""} InputProps={{ readOnly: true }} /></Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Stack>

              <Divider sx={{ my: 2.25 }} />
              <SectionTitle icon={<AutoFixHighIcon fontSize="small" />} title="3. THÔNG SỐ KINH DOANH" />
              <Grid container spacing={1.5}>
                <Grid size={{ xs: 6 }}>
                  <TextField fullWidth label="Mức lợi nhuận mong muốn" size="small" type="number" value={marginRate} onChange={(event) => { setMarginRate(Number(event.target.value)); setGeneratedQuote(null); }} />
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <TextField fullWidth label="Thuế VAT (%)" size="small" type="number" value={vatRate} onChange={(event) => { setVatRate(Number(event.target.value)); setGeneratedQuote(null); }} />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField fullWidth label="Khách hàng" select size="small" value={selectedCustomerId} onChange={(event) => handleCustomerChange(Number(event.target.value))}>
                    {customers.map((customer) => <MenuItem key={customer.id} value={customer.id}>{customer.name}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <TextField fullWidth label="Người liên hệ" size="small" value={contactName} onChange={(event) => setContactName(event.target.value)} />
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <TextField fullWidth label="Đơn vị / Công ty" size="small" value={company} onChange={(event) => setCompany(event.target.value)} />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField fullWidth label="Ngày báo giá" size="small" type="date" value={quoteDate} onChange={(event) => setQuoteDate(event.target.value)} />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField fullWidth label="Điều khoản / Ghi chú" minRows={4} multiline size="small" value={note} onChange={(event) => setNote(event.target.value)} />
                </Grid>
              </Grid>

              {liveIssues.length > 0 ? (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  {liveIssues[0]}
                </Alert>
              ) : null}

              {/* <Button fullWidth onClick={handleGenerate} size="medium" startIcon={<AutoFixHighIcon />} sx={{ borderRadius: 2.5, mt: 2, py: 1.1 }} variant="contained">
                Tạo / Cập nhật báo giá
              </Button> */}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ lg: 8, xs: 12 }}>
          <Stack spacing={1.75}>
            <Card >
              <CardContent sx={{ p: 1.5 }}>
                <Stack direction={{ sm: "row", xs: "column" }} justifyContent="space-between" spacing={1.5}>
                  <Stack direction="row" spacing={1.25}>
                    <Button onClick={handleGenerate} size="small" startIcon={<AutoFixHighIcon />} >GEN</Button>
                    <Button disabled={!previewResult || isExportingPdf} onClick={handleExportPdf} size="small" startIcon={<PrintIcon />} >
                      {isExportingPdf ? "ĐANG XUẤT..." : "TẢI PDF"}
                    </Button>
                    <Button disabled={!generatedQuote} onClick={handleSave} size="small" startIcon={<SaveIcon />} >LƯU BÁO GIÁ</Button>
                  </Stack>
                  <Stack direction={{ sm: "row", xs: "column" }} spacing={1.25}>
                    <MiniStat label="Tổng module" value={String(displayMetrics?.totalModules ?? 0)} />
                    <MiniStat label="Tổng diện tích" value={`${displayMetrics ? displayMetrics.actualAreaM2.toFixed(2) : "0.00"} m²`} />
                    <MiniStat label="Độ phân giải" value={`${displayMetrics ? displayMetrics.resolutionWidth : 0} x ${displayMetrics ? displayMetrics.resolutionHeight : 0}`} />
                  </Stack>
                </Stack>
              </CardContent>
            </Card>

            <QuotePreview product={selectedProduct} quote={previewResult ? {
              ...previewQuote,
              actualWidth: previewResult.actualWidth,
              actualHeight: previewResult.actualHeight,
              actualAreaM2: previewResult.actualAreaM2,
              totalModules: previewResult.totalModules,
              totalPowerSupplies: previewResult.totalPowerSupplies,
              totalReceivingCards: previewResult.totalReceivingCards,
              resolutionWidth: previewResult.resolutionWidth,
              resolutionHeight: previewResult.resolutionHeight,
              totalPixels: previewResult.totalPixels,
              diagonalInches: previewResult.diagonalInches,
              beforeTax: previewResult.beforeTax,
              vatAmount: previewResult.vatAmount,
              grandTotal: previewResult.grandTotal,
              lineItems: previewResult.lineItems,
            } : previewQuote} />
            <div
              aria-hidden="true"
              style={{
                left: "-100000px",
                pointerEvents: "none",
                position: "fixed",
                top: 0,
                width: `${EXPORT_SHEET_WIDTH}px`,
                zIndex: -1,
              }}
            >
              <div ref={exportPreviewRef}>
                <StaticQuotePrintDom
                  product={selectedProduct}
                  quote={previewResult ? {
                    ...previewQuote,
                    actualWidth: previewResult.actualWidth,
                    actualHeight: previewResult.actualHeight,
                    actualAreaM2: previewResult.actualAreaM2,
                    totalModules: previewResult.totalModules,
                    totalPowerSupplies: previewResult.totalPowerSupplies,
                    totalReceivingCards: previewResult.totalReceivingCards,
                    resolutionWidth: previewResult.resolutionWidth,
                    resolutionHeight: previewResult.resolutionHeight,
                    totalPixels: previewResult.totalPixels,
                    diagonalInches: previewResult.diagonalInches,
                    beforeTax: previewResult.beforeTax,
                    vatAmount: previewResult.vatAmount,
                    grandTotal: previewResult.grandTotal,
                    lineItems: previewResult.lineItems,
                  } : previewQuote}
                />
              </div>
            </div>

            {generatedQuote ? (
              <Card sx={{ border: `1px solid ${BRAND_PRIMARY_BORDER}` }}>
                <CardContent sx={{ p: 1.75 }}>
                  <SectionTitle icon={<AutoFixHighIcon fontSize="small" />} title="Tóm tắt kết quả" />
                  <Grid container spacing={1.25}>
                    <Grid size={{ md: 4, sm: 6, xs: 12 }}><SummaryMetric label="Tổng số module" value={String(generatedQuote.totalModules)} /></Grid>
                    <Grid size={{ md: 4, sm: 6, xs: 12 }}><SummaryMetric label="Tổng nguồn" value={String(generatedQuote.totalPowerSupplies)} /></Grid>
                    <Grid size={{ md: 4, sm: 12, xs: 12 }}><SummaryMetric label="Tổng sau thuế" value={formatCurrency(generatedQuote.grandTotal)} /></Grid>
                  </Grid>
                </CardContent>
              </Card>
            ) : null}
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}

export function LedQuoteList() {
  return (
    <List sort={{ field: "quoteDate", order: "DESC" }}>
      <Datagrid rowClick="show">
        <RaTextField source="code"  label="Mã báo giá" />
        <RaTextField source="customerName" label="Tên khách hàng" />
        <DateField source="quoteDate" label="Ngày báo giá" />
        <NumberField options={{ maximumFractionDigits: 2 }} source="actualAreaM2" label="Diện tích thực tế (m²)" />
        <NumberField options={{ style: "currency", currency: "VND" }} source="grandTotal" label="Tổng cộng" />
        <RaTextField source="status" label="Trạng thái" />
        <EditButton />
      </Datagrid>
    </List>
  );
}

export function LedQuoteCreate() {
  return <QuoteBuilder mode="create" />;
}

export function LedQuoteEdit() {
  return <QuoteBuilder mode="edit" />;
}

export function LedQuoteShow() {
  function QuoteShowContent() {
    const record = useRecordContext<LedQuote>();
    const [product, setProduct] = useState<LedProduct | null>(null);
    const [isExportingPdf, setIsExportingPdf] = useState(false);
    const notify = useNotify();
    const exportPreviewRef = React.useRef<HTMLDivElement | null>(null);

    useEffect(() => {
      let active = true;

      if (!record?.ledProductId) {
        setProduct(null);
        return undefined;
      }

      db.ledProducts.get(record.ledProductId).then((result) => {
        if (active) {
          setProduct(result ?? null);
        }
      });

      return () => {
        active = false;
      };
    }, [record?.ledProductId]);

    if (!record) {
      return null;
    }

    const handleExportPdf = async () => {
      if (!exportPreviewRef.current) {
        notify("Chưa có dữ liệu preview để xuất PDF.", { type: "warning" });
        return;
      }

      setIsExportingPdf(true);
      try {
        await exportLedQuoteElementToPdf({
          element: exportPreviewRef.current,
          filename: record.code || `led-quote-${record.id}`,
        });
        notify("Đã xuất file PDF.", { type: "success" });
      } catch (error) {
        notify(error instanceof Error ? error.message : "Không thể xuất PDF.", { type: "error" });
      } finally {
        setIsExportingPdf(false);
      }
    };

    return (
      <SimpleShowLayout>
        <RaTextField source="code" label="Mã báo giá" />
        <RaTextField source="customerName" label="Tên khách hàng" />
        <RaTextField source="company" label="Tên công ty" />
        <NumberField options={{ maximumFractionDigits: 2 }} source="actualAreaM2" label="Diện tích thực tế (m²)" />
        <NumberField options={{ style: "currency", currency: "VND" }} source="grandTotal" label="Tổng cộng" />
        <Button disabled={isExportingPdf} onClick={handleExportPdf} startIcon={<PrintIcon />} variant="outlined">
          {isExportingPdf ? "Đang xuất PDF..." : "Tải PDF"}
        </Button>
        <QuotePreview product={product} quote={record} />
        <div
          aria-hidden="true"
          style={{
            left: "-100000px",
            pointerEvents: "none",
            position: "fixed",
            top: 0,
            width: `${EXPORT_SHEET_WIDTH}px`,
            zIndex: -1,
          }}
        >
          <div ref={exportPreviewRef}>
            <StaticQuotePrintDom product={product} quote={record} />
          </div>
        </div>
      </SimpleShowLayout>
    );
  }

  return (
    <Show actions={<ResourcePageActions showEdit to="/led-quotes" />}>
      <QuoteShowContent />
    </Show>
  );
}
