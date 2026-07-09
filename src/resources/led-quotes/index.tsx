import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import ApartmentIcon from "@mui/icons-material/Apartment";
import PrintIcon from "@mui/icons-material/Print";
import SaveIcon from "@mui/icons-material/Save";
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import WbSunnyOutlinedIcon from "@mui/icons-material/WbSunnyOutlined";
import { Alert, Box, Button, Card, CardContent, Divider, Grid, MenuItem, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField as MuiTextField, Typography } from "@mui/material";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Datagrid, DateField, EditButton, List, NumberField, Show, SimpleShowLayout, TextField as RaTextField, useNotify, useRecordContext, useRedirect } from "react-admin";
import { useParams } from "react-router-dom";

import { db } from "../../data/db";
import { ensureSeedData } from "../../data/seed";
import { CalculationResult, Customer, LedProduct, LedQuote, LedQuoteFormInputs, FormulaOverrides, SheetMetricKey } from "../../types";
import { formatCurrency } from "../../utils/currency";
import { generateQuoteCode } from "../../utils/ids";
import { buildQuoteFromSheetMetrics, calculateLedQuote } from "../../utils/led-calculator";
import { evaluateFormState, validateSheetMetrics } from "../../utils/led-sheet";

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
  name: "CÔNG TY TNHH LED SOLUTIONS",
  address: "Địa chỉ: 123 Đường ABC, Quận 1, TP. Hồ Chí Minh",
  contact: "Hotline: 0909 123 456 | Email: info@ledsolutions.vn",
  website: "Website: www.ledsolutions.vn",
};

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
      <Typography fontSize={16} fontWeight={800}>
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
      '& .MuiFilledInput-root': {
        alignItems: 'flex-end',
        background: '#eef2f8',
        border: '1px solid transparent',
        minHeight: 56,
        overflow: 'hidden',
        transition: 'border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease',
      },
      '& .MuiFilledInput-root:hover': {
        background: '#e8edf5',
      },
      '& .MuiFilledInput-root.Mui-focused': {
        background: '#f4f7fc',
        borderColor: BRAND_SECONDARY,
        boxShadow: '0 0 0 3px rgba(230, 126, 34, 0.12)',
      },
      '& .MuiFilledInput-root:before': {
        borderBottom: '1px solid #adc0dd',
      },
      '& .MuiFilledInput-root:hover:not(.Mui-disabled, .Mui-error):before': {
        borderBottom: '1px solid #93acd2',
      },
      '& .MuiFilledInput-root:after': {
        borderBottom: `2px solid ${BRAND_SECONDARY}`,
      },
      '& .MuiFilledInput-input': {
        fontSize: 14,
        lineHeight: 1.35,
        padding: '28px 12px 10px',
      },
      '& .MuiInputLabel-root': {
        color: '#5f6b7a',
        fontSize: 12,
        left: 12,
        transform: 'translate(0, 10px) scale(1)',
      },
      '& .MuiInputLabel-root.Mui-focused': {
        color: '#4b5563',
      },
      '& .MuiInputLabel-root.MuiInputLabel-shrink': {
        transform: 'translate(0, 8px) scale(0.9)',
      },
      '& .MuiFormHelperText-root': {
        fontSize: 11,
        marginLeft: 0,
        marginTop: 6,
      },
      '& .MuiSelect-select': {
        minHeight: '0 !important',
      },
      '& .MuiInputBase-input::placeholder': {
        color: '#94a3b8',
        opacity: 1,
      },
      ...(props.sx || {}),
    }}
  />
);

function QuotePreview({ quote, product }: { quote: Partial<LedQuote>; product?: LedProduct | null }) {
  const lineItems = quote.lineItems ?? [];
  return (
    <Box className="print-sheet" sx={{ background: "#fff", border: `1px solid ${BRAND_PRIMARY_BORDER}`, color: "#111", p: { sm: 2.25, xs: 1.5 } }}>
      <Stack direction={{ sm: "row", xs: "column" }} justifyContent="space-between" spacing={1.5} sx={{ borderBottom: `2px solid ${BRAND_SECONDARY}`, pb: 1.75 }}>
        <Stack direction="row" spacing={2}>
          <Box sx={{ alignItems: "center", background: `linear-gradient(180deg, ${BRAND_SECONDARY_SOFT} 0%, #fde3c8 100%)`, color: BRAND_SECONDARY, display: "flex", height: 60, justifyContent: "center", width: 60 }}>
            <ApartmentIcon sx={{ fontSize: 36 }} />
          </Box>
          <Box>
            <Typography fontSize={20} fontWeight={800} sx={{ color: BRAND_PRIMARY, letterSpacing: 0.3 }}>
              {COMPANY_INFO.name}
            </Typography>
            <Typography fontSize={13} variant="body2">{COMPANY_INFO.address}</Typography>
            <Typography fontSize={13} variant="body2">{COMPANY_INFO.contact}</Typography>
            <Typography fontSize={13} variant="body2">{COMPANY_INFO.website}</Typography>
          </Box>
        </Stack>
        <Box sx={{ alignSelf: "flex-start", background: BRAND_PRIMARY_SOFT, border: `1px solid ${BRAND_PRIMARY_BORDER}`, borderRadius: 2, minWidth: 176, p: 1.25 }}>
          <Typography fontSize={13} fontWeight={700} variant="body2">Số báo giá: {quote.code ?? "BG240501"}</Typography>
          <Typography fontSize={13} sx={{ mt: 0.5 }} variant="body2">Ngày báo giá: {quote.quoteDate ?? "-"}</Typography>
        </Box>
      </Stack>

      <Typography align="center" fontSize={{ sm: 28, xs: 24 }} fontWeight={500} sx={{ color: "#0f172a", mt: 2 }} variant="h4">
        BẢNG CHÀO GIÁ MÀN HÌNH LED 
      </Typography>

      <Stack direction={{ sm: "row", xs: "column" }} justifyContent="space-between" sx={{ mb: 2, mt: 1.75 }} spacing={1.5}>
        <Box>
          <Typography fontSize={13} variant="body2">Kính gửi: {quote.customerName ?? "Quý khách hàng"}</Typography>
          <Typography fontSize={13} sx={{ mt: 0.35 }} variant="body2">Tên dự án: {quote.projectName ?? "-"}</Typography>
        </Box>
        <Typography fontSize={13} maxWidth={420} variant="body2">
          Chúng tôi xin gửi đến Quý khách hàng bảng báo giá chi tiết cho phương án màn hình LED như sau:
        </Typography>
      </Stack>

      <Table size="small" sx={{ mb: 2 }}>
        <TableHead>
          <TableRow sx={{ background: BRAND_PRIMARY_SOFT }}>
            <TableCell align="center" colSpan={4} sx={{ color: BRAND_PRIMARY, fontWeight: 700 }}>THÔNG SỐ KỸ THUẬT TỔNG QUAN</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>Thương hiệu</TableCell>
            <TableCell>{product?.brand ?? "-"}</TableCell>
            <TableCell>Kích thước hiển thị (W x H)</TableCell>
            <TableCell sx={{ color: "error.main", fontWeight: 700 }}>{quote.actualWidth ?? 0} x {quote.actualHeight ?? 0}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Xuất xứ</TableCell>
            <TableCell>{product?.origin ?? "-"}</TableCell>
            <TableCell>Tổng diện tích (m2)</TableCell>
            <TableCell sx={{ color: "error.main", fontWeight: 700 }}>{quote.actualAreaM2 ?? 0}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Model LED</TableCell>
            <TableCell>{product?.model ?? "-"}</TableCell>
            <TableCell>Kích thước (inch)</TableCell>
            <TableCell sx={{ color: "error.main", fontWeight: 700 }}>{quote.diagonalInches ?? 0}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Điểm ảnh LED</TableCell>
            <TableCell>{product?.ledPoint ?? "-"}</TableCell>
            <TableCell>Độ phân giải</TableCell>
            <TableCell sx={{ color: "error.main", fontWeight: 700 }}>{quote.resolutionWidth ?? 0} x {quote.resolutionHeight ?? 0}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Môi trường hoạt động</TableCell>
            <TableCell>{product?.environment ?? "-"}</TableCell>
            <TableCell>Tổng số module</TableCell>
            <TableCell sx={{ color: "error.main", fontWeight: 700 }}>{quote.totalModules ?? 0}</TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <Table size="small">
        <TableHead>
          <TableRow sx={{ background: BRAND_PRIMARY_SOFT }}>
            <TableCell align="center" colSpan={6} sx={{ color: BRAND_PRIMARY, fontWeight: 700 }}>CHI TIẾT BÁO GIÁ</TableCell>
          </TableRow>
          <TableRow>
            <TableCell sx={{ fontWeight: 700 }}>STT</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>DANH MỤC SẢN PHẨM</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>ĐVT</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>SỐ LƯỢNG</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>ĐƠN GIÁ BÁN (VND)</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>THÀNH TIỀN (VND)</TableCell>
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
            <TableCell sx={{ fontWeight: 700 }}>TỔNG CỘNG TRƯỚC VAT</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>{formatCurrency(quote.beforeTax ?? 0)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell colSpan={4} />
            <TableCell sx={{ fontWeight: 700 }}>THUẾ VAT</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>{formatCurrency(quote.vatAmount ?? 0)}</TableCell>
          </TableRow>
          <TableRow sx={{ background: BRAND_PRIMARY }}>
            <TableCell colSpan={4} />
            <TableCell sx={{ color: "#fff", fontWeight: 800 }}>TỔNG CỘNG THANH TOÁN</TableCell>
            <TableCell sx={{ color: "#fff", fontWeight: 800 }}>{formatCurrency(quote.grandTotal ?? 0)}</TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <Box sx={{ background: BRAND_PRIMARY_SOFT, border: `1px solid ${BRAND_PRIMARY_BORDER}`, borderRadius: 2, display: "grid", gap: 2, gridTemplateColumns: { sm: "1.4fr 1fr 1fr", xs: "1fr" }, mt: 1.75, p: 1.75 }}>
        <Box>
          <Typography fontWeight={700} sx={{ color: BRAND_PRIMARY }} variant="body2">ĐIỀU KHOẢN THƯƠNG MẠI</Typography>
          <Typography component="div" fontSize={13} sx={{ mt: 1 }} variant="body2">
            • {quote.note ?? "Bảo hành 24 tháng. Thi công trong 5-7 ngày."}
          </Typography>
          <Typography component="div" fontSize={13} variant="body2">• Thanh toán: 50% khi ký hợp đồng, 50% còn lại khi nghiệm thu.</Typography>
          <Typography component="div" fontSize={13} variant="body2">• Báo giá có hiệu lực trong vòng 15 ngày.</Typography>
        </Box>
        <Box sx={{ textAlign: "center" }}>
          <Typography fontWeight={700} variant="body2">ĐẠI DIỆN CÔNG TY</Typography>
          <Typography variant="caption">(Ký, ghi rõ họ tên)</Typography>
          <Box sx={{ height: 72 }} />
          <Divider />
        </Box>
        <Box sx={{ textAlign: "center" }}>
          <Typography fontWeight={700} variant="body2">ĐẠI DIỆN KHÁCH HÀNG</Typography>
          <Typography variant="caption">(Ký, ghi rõ họ tên)</Typography>
          <Box sx={{ height: 72 }} />
          <Divider />
        </Box>
      </Box>
    </Box>
  );
}

const FORMULA_FIELDS: Array<{ key: SheetMetricKey; label: string; defaultFormula: string }> = [
  { key: "actualWidth", label: "Chiều rộng thực tế (mm)", defaultFormula: "moduleCols * moduleWidth" },
  { key: "actualHeight", label: "Chiều cao thực tế (mm)", defaultFormula: "moduleRows * moduleHeight" },
  { key: "actualAreaM2", label: "Diện tích thực tế (m2)", defaultFormula: "(actualWidth * actualHeight) / 1000000" },
  { key: "moduleCols", label: "Số cột module", defaultFormula: "moduleColsInput > 0 ? moduleColsInput : Math.ceil(requestedWidth / moduleWidth)" },
  { key: "moduleRows", label: "Số hàng module", defaultFormula: "moduleRowsInput > 0 ? moduleRowsInput : Math.ceil(requestedHeight / moduleHeight)" },
  { key: "totalModules", label: "Tổng số module", defaultFormula: "moduleCols * moduleRows" },
  { key: "totalPowerSupplies", label: "Tổng số nguồn", defaultFormula: "Math.ceil(totalModules / maxModulesPerPSU)" },
  { key: "totalReceivingCards", label: "Tổng số card", defaultFormula: "Math.ceil(totalModules / maxModulesPerCard)" },
  { key: "resolutionWidth", label: "Độ phân giải rộng (pixel)", defaultFormula: "moduleCols * pixelWidthPerModule" },
  { key: "resolutionHeight", label: "Độ phân giải cao (pixel)", defaultFormula: "moduleRows * pixelHeightPerModule" },
  { key: "totalPixels", label: "Tổng số pixel", defaultFormula: "resolutionWidth * resolutionHeight" },
  { key: "diagonalInches", label: "Kích thước chéo (inch)", defaultFormula: "Math.sqrt(actualWidth * actualWidth + actualHeight * actualHeight) / 25.4" },
];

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
    requestedWidth: 2655,
    requestedHeight: 1500,
    moduleColsInput: 0,
    moduleRowsInput: 0,
    moduleWidth: 0,
    moduleHeight: 0,
    pixelWidthPerModule: 0,
    pixelHeightPerModule: 0,
    maxModulesPerPSU: 0,
    maxModulesPerCard: 0,
  });
  const [formulaOverrides, setFormulaOverrides] = useState<FormulaOverrides>({});
  const [generatedQuote, setGeneratedQuote] = useState<CalculationResult | null>(null);
  const [parityStatus, setParityStatus] = useState<{ matches: boolean; message: string } | null>(null);
  const [existingQuoteCode, setExistingQuoteCode] = useState<string | null>(null);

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
        setFormInputs((current) => ({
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
    setParityStatus(null);
    setFormulaOverrides({});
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

    const metrics = evaluateFormState(formInputs, formulaOverrides);
    const validationIssues = validateSheetMetrics(metrics);

    if (validationIssues.length > 0) {
      notify(
        `Cần kiểm tra lại: ${validationIssues.map((issue) => issue.label).join(", ")}.`,
        { type: "warning" },
      );
      return;
    }

    const result = buildQuoteFromSheetMetrics({
      metrics,
      product: selectedProduct,
      marginRate,
      vatRate,
      discountAmount,
    });

    const parity = calculateLedQuote({
      width: metrics.requestedWidth,
      height: metrics.requestedHeight,
      marginRate,
      vatRate,
      discountAmount,
      product: selectedProduct,
    });

    const matches =
      parity.totalModules === result.totalModules &&
      parity.totalPowerSupplies === result.totalPowerSupplies &&
      parity.totalReceivingCards === result.totalReceivingCards &&
      parity.resolutionWidth === result.resolutionWidth &&
      parity.resolutionHeight === result.resolutionHeight;

    setGeneratedQuote(result);
    setParityStatus({
      matches,
      message: matches ? "Kết quả form khớp với logic LED hiện tại." : "Kết quả form khác với logic LED hiện tại.",
    });
    notify("Đã Gen dữ liệu báo giá.", { type: "success" });
  }, [selectedProduct, formInputs, formulaOverrides, marginRate, vatRate, discountAmount, notify]);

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

  const liveMetrics = evaluateFormState(formInputs, formulaOverrides);
  const liveIssues = validateSheetMetrics(liveMetrics);
  const liveSuggestionCols = Math.ceil((formInputs.requestedWidth || 0) / (formInputs.moduleWidth || 1));
  const liveSuggestionRows = Math.ceil((formInputs.requestedHeight || 0) / (formInputs.moduleHeight || 1));
  const liveQuote = useMemo(() => {
    if (!selectedProduct || liveIssues.length > 0) {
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
  const previewResult = liveQuote ?? generatedQuote;

  return (
    <Box sx={{ margin: "5 auto", maxWidth: 1520, pb: 4 }}>
      <Grid container spacing={1.75}>
        <Grid size={{ lg: 4, xs: 12 }}>
          <Card sx={{  overflow: "hidden", position: { lg: "sticky" }, top: { lg: 88 } }}>
            <Box sx={{ alignItems: "center", display: "flex", gap: 1, px: 2, py: 1.5 }}>
              <Typography fontSize={18} fontWeight={800}>THÔNG TIN BÁO GIÁ</Typography>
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
              <SectionTitle icon={<HomeWorkOutlinedIcon fontSize="small" />} title="2. THÔNG SỐ KỸ THUẬT" />
              <Typography fontWeight={700} sx={{ mb: 0.75 }} variant="body2">Môi trường</Typography>
              <Stack direction="row" spacing={1.25} sx={{ mb: 2 }}>
                <Button
                  onClick={() => setSelectedEnvironment("Trong nhà")}
                  startIcon={<HomeWorkOutlinedIcon />}
                  size="small"
                  sx={{ borderRadius: 2, flex: 1, py: 0.9 }}
                  variant={selectedEnvironment === "Trong nhà" ? "contained" : "outlined"}
                >
                  Indoor
                </Button>
                <Button
                  onClick={() => setSelectedEnvironment("Ngoài trời")}
                  startIcon={<WbSunnyOutlinedIcon />}
                  size="small"
                  sx={{ borderRadius: 2, flex: 1, py: 0.9 }}
                  variant={selectedEnvironment === "Ngoài trời" ? "contained" : "outlined"}
                >
                  Outdoor
                </Button>
              </Stack>

              <Grid container spacing={1.5}>
                <Grid size={{ xs: 12 }}>
                  <TextField fullWidth label="Model LED" select size="small" value={selectedProductId} onChange={(event) => handleProductChange(Number(event.target.value))}>
                    {filteredProducts.map((product) => <MenuItem key={product.id} value={product.id}>{product.model} - {product.name}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <TextField fullWidth label="Chiều rộng (mm)" placeholder="Nhập chiều rộng" size="small" type="number" value={formInputs.requestedWidth} onChange={(event) => setFormInputs((current) => ({ ...current, requestedWidth: Number(event.target.value) }))} />
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <TextField fullWidth label="Chiều cao (mm)" placeholder="Nhập chiều cao" size="small" type="number" value={formInputs.requestedHeight} onChange={(event) => setFormInputs((current) => ({ ...current, requestedHeight: Number(event.target.value) }))} />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField fullWidth helperText={`Gợi ý: ${Number.isFinite(liveSuggestionCols) ? liveSuggestionCols : 0} cột`} label="Số cột module (Width)" size="small" type="number" value={formInputs.moduleColsInput} onChange={(event) => setFormInputs((current) => ({ ...current, moduleColsInput: Number(event.target.value) }))} />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField fullWidth helperText={`Gợi ý: ${Number.isFinite(liveSuggestionRows) ? liveSuggestionRows : 0} hàng`} label="Số hàng module (Height)" size="small" type="number" value={formInputs.moduleRowsInput} onChange={(event) => setFormInputs((current) => ({ ...current, moduleRowsInput: Number(event.target.value) }))} />
                </Grid>
              </Grid>

              <Box sx={{ background: BRAND_SECONDARY_SOFT, border: `1px solid ${BRAND_SECONDARY_BORDER}`, mt: 1.75, p: 1.25 }}>
                <Typography fontWeight={700} sx={{ color: BRAND_PRIMARY, mb: 0.75 }} variant="body2">
                  Kích thước hiển thị thực tế (mm)
                </Typography>
                <Typography fontSize={13} variant="body2">
                  Rộng: {Number.isFinite(liveMetrics.actualWidth) ? liveMetrics.actualWidth : 0} mm
                  {"  "} x {"  "}
                  Cao: {Number.isFinite(liveMetrics.actualHeight) ? liveMetrics.actualHeight : 0} mm
                  {"  "} | {"  "}
                  Diện tích: {Number.isFinite(liveMetrics.actualAreaM2) ? liveMetrics.actualAreaM2.toFixed(2) : "0.00"} m²
                </Typography>
                <Typography fontSize={13} sx={{ mt: 0.35 }} variant="body2">
                  Tổng số tấm module: {Number.isFinite(liveMetrics.totalModules) ? liveMetrics.totalModules : 0} tấm
                </Typography>
              </Box>

              <Divider sx={{ my: 2.25 }} />
              <SectionTitle icon={<AutoFixHighIcon fontSize="small" />} title="3. THÔNG SỐ KINH DOANH" />
              <Grid container spacing={1.5}>
                <Grid size={{ xs: 6 }}>
                  <TextField fullWidth label="Mức lợi nhuận gộp mong muốn (%)" size="small" type="number" value={marginRate} onChange={(event) => setMarginRate(Number(event.target.value))} />
                </Grid>
                <Grid size={{ xs: 6 }}>
                  <TextField fullWidth label="Thuế VAT (%)" size="small" type="number" value={vatRate} onChange={(event) => setVatRate(Number(event.target.value))} />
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
                  {liveIssues[0].label}
                </Alert>
              ) : null}

              <Button fullWidth onClick={handleGenerate} size="medium" startIcon={<AutoFixHighIcon />} sx={{ borderRadius: 2.5, mt: 2, py: 1.1 }} variant="contained">
                Tạo / Cập nhật báo giá
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ lg: 8, xs: 12 }}>
          <Stack spacing={1.75}>
            <Card sx={{ border: `1px solid ${BRAND_PRIMARY_BORDER}`, borderRadius: 3 }}>
              <CardContent sx={{ p: 1.5 }}>
                <Stack direction={{ sm: "row", xs: "column" }} justifyContent="space-between" spacing={1.5}>
                  <Stack direction="row" spacing={1.25}>
                    <Button onClick={handleGenerate} size="small" startIcon={<AutoFixHighIcon />} variant="contained">GEN</Button>
                    <Button disabled={!previewResult} onClick={() => window.print()} size="small" startIcon={<PrintIcon />} variant="outlined">TẢI PDF</Button>
                    <Button disabled={!generatedQuote} onClick={handleSave} size="small" startIcon={<SaveIcon />} variant="outlined">LƯU BÁO GIÁ</Button>
                  </Stack>
                  <Stack direction={{ sm: "row", xs: "column" }} spacing={1.25}>
                    <MiniStat label="Tổng module" value={String(Number.isFinite(liveMetrics.totalModules) ? liveMetrics.totalModules : 0)} />
                    <MiniStat label="Tổng diện tích" value={`${Number.isFinite(liveMetrics.actualAreaM2) ? liveMetrics.actualAreaM2.toFixed(2) : "0.00"} m²`} />
                    <MiniStat label="Độ phân giải" value={`${Number.isFinite(liveMetrics.resolutionWidth) ? liveMetrics.resolutionWidth : 0} x ${Number.isFinite(liveMetrics.resolutionHeight) ? liveMetrics.resolutionHeight : 0}`} />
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

            <Card sx={{ border: `1px solid ${BRAND_PRIMARY_BORDER}`, borderRadius: 3 }}>
              <CardContent sx={{ p: 1.75 }}>
                <SectionTitle icon={<DescriptionOutlinedIcon fontSize="small" />} title="Công thức tính toán" />
                <Grid container spacing={1.25}>
                  {FORMULA_FIELDS.map((field) => (
                    <Grid key={field.key} size={{ md: 6, xs: 12 }}>
                      <TextField
                        fullWidth
                        label={field.label}
                        size="small"
                        value={formulaOverrides[field.key] ?? field.defaultFormula}
                        onChange={(event) => setFormulaOverrides((current) => ({ ...current, [field.key]: event.target.value }))}
                        helperText="Dùng công thức JS với tên biến từ các trường phía trên"
                      />
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>

            {generatedQuote ? (
              <Card sx={{ border: `1px solid ${BRAND_PRIMARY_BORDER}` }}>
                <CardContent sx={{ p: 1.75 }}>
                  <SectionTitle icon={<AutoFixHighIcon fontSize="small" />} title="Tóm tắt kết quả" />
                  <Grid container spacing={1.25}>
                    <Grid size={{ md: 4, sm: 6, xs: 12 }}><SummaryMetric label="Tổng số module" value={String(generatedQuote.totalModules)} /></Grid>
                    <Grid size={{ md: 4, sm: 6, xs: 12 }}><SummaryMetric label="Tổng nguồn" value={String(generatedQuote.totalPowerSupplies)} /></Grid>
                    <Grid size={{ md: 4, sm: 12, xs: 12 }}><SummaryMetric label="Tổng sau thuế" value={formatCurrency(generatedQuote.grandTotal)} /></Grid>
                  </Grid>
                  {parityStatus ? (
                    <Typography color={parityStatus.matches ? "success.main" : "warning.main"} sx={{ mt: 2 }} variant="body2">
                      {parityStatus.message}
                    </Typography>
                  ) : null}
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
        <RaTextField source="code" />
        <RaTextField source="customerName" />
        <DateField source="quoteDate" />
        <NumberField options={{ maximumFractionDigits: 2 }} source="actualAreaM2" />
        <NumberField options={{ style: "currency", currency: "VND" }} source="grandTotal" />
        <RaTextField source="status" />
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

    return (
      <SimpleShowLayout>
        <RaTextField source="code" />
        <RaTextField source="customerName" />
        <RaTextField source="company" />
        <NumberField options={{ maximumFractionDigits: 2 }} source="actualAreaM2" />
        <NumberField options={{ style: "currency", currency: "VND" }} source="grandTotal" />
        <Button onClick={() => window.print()} startIcon={<PrintIcon />} variant="outlined">
          Tải PDF
        </Button>
        <QuotePreview product={product} quote={record} />
      </SimpleShowLayout>
    );
  }

  return (
    <Show>
      <QuoteShowContent />
    </Show>
  );
}
