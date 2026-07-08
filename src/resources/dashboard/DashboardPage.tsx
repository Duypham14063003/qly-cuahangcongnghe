import AddchartIcon from "@mui/icons-material/Addchart";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import SellIcon from "@mui/icons-material/Sell";
import { Box, Button, Card, CardContent, Grid, Stack, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { db } from "../../data/db";
import { ensureSeedData } from "../../data/seed";
import { LedQuote } from "../../types";
import { formatCurrency } from "../../utils/currency";

function StatCard({
  title,
  value,
  helper,
}: {
  title: string;
  value: string;
  helper: string;
}) {
  return (
    <Card>
      <CardContent>
        <Typography color="text.secondary" variant="body2">
          {title}
        </Typography>
        <Typography sx={{ mt: 1, fontWeight: 700 }} variant="h4">
          {value}
        </Typography>
        <Typography sx={{ mt: 1 }} variant="body2">
          {helper}
        </Typography>
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const [quotes, setQuotes] = useState<LedQuote[]>([]);

  useEffect(() => {
    ensureSeedData().then(async () => {
      const rows = await db.ledQuotes.toArray();
      setQuotes(rows);
    });
  }, []);

  const totalValue = quotes.reduce((sum, quote) => sum + quote.grandTotal, 0);
  const average = quotes.length ? totalValue / quotes.length : 0;

  return (
    <Box sx={{ p: 2 }}>
      <Stack
        alignItems={{ md: "center", xs: "flex-start" }}
        direction={{ md: "row", xs: "column" }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4">Demo báo giá màn hình LED</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }} variant="body1">
            Tập trung vào bảng tính cấu hình, preview phiếu chào giá và xuất PDF.
          </Typography>
        </Box>
        <Button
          color="secondary"
          component={Link}
          size="large"
          startIcon={<ReceiptLongIcon />}
          to="/led-quotes/create"
          variant="contained"
        >
          Tạo báo giá mới
        </Button>
      </Stack>

      <Grid container spacing={2.5}>
        <Grid size={{ lg: 3, md: 6, xs: 12 }}>
          <StatCard helper="Báo giá đã seed và báo giá mới." title="Tổng báo giá" value={String(quotes.length)} />
        </Grid>
        <Grid size={{ lg: 3, md: 6, xs: 12 }}>
          <StatCard helper="Giá trị trung bình mỗi báo giá." title="Giá trị trung bình" value={formatCurrency(average)} />
        </Grid>
        <Grid size={{ lg: 3, md: 6, xs: 12 }}>
          <StatCard helper="Tổng giá trị sau thuế." title="Tổng giá trị báo giá" value={formatCurrency(totalValue)} />
        </Grid>
        <Grid size={{ lg: 3, md: 6, xs: 12 }}>
          <StatCard helper="Tỷ lệ thuế đề xuất cho demo." title="VAT mặc định" value="10%" />
        </Grid>
      </Grid>

      <Grid container spacing={2.5} sx={{ mt: 1 }}>
        <Grid size={{ lg: 8, xs: 12 }}>
          <Card>
            <CardContent>
              <Typography variant="h6">Báo giá gần đây</Typography>
              <Stack spacing={1.5} sx={{ mt: 2 }}>
                {quotes.map((quote) => (
                  <Box
                    key={quote.id}
                    sx={{
                      alignItems: "center",
                      background: "#F8FBFE",
                      border: "1px solid #D8E0E8",
                      borderRadius: 2,
                      display: "grid",
                      gap: 1,
                      gridTemplateColumns: "1.4fr 1fr 1fr auto",
                      p: 2,
                    }}
                  >
                    <Box>
                      <Typography fontWeight={700}>{quote.code}</Typography>
                      <Typography color="text.secondary" variant="body2">
                        {quote.customerName}
                      </Typography>
                    </Box>
                    <Typography variant="body2">
                      {quote.actualWidth} x {quote.actualHeight} mm
                    </Typography>
                    <Typography color="secondary.main" fontWeight={700}>
                      {formatCurrency(quote.grandTotal)}
                    </Typography>
                    <Button component={Link} size="small" to={`/led-quotes/${quote.id}/show`}>
                      Xem chi tiết
                    </Button>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ lg: 4, xs: 12 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack direction="row" spacing={1.5}>
                <AddchartIcon color="secondary" />
                <Typography variant="h6">Phạm vi demo ưu tiên</Typography>
              </Stack>
              <Stack spacing={1.5} sx={{ mt: 2 }}>
                <Typography variant="body2">Bảng tính cấu hình LED dạng Excel-style.</Typography>
                <Typography variant="body2">Preview bảng chào giá sát mẫu để in PDF.</Typography>
                <Typography variant="body2">Danh mục sản phẩm, khách hàng và vật tư ở mức basic.</Typography>
                <Typography variant="body2">Toàn bộ dữ liệu local-first với IndexedDB.</Typography>
              </Stack>
              <Button
                component={Link}
                fullWidth
                startIcon={<SellIcon />}
                sx={{ mt: 3 }}
                to="/led-products"
                variant="outlined"
              >
                Quản lý cấu hình sản phẩm
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
