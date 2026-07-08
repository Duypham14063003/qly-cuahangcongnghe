import PrintIcon from "@mui/icons-material/Print";
import SaveIcon from "@mui/icons-material/Save";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Grid,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import {
  Create,
  Datagrid,
  DateField,
  Edit,
  EditButton,
  List,
  NumberField,
  Show,
  SimpleShowLayout,
  TextField as RaTextField,
  useNotify,
  useRedirect,
  useRefresh,
} from "react-admin";

import { db } from "../../data/db";
import { ensureSeedData } from "../../data/seed";
import { CalculationResult, Customer, LedProduct, LedQuote } from "../../types";
import { formatCurrency } from "../../utils/currency";
import { generateQuoteCode } from "../../utils/ids";
import { calculateLedQuote } from "../../utils/led-calculator";

function SummaryMetric({ label, value }: { label: string; value: string }) {
  return (
    <Box
      sx={{
        background: "#FFF7CC",
        border: "1px solid #E8D35B",
        minHeight: 88,
        p: 1.5,
      }}
    >
      <Typography fontWeight={700} variant="body2">
        {label}
      </Typography>
      <Typography color="error.main" sx={{ mt: 1 }} variant="h6">
        {value}
      </Typography>
    </Box>
  );
}

function QuotePreview({ quote, product }: { quote: Partial<LedQuote>; product?: LedProduct }) {
  const lineItems = quote.lineItems ?? [];
  return (
    <Box className="print-sheet" sx={{ background: "#fff", color: "#111", p: 3 }}>
      <Typography align="center" fontWeight={700} variant="h6">
        BẢNG CHÀO GIÁ MÀN HÌNH LED CHUYÊN DỤNG
      </Typography>
      <Typography align="right" sx={{ mb: 2, mt: 2 }} variant="body2">
        Kính gửi: Quý khách hàng
      </Typography>

      <Box sx={{ display: "grid", gap: 0, gridTemplateColumns: "1fr 1fr", mb: 2 }}>
        <Table size="small">
          <TableBody>
            <TableRow>
              <TableCell>Công ty</TableCell>
              <TableCell>Công ty TNHH Thương Mại Công Nghệ Miền Nam</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Điện thoại</TableCell>
              <TableCell>Trần Thiện Tín</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Địa chỉ</TableCell>
              <TableCell>04 Chu Văn An, Phường Bình Thạnh, TP.HCM</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Mã số thuế</TableCell>
              <TableCell>315175652</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Website</TableCell>
              <TableCell>www.congnghemiennam.vn</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <Box sx={{ p: 2 }}>
          <Typography variant="body2">
            Trên cơ sở yêu cầu báo giá của Quý khách hàng, chúng tôi xin gửi đến quý khách hàng báo giá các hàng hóa,
            vật tư như sau.
          </Typography>
        </Box>
      </Box>

      <Table size="small" sx={{ mb: 2 }}>
        <TableHead>
          <TableRow sx={{ background: "#FFF200" }}>
            <TableCell align="center" colSpan={4} sx={{ fontWeight: 700 }}>
              THONG TIN TONG QUAN MAN HINH LED
              
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>Thương hiệu</TableCell>
            <TableCell>{product?.brand ?? "-"}</TableCell>
            <TableCell>Kích thước hiển thị (W x H)</TableCell>
            <TableCell sx={{ color: "error.main", fontWeight: 700 }}>
              {quote.actualWidth ?? 0} x {quote.actualHeight ?? 0}
            </TableCell>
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
            <TableCell sx={{ color: "error.main", fontWeight: 700 }}>
              {quote.resolutionWidth ?? 0} x {quote.resolutionHeight ?? 0}
            </TableCell>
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
          <TableRow sx={{ background: "#FFF200" }}>
            <TableCell align="center" colSpan={6} sx={{ fontWeight: 700 }}>
              THONG TIN CHI TIET
              
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell sx={{ fontWeight: 700 }}>STT</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Danh mục sản phẩm</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Đơn vị tính</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Số lượng</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Đơn giá</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Thành tiền</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {lineItems.map((item, index) => (
            <TableRow key={`${item.label}-${index}`}>
              <TableCell>{index + 1}</TableCell>
              <TableCell>
                <Typography fontWeight={700} variant="body2">
                  {item.label}
                </Typography>
                {item.description ? <Typography variant="caption">{item.description}</Typography> : null}
              </TableCell>
              <TableCell>{item.unit}</TableCell>
              <TableCell>{item.quantity}</TableCell>
              <TableCell>{formatCurrency(item.unitPrice)}</TableCell>
              <TableCell>{formatCurrency(item.amount)}</TableCell>
            </TableRow>
          ))}
          <TableRow>
            <TableCell colSpan={5} sx={{ fontWeight: 700 }}>
              Tổng trước thuế
            </TableCell>
            <TableCell sx={{ fontWeight: 700 }}>{formatCurrency(quote.beforeTax ?? 0)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell colSpan={5} sx={{ fontWeight: 700 }}>
              VAT
            </TableCell>
            <TableCell sx={{ fontWeight: 700 }}>{formatCurrency(quote.vatAmount ?? 0)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell colSpan={5} sx={{ color: "error.main", fontWeight: 700 }}>
              Tổng thanh toán
            </TableCell>
            <TableCell sx={{ color: "error.main", fontWeight: 700 }}>
              {formatCurrency(quote.grandTotal ?? 0)}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <Typography sx={{ mt: 2 }} variant="body2">
        Ghi chú: Bảo hành 24 tháng. Thời gian thi công 5-7 ngày. Điều kiện thanh toán linh hoạt theo hợp đồng.
      </Typography>
    </Box>
  );
}

function QuoteBuilder() {
  const notify = useNotify();
  const redirect = useRedirect();
  const refresh = useRefresh();
  const [products, setProducts] = useState<LedProduct[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<number>(1);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | "">("");
  const [quoteDate, setQuoteDate] = useState(new Date().toISOString().slice(0, 10));
  const [customerName, setCustomerName] = useState("");
  const [contactName, setContactName] = useState("");
  const [company, setCompany] = useState("");
  const [requestedWidth, setRequestedWidth] = useState(2655);
  const [requestedHeight, setRequestedHeight] = useState(1500);
  const [vatRate, setVatRate] = useState(10);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [note, setNote] = useState("Bảo hành 24 tháng. Thời gian thi công 5-7 ngày.");

  useEffect(() => {
    ensureSeedData().then(async () => {
      const [productRows, customerRows] = await Promise.all([db.ledProducts.toArray(), db.customers.toArray()]);
      setProducts(productRows);
      setCustomers(customerRows);
      if (customerRows[0]) {
        setSelectedCustomerId(customerRows[0].id);
        setCustomerName(customerRows[0].name);
        setContactName(customerRows[0].name);
        setCompany(customerRows[0].company);
      }
      if (productRows[0]) {
        setSelectedProductId(productRows[0].id);
      }
    });
  }, []);

  const selectedProduct = products.find((product) => product.id === selectedProductId);
  const calculation = useMemo<CalculationResult | null>(() => {
    if (!selectedProduct || requestedWidth <= 0 || requestedHeight <= 0) {
      return null;
    }
    return calculateLedQuote({
      width: requestedWidth,
      height: requestedHeight,
      vatRate,
      discountAmount,
      product: selectedProduct,
    });
  }, [discountAmount, requestedHeight, requestedWidth, selectedProduct, vatRate]);

  const handleCustomerChange = (value: number) => {
    setSelectedCustomerId(value);
    const customer = customers.find((item) => item.id === value);
    if (customer) {
      setCustomerName(customer.name);
      setContactName(customer.name);
      setCompany(customer.company);
    }
  };

  const handleSave = async () => {
    if (!selectedProduct || !calculation || !customerName.trim()) {
      notify("Cần chọn sản phẩm và nhập tên khách hàng.", { type: "warning" });
      return;
    }

    const record: Omit<LedQuote, "id"> = {
      code: generateQuoteCode(),
      quoteDate,
      customerId: typeof selectedCustomerId === "number" ? selectedCustomerId : undefined,
      customerName,
      contactName,
      company,
      ledProductId: selectedProduct.id,
      vatRate,
      discountAmount,
      requestedWidth,
      requestedHeight,
      actualWidth: calculation.actualWidth,
      actualHeight: calculation.actualHeight,
      actualAreaM2: calculation.actualAreaM2,
      moduleCols: calculation.moduleCols,
      moduleRows: calculation.moduleRows,
      totalModules: calculation.totalModules,
      totalPowerSupplies: calculation.totalPowerSupplies,
      totalReceivingCards: calculation.totalReceivingCards,
      resolutionWidth: calculation.resolutionWidth,
      resolutionHeight: calculation.resolutionHeight,
      totalPixels: calculation.totalPixels,
      diagonalInches: calculation.diagonalInches,
      subtotal: calculation.subtotal,
      beforeTax: calculation.beforeTax,
      vatAmount: calculation.vatAmount,
      grandTotal: calculation.grandTotal,
      note,
      status: "draft",
      lineItems: calculation.lineItems,
    };

    const id = await db.ledQuotes.add(record as LedQuote);
    notify("Đã lưu báo giá mới.", { type: "success" });
    refresh();
    redirect(`/led-quotes/${id}/show`);
  };

  const previewQuote: Partial<LedQuote> = calculation
    ? {
        quoteDate,
        customerName,
        company,
        requestedWidth,
        requestedHeight,
        actualWidth: calculation.actualWidth,
        actualHeight: calculation.actualHeight,
        actualAreaM2: calculation.actualAreaM2,
        totalModules: calculation.totalModules,
        totalPowerSupplies: calculation.totalPowerSupplies,
        totalReceivingCards: calculation.totalReceivingCards,
        resolutionWidth: calculation.resolutionWidth,
        resolutionHeight: calculation.resolutionHeight,
        totalPixels: calculation.totalPixels,
        diagonalInches: calculation.diagonalInches,
        beforeTax: calculation.beforeTax,
        vatAmount: calculation.vatAmount,
        grandTotal: calculation.grandTotal,
        lineItems: calculation.lineItems,
      }
    : {};

  return (
    <Box sx={{ pb: 4 }}>
      <Stack
        alignItems={{ md: "center", xs: "flex-start" }}
        direction={{ md: "row", xs: "column" }}
        justifyContent="space-between"
        spacing={1.5}
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography variant="h5">Bảng tính cấu hình LED</Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          <Button onClick={() => window.print()} startIcon={<PrintIcon />} variant="outlined">
            Tải PDF
          </Button>
          <Button onClick={handleSave} startIcon={<SaveIcon />} variant="contained">
            Lưu báo giá
          </Button>
        </Stack>
      </Stack>

      <Stack spacing={2.5}>
        <Card>
          <CardContent>
            <Typography className="calc-banner" sx={{ mb: 2 }} variant="h6">
              MÀN HÌNH LED {selectedProduct?.name?.toUpperCase() ?? ""}
            </Typography>
            <Box className="excel-grid">
              <div className="excel-label blue-cell" />
              <div className="excel-label red-cell">Chiều Rộng (Wx mm)</div>
              <div className="excel-label red-cell">Chiều Cao (Hx mm)</div>
              <div className="excel-label yellow-cell large-cell">Kích Thước Hiển Thị</div>
              <div className="excel-label red-cell">Chiều Rộng (Wx mm)</div>
              <div className="excel-label red-cell">Chiều Cao (Hx mm)</div>

              <div className="excel-label">Kích thước module</div>
              <div className="excel-value">{selectedProduct?.moduleWidth ?? 0}</div>
              <div className="excel-value">{selectedProduct?.moduleHeight ?? 0}</div>
              <div className="excel-label yellow-cell">Kích thước hiển thị</div>
              <div className="excel-value mint-cell">{calculation?.actualWidth ?? 0}</div>
              <div className="excel-value mint-cell">{calculation?.actualHeight ?? 0}</div>

              <div className="excel-label">Số cột rộng (W,mm)</div>
              <div className="excel-value">{calculation?.moduleCols ?? 0}</div>
              <div className="excel-value" />
              <div className="excel-label yellow-cell">Diện Tích (m2)</div>
              <div className="excel-value" style={{ gridColumn: "span 2" }}>
                {calculation?.actualAreaM2 ?? 0}
              </div>

              <div className="excel-label">Số hàng cao (H,mm)</div>
              <div className="excel-value" />
              <div className="excel-value">{calculation?.moduleRows ?? 0}</div>
              <div className="excel-label yellow-cell">Độ Phân Giải (WxH;Px)</div>
              <div className="excel-value">{calculation?.resolutionWidth ?? 0}</div>
              <div className="excel-value">{calculation?.resolutionHeight ?? 0}</div>

              <div className="excel-label">Độ phân giải rộng (W,Pixel)</div>
              <div className="excel-value">{selectedProduct?.pixelWidthPerModule ?? 0}</div>
              <div className="excel-value" />
              <div className="excel-label yellow-cell">Tổng Số Pixel</div>
              <div className="excel-value" style={{ gridColumn: "span 2" }}>
                {(calculation?.totalPixels ?? 0).toLocaleString("vi-VN")}
              </div>

              <div className="excel-label">Độ phân giải cao (H,Pixel)</div>
              <div className="excel-value" />
              <div className="excel-value">{selectedProduct?.pixelHeightPerModule ?? 0}</div>
              <div className="excel-label yellow-cell">Số Inch ('')</div>
              <div className="excel-value" style={{ gridColumn: "span 2" }}>
                {calculation?.diagonalInches ?? 0}
              </div>

              <div className="excel-label yellow-cell input-title-cell">Kích thước khảo sát ban đầu (theo tỉ lệ 16:9)</div>
              <div className="excel-label yellow-cell">Chiều Rộng (Wx mm)</div>
              <div className="excel-label yellow-cell">Chiều Cao (Hx mm)</div>
              <div className="excel-label gray-cell">Tổng Số Module</div>
              <div className="excel-value right-result-cell" style={{ gridColumn: "span 2" }}>
                {calculation?.totalModules ?? 0}
              </div>

              <div className="excel-label input-title-cell" />
              <div className="excel-input yellow-input-cell">
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  value={requestedWidth}
                  onChange={(event) => setRequestedWidth(Number(event.target.value))}
                />
              </div>
              <div className="excel-input yellow-input-cell">
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  value={requestedHeight}
                  onChange={(event) => setRequestedHeight(Number(event.target.value))}
                />
              </div>
              <div className="excel-label gray-cell">Tổng Nguồn Module</div>
              <div className="excel-value right-result-cell" style={{ gridColumn: "span 2" }}>
                {calculation?.totalPowerSupplies ?? 0}
              </div>

              <div className="excel-label" style={{ gridColumn: "span 3" }} />
              <div className="excel-label gray-cell">Tổng Card Module</div>
              <div className="excel-value highlight-result-cell" style={{ gridColumn: "span 2" }}>
                {calculation?.totalReceivingCards ?? 0}
              </div>
            </Box>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Grid container spacing={1.5}>
              <Grid size={{ md: 4, sm: 6, xs: 12 }}>
                <TextField
                  fullWidth
                  label="Dòng sản phẩm LED"
                  select
                  size="small"
                  value={selectedProductId}
                  onChange={(event) => setSelectedProductId(Number(event.target.value))}
                >
                  {products.map((product) => (
                    <MenuItem key={product.id} value={product.id}>
                      {product.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ md: 4, sm: 6, xs: 12 }}>
                <TextField
                  fullWidth
                  label="Khách hàng"
                  select
                  size="small"
                  value={selectedCustomerId}
                  onChange={(event) => handleCustomerChange(Number(event.target.value))}
                >
                  {customers.map((customer) => (
                    <MenuItem key={customer.id} value={customer.id}>
                      {customer.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ md: 4, sm: 6, xs: 12 }}>
                <TextField
                  fullWidth
                  label="Ngày báo giá"
                  size="small"
                  type="date"
                  value={quoteDate}
                  onChange={(event) => setQuoteDate(event.target.value)}
                />
              </Grid>
              <Grid size={{ md: 4, sm: 6, xs: 12 }}>
                <TextField
                  fullWidth
                  label="Tên khách hàng"
                  size="small"
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                />
              </Grid>
              <Grid size={{ md: 4, sm: 6, xs: 12 }}>
                <TextField
                  fullWidth
                  label="Người liên hệ"
                  size="small"
                  value={contactName}
                  onChange={(event) => setContactName(event.target.value)}
                />
              </Grid>
              <Grid size={{ md: 4, sm: 6, xs: 12 }}>
                <TextField
                  fullWidth
                  label="Đơn vị / Công ty"
                  size="small"
                  value={company}
                  onChange={(event) => setCompany(event.target.value)}
                />
              </Grid>
              <Grid size={{ md: 4, sm: 6, xs: 12 }}>
                <TextField
                  fullWidth
                  label="VAT (%)"
                  size="small"
                  type="number"
                  value={vatRate}
                  onChange={(event) => setVatRate(Number(event.target.value))}
                />
              </Grid>
              <Grid size={{ md: 4, sm: 6, xs: 12 }}>
                <TextField
                  fullWidth
                  label="Chiết khấu"
                  size="small"
                  type="number"
                  value={discountAmount}
                  onChange={(event) => setDiscountAmount(Number(event.target.value))}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Ghi chú báo giá"
                  minRows={3}
                  multiline
                  size="small"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Grid container spacing={1.25}>
              <Grid size={{ md: 4, sm: 6, xs: 12 }}>
                <SummaryMetric label="Tổng số module" value={String(calculation?.totalModules ?? 0)} />
              </Grid>
              <Grid size={{ md: 4, sm: 6, xs: 12 }}>
                <SummaryMetric label="Tổng nguồn" value={String(calculation?.totalPowerSupplies ?? 0)} />
              </Grid>
              <Grid size={{ md: 4, sm: 12, xs: 12 }}>
                <SummaryMetric label="Tổng sau thuế" value={formatCurrency(calculation?.grandTotal ?? 0)} />
              </Grid>
            </Grid>

            <Table size="small" sx={{ mt: 2 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Hạng mục</TableCell>
                  <TableCell>Số lượng</TableCell>
                  <TableCell>Đơn giá</TableCell>
                  <TableCell>Thành tiền</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(calculation?.lineItems ?? []).map((item) => (
                  <TableRow key={item.label}>
                    <TableCell>{item.label}</TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>{formatCurrency(item.unitPrice)}</TableCell>
                    <TableCell>{formatCurrency(item.amount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <QuotePreview product={selectedProduct} quote={previewQuote} />
          </CardContent>
        </Card>
      </Stack>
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
  return (
    <Create actions={false} title="Tạo báo giá LED">
      <QuoteBuilder />
    </Create>
  );
}

export function LedQuoteEdit() {
  return (
    <Edit title="Sửa báo giá">
      <SimpleShowLayout>
        <Typography variant="body2">
          Bản chỉnh sửa nhanh bằng cách mở lại báo giá và tạo lại preview. Bản demo này ưu tiên flow create/show.
        </Typography>
      </SimpleShowLayout>
    </Edit>
  );
}

export function LedQuoteShow() {
  const [product, setProduct] = useState<LedProduct | undefined>();

  useEffect(() => {
    ensureSeedData().then(async () => {
      const first = await db.ledProducts.toCollection().first();
      setProduct(first);
    });
  }, []);

  return (
    <Show>
      <SimpleShowLayout>
        <RaTextField source="code" />
        <RaTextField source="customerName" />
        <RaTextField source="company" />
        <NumberField options={{ maximumFractionDigits: 2 }} source="actualAreaM2" />
        <NumberField options={{ style: "currency", currency: "VND" }} source="grandTotal" />
        <Button onClick={() => window.print()} startIcon={<PrintIcon />} variant="outlined">
          Tải PDF
        </Button>
      </SimpleShowLayout>
    </Show>
  );
}
