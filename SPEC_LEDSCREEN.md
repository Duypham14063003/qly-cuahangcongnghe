# CMS Ledscreen Bao Gia Tu Dong — Project Specification

> **Version:** 1.0.0
> **Last updated:** 2026-07-07
> **Stack:** React 19 · Vite · TypeScript · react-admin · Material UI · Dexie · IndexedDB · react-pdf / print-to-pdf

---

## 1. Concept & Vision

He thong web app noi bo danh cho doanh nghiep kinh doanh man hinh LED, tap trung vao 2 muc tieu: quan ly nghiep vu kinh doanh co ban va tao bao gia nhanh, chinh xac, chuyen nghiep. Ve dai han, he thong se bao phu danh muc vat tu, khach hang, don hang, trang thai xu ly va bao gia. Tuy nhien, trong giai doan demo sap toi, muc tieu quan trong nhat la chung minh duoc nang luc **tu dong tinh toan cau hinh LED va xuat file bao gia PDF**.

Phien ban demo uu tien 100%:

- Nguoi dung nhap kich thuoc man hinh mong muon theo `W x H (mm)`
- Nguoi dung chon dong san pham LED, vi du `P3 Indoor`
- He thong tu dong tinh:
  - So tam module
  - So nguon
  - So card thu
  - Dien tich m2 thuc te
  - Tong gia tri vat tu
  - Tong truoc thue, thue VAT, tong sau thue
- Nguoi dung xem preview bao gia
- Nguoi dung bam nut de xuat / tai file PDF bao gia hoan chinh

Giai phap duoc thiet ke theo huong **local-first** de demo nhanh: du lieu luu bang IndexedDB tren trinh duyet, khong phu thuoc backend, de seed du lieu va de chay on dinh trong buoi trinh bay.

---

## 2. Design Language

### 2.1 Aesthetic Direction

**Technical Confidence** — giao dien can sach, sang, chuyen nghiep va tao cam giac "day la cong cu bao gia nghiem tuc cho kinh doanh B2B". Uu tien kha nang doc thong so nhanh, thay ket qua tinh toan ro rang, va lam noi bat gia tri cuoi cung cua bao gia.

### 2.2 Color Palette

```txt
Primary:        #0B3C5D  (Deep industrial blue — navigation, headings)
Secondary:      #5C6B73  (Neutral gray — secondary text)
Accent:         #E67E22  (Signal orange — CTA, totals, highlights)
Accent Light:   #FFF3E8  (Warm orange tint — summary background)
Background:     #F5F7FA  (Cool light gray — app background)
Surface:        #FFFFFF  (White — cards, forms, tables)
Border:         #D8E0E8  (Soft steel border)
Error:          #C62828  (Red 700)
Success:        #2E7D32  (Green 700)
Warning:        #ED6C02  (Orange 700)
Info:           #0288D1  (Blue 600)
```

### 2.3 Typography

```txt
Font Family:    "Be Vietnam Pro" — headings & body
Fallback:       system-ui, -apple-system, sans-serif

Scale:
  --text-xs:    0.75rem  / 12px
  --text-sm:    0.875rem / 14px
  --text-base:  1rem     / 16px
  --text-lg:    1.125rem / 18px
  --text-xl:    1.25rem  / 20px
  --text-2xl:   1.5rem   / 24px
  --text-3xl:   1.875rem / 30px

Weights:        400 (body) · 500 (medium) · 600 (semibold) · 700 (bold)
Line heights:   1.4 (headings) · 1.55 (body)
Letter spacing: -0.01em (headings), normal (body)
```

### 2.4 Spatial System

```txt
Base unit:      4px
Spacing scale:  4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64px
Border radius:  6px (inputs) · 10px (cards) · 12px (dialogs) · 9999px (chips)
```

### 2.5 Motion Philosophy

- **Entrance:** fade-in + translateY(8px), 180ms ease-out
- **Form feedback:** tinh toan lai gan nhu tuc thi sau khi thay doi kich thuoc / dong san pham
- **Hover:** nhan nhe card tong hop va row trong bang vat tu
- **Export:** hien loading ro rang trong luc tao PDF
- **Dialogs:** nhanh, gon, uu tien toc do va su tin cay

### 2.6 Visual Assets

- **Icons:** Material Symbols or MUI icons
- **Charts:** khong phai uu tien trong demo v1
- **Illustrations:** khong can
- **PDF branding:** logo cong ty, thong tin lien he, bang bao gia chuyen nghiep, chan trang co ghi chu dieu khoan ngan

---

## 3. Layout & Structure

### 3.1 Application Shell

```txt
┌──────────────────────────────────────────────────────────────┐
│  Sidebar (256px)        │  Main Content Area                │
│  ─────────────────────  │  ────────────────────────────────  │
│  Brand / Logo           │  Top Bar                          │
│  ─────────────────────  │  - Breadcrumb                     │
│  Dashboard              │  - Page title                     │
│  Bao gia LED            │  - Quick actions                  │
│  Cau hinh san pham      │  ────────────────────────────────  │
│  Danh muc vat tu        │                                   │
│  Khach hang             │  Page Content                     │
│  Don hang               │  - Calculator form               │
│  Bao gia                │  - Material breakdown            │
│  Cai dat                │  - Preview / PDF panel          │
└──────────────────────────────────────────────────────────────┘
```

### 3.2 Sidebar

- Width: 256px, fixed left
- Background: `#0B3C5D`
- Active item: accent orange bar + highlighted text
- Demo phase sap xep menu theo muc nghiep vu chinh, khong qua nhieu muc phu
- Mobile/tablet: collapse thanh drawer

### 3.3 Top Bar

- Height: 56px
- Left: page title + breadcrumb
- Right: quick action `Tao bao gia moi`, `Tai PDF`, `Seed demo`
- Background: white with subtle bottom border

### 3.4 Responsive Strategy

```txt
Desktop (>=1280px): Calculator trai + preview phai song song
Tablet  (768-1279): 2 khu vuc xep doc, preview xuong duoi
Mobile  (<768px):   Van dung duoc, nhung khong la muc tieu demo chinh
```

### 3.5 Page Layout Patterns

- **Dashboard:** KPI cards -> bao gia gan day -> san pham mau
- **Quote builder:** bang tinh kieu Excel -> ket qua cau hinh -> bang vat tu -> preview PDF
- **List pages:** filter row -> table -> empty state / summary
- **Detail pages:** header summary -> tabs / section cards

---

## 4. Features & Interactions

### 4.1 Demo Core Flow — Bao Gia Tu Dong

```txt
Nhap thong so man hinh
        ↓
Chon dong san pham LED
        ↓
He thong tinh so module / nguon / card / m2
        ↓
Tinh bang chi phi va tong gia tri
        ↓
Preview bao gia
        ↓
Xuat PDF
```

**Muc tieu demo thanh cong:**

- Co the tao 1 bao gia moi trong vong 1-2 phut
- Ket qua tinh toan thay doi ngay khi doi kich thuoc hoac dong san pham
- Form tinh toan nhin giong "bang ky thuat / bang Excel thao tac nhanh"
- PDF co bo cuc chuyen nghiep, de gui cho khach hang ngay

### 4.2 Dashboard

```txt
┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│ Bao gia     │  │ Gia tri TB  │  │ Ty le VAT   │  │ Don cho gui │
│ hom nay     │  │ / bao gia   │  │ mac dinh    │  │ PDF         │
│      8      │  │ 86,000,000d │  │    10%      │  │      3      │
└─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘

Bang bao gia gan day:
Ma BG | Khach hang | Dong LED | Kich thuoc | Tong sau thue | Trang thai

Mau san pham:
- P2.5 Indoor
- P3 Indoor
- P4 Outdoor
```

### 4.3 Form Nhap Cau Hinh LED

Form nhap trong demo can mo phong cach thao tac cua file Excel o anh 1: nhin nhu mot bang ky thuat gon, nhap it truong nhung thay ngay ket qua. Day la man hinh quan trong nhat cua buong demo.

#### Cac nhom truong chinh

| Group                      | Field                         | Type                | Notes                                                |
| -------------------------- | ----------------------------- | ------------------- | ---------------------------------------------------- |
| Thong tin bao gia          | Ma bao gia                    | Auto-generated text | Dang `BG-YYYYMMDD-XXX`                               |
| Thong tin bao gia          | Ngay bao gia                  | Date                | Mac dinh ngay hien tai                               |
| Thong tin bao gia          | Ten khach hang                | Text                | Bat buoc                                             |
| Thong tin bao gia          | Nguoi lien he                 | Text                | Optional                                             |
| Thong tin bao gia          | Don vi / Cong ty              | Text                | Optional                                             |
| Cau hinh co so             | Dong san pham LED             | Select              | Vi du: `P3 Indoor`, `P2.5 Indoor`, `P4 Outdoor`      |
| Cau hinh co so             | Thuong hieu / Xuat xu         | Auto-fill / Select  | Hien tu cau hinh san pham, co the cho sua            |
| Cau hinh co so             | Model LED                     | Auto-fill / Select  | Vi du `Q3-H`, `P3.076`                               |
| Cau hinh co so             | Moi truong hoat dong          | Auto-fill / Select  | Trong nha / ngoai troi                               |
| Kich thuoc module          | Module width                  | Read-only number    | Vi du `320 mm`                                       |
| Kich thuoc module          | Module height                 | Read-only number    | Vi du `160 mm`                                       |
| Kich thuoc khao sat        | Chieu rong khao sat (W)       | Number              | mm                                                   |
| Kich thuoc khao sat        | Chieu cao khao sat (H)        | Number              | mm                                                   |
| Ty le hien thi             | Aspect ratio tham chieu       | Select / read-only  | Mac dinh `16:9`                                      |
| Tai chinh                  | VAT (%)                       | Number              | Mac dinh 10                                          |
| Tai chinh                  | Chiet khau                    | Currency / %        | Optional                                             |
| Tai chinh                  | Ghi chu bao gia               | Textarea            | Dieu khoan ngan / ghi chu bo sung                    |

#### Khu vuc ket qua tinh ngay tren form

| Output block                  | Notes                                                                  |
| ---------------------------- | ---------------------------------------------------------------------- |
| Kich thuoc hien thi          | `actualWidth x actualHeight` sau khi lam tron theo kich thuoc module   |
| Dien tich                    | `actualAreaM2`                                                          |
| Do phan giai                 | `resolutionWidth x resolutionHeight`                                   |
| Tong so pixel                | `resolutionWidth * resolutionHeight`                                   |
| So inch                      | Tinh theo duong cheo man hinh                                          |
| Tong so module               | `moduleCols * moduleRows`                                              |
| Tong nguon module            | `totalPowerSupplies`                                                   |
| Tong card thu                | `totalReceivingCards`                                                  |

Behavior:

- Validation inline, khong reload trang
- Khi thay doi `W`, `H`, hoac `dong san pham`, he thong tu tinh lai
- Ket qua can hien theo bo cuc bang, mau nen / o nhan manh giong file tinh mau
- Neu thong so khong hop le, khu ket qua hien canh bao ro rang
- Co nut `Xem phieu bao gia`, `Luu nhap`, `Tai PDF`

### 4.4 Quy Tac Tinh Toan Cau Hinh

Moi dong san pham LED can co bo thong so cau hinh goc de tinh toan. Vi du form anh 1 cho thay can tinh duoc ca thong so ky thuat va thong so kinh doanh.

| Field                  | Example P3 Indoor      | Notes                                  |
| ---------------------- | ---------------------- | -------------------------------------- |
| Module width           | 320 mm                 | Kich thuoc 1 tam module                |
| Module height          | 160 mm                 | Kich thuoc 1 tam module                |
| Pixel width per module | 104 px                 | Do phan giai rong cua 1 module         |
| Pixel height per module| 52 px                  | Do phan giai cao cua 1 module          |
| Max modules per PSU    | 8-9                    | So tam module 1 nguon co the ganh      |
| Max modules per card   | 12-18                  | So tam module 1 card co the dieu khien |
| Unit price per module  | 450,000                | Don gia module                         |
| Unit price per PSU     | 320,000                | Don gia nguon                          |
| Unit price per card    | 1,250,000              | Don gia card thu                       |
| Frame labor per m2     | 850,000                | Khung / nhan cong / phu kien           |

Cong thuc tinh de xuat:

- `moduleCols = ceil(W / moduleWidth)`
- `moduleRows = ceil(H / moduleHeight)`
- `totalModules = moduleCols * moduleRows`
- `actualWidth = moduleCols * moduleWidth`
- `actualHeight = moduleRows * moduleHeight`
- `actualAreaM2 = (actualWidth * actualHeight) / 1_000_000`
- `resolutionWidth = moduleCols * pixelWidthPerModule`
- `resolutionHeight = moduleRows * pixelHeightPerModule`
- `totalPixels = resolutionWidth * resolutionHeight`
- `diagonalInches = sqrt(actualWidth^2 + actualHeight^2) / 25.4`
- `totalPowerSupplies = ceil(totalModules / maxModulesPerPSU)`
- `totalReceivingCards = ceil(totalModules / maxModulesPerCard)`
- `moduleCost = totalModules * unitPricePerModule`
- `psuCost = totalPowerSupplies * unitPricePerPSU`
- `cardCost = totalReceivingCards * unitPricePerCard`
- `frameLaborCost = actualAreaM2 * frameLaborPerM2`
- `subtotal = moduleCost + psuCost + cardCost + frameLaborCost + otherItems`
- `discountAmount = tuy chon`
- `beforeTax = subtotal - discountAmount`
- `vatAmount = beforeTax * vatRate`
- `grandTotal = beforeTax + vatAmount`

Luu y:

- Demo can cho phep cau hinh them `otherItems` nhu cabin, day cap, bo xu ly, nhan cong lap dat o muc co ban
- Neu chua kip lam full engine cho moi vat tu, co the su dung 1 so dong mock rule don gian, nhung 3 nhom vat tu cot loi bat buoc phai tinh that: `module`, `nguon`, `card`
- Neu muon bam sat file mau, he thong nen luu duoc ca `thuong hieu`, `xuat xu`, `model`, `diem anh LED`, `moi truong hoat dong`

### 4.5 Bang Ket Qua Tinh Toan

| Section              | Behavior                                                                      |
| -------------------- | ----------------------------------------------------------------------------- |
| Kich thuoc thuc te   | Hien `actualWidth x actualHeight` sau khi lam tron theo module grid           |
| So luong module      | Hien `moduleCols x moduleRows = totalModules`                                 |
| So nguon             | Hien tong so PSU can dung                                                     |
| So card thu          | Hien tong so card thu can dung                                                |
| Dien tich m2         | Hien so m2 thuc te sau khi lam tron                                           |
| Do phan giai         | Hien `resolutionWidth x resolutionHeight`                                     |
| Tong so pixel        | Hien tong pixel sau khi tinh                                                  |
| So inch              | Hien kich thuoc duong cheo man hinh                                           |
| Bang vat tu          | Liet ke ten vat tu, so luong, don gia, thanh tien                            |
| Tong hop chi phi     | Tong truoc thue, VAT, tong sau thue                                           |
| Canh bao             | Hien neu kich thuoc thuc te lech qua xa kich thuoc mong muon                 |

### 4.6 Preview Bao Gia

Preview va PDF can bam sat bo cuc cua anh 2, theo dang "Bang chao gia" nghiem tuc, khong phai card UI thong thuong.

| Section                     | Behavior                                                                 |
| --------------------------- | ------------------------------------------------------------------------ |
| Tieu de chinh               | `BANG CHAO GIA MAN HINH LED CHUYEN DUNG`                                 |
| Loi chao                    | `Kinh gui: Quy khach hang`                                               |
| Thong tin cong ty           | Ten cong ty, dien thoai, dia chi, ma so thue, website                    |
| Doan mo dau                 | Cau noi ngan gioi thieu viec gui bao gia                                 |
| Thong tin tong quan man hinh| Bang 2 cot tong hop: thuong hieu, xuat xu, model, diem anh, moi truong  |
| Thong so tong quan          | Kich thuoc hien thi, dien tich, kich thuoc inch, do phan giai, tong module |
| Bang chi tiet chi phi       | Cot `STT`, `Danh Muc San Pham`, `Don Vi Tinh`, `So Luong`, `Don Gia`, `Thanh Tien` |
| Mo ta ky thuat module       | Co the la block text dai cho hang muc module LED nhu file mau            |
| Tong gia tri                | Tong cong / co the bo sung VAT neu muon hien rieng                       |
| Chan trang / ghi chu        | Bao hanh, thoi gian giao hang, dieu kien thanh toan                      |
| Action                      | In, tai PDF, quay lai chinh sua                                          |

Yeu cau demo:

- Web preview va file PDF phai gan nhu trung nhau ve bo cuc
- Uu tien bang vien ro, tieu de can giua, cac o tong hop nen dung mau vang / do nhan thong so chinh
- Noi dung ky thuat co the dung template text san theo tung dong san pham
- Neu can rut gon de kip demo, phan thong tin doanh nghiep va mo ta ky thuat co the lay tu seed config

### 4.7 Xuat PDF

| Action     | Behavior                                                                       |
| ---------- | ------------------------------------------------------------------------------ |
| Generate   | Tao file PDF tu preview layout, giu dung bo cuc bang bieu nhu mau              |
| Download   | Tai file theo ten goi y: `bao-gia-BG-YYYYMMDD-XXX.pdf`                         |
| Print      | Co the dung print stylesheet neu chon huong in tu browser                      |
| Persist    | Luu metadata bao gia vao IndexedDB de xem lai sau                              |

Chi tiet xuat file:

- Khuon giay mac dinh: `A4 portrait`
- Uu tien render dung bang HTML/CSS de de kiem soat bo cuc giong Excel
- Can tranh vo dong o dong mo ta ky thuat quan trong
- Can co font tieng Viet on dinh trong PDF

### 4.8 Quan Ly Danh Muc San Pham LED

| Action         | Behavior                                                                    |
| -------------- | --------------------------------------------------------------------------- |
| Product list   | Danh sach dong LED: P2.5, P3, P4, indoor/outdoor                            |
| Create/Edit    | Cau hinh kich thuoc module, tai nguon, card, don gia, mo ta co ban         |
| Status         | Dang kinh doanh / tam an                                                    |
| Demo level     | Phai co du lieu that cho 3-5 dong san pham mau                              |

### 4.9 Quan Ly Danh Muc Vat Tu

| Action         | Behavior                                                                     |
| -------------- | ---------------------------------------------------------------------------- |
| Inventory list | Danh muc module, nguon, card, cabin, khung, cap, nhan cong, bo xu ly       |
| Item type      | Phan loai vat tu theo nhom                                                   |
| Unit price     | Don gia co the chinh sua                                                     |
| Demo level     | Co the lam basic, chu yeu phuc vu engine tinh bao gia                        |

### 4.10 Khach Hang

| Action         | Behavior                                                                    |
| -------------- | --------------------------------------------------------------------------- |
| Customer list  | Danh sach khach hang / doanh nghiep                                         |
| Create/Edit    | Ten, so dien thoai, email, dia chi, ghi chu                                 |
| Link to quote  | Xem cac bao gia da tao cho khach hang                                       |
| Demo level     | Basic CRUD, co the seed mock data                                           |

### 4.11 Don Hang

| Action         | Behavior                                                                    |
| -------------- | --------------------------------------------------------------------------- |
| Order list     | Theo doi bao gia da chot thanh don hang                                     |
| Status         | Moi tao / dang xu ly / da giao / da hoan thanh                              |
| Demo level     | Co the dung mock data hoac workflow co ban                                  |

### 4.12 Bao Cao Co Ban

- So bao gia tao theo ngay / tuan
- Tong gia tri bao gia theo khoang ngay
- Top dong san pham duoc bao gia nhieu nhat
- Danh sach bao gia chua gui / dang cho phan hoi

---

## 5. Component Inventory

### 5.1 Base UI Components

| Component         | States                                 | Notes                                            |
| ----------------- | -------------------------------------- | ------------------------------------------------ |
| `AppShell`        | default                                | Bao sidebar + topbar react-admin                 |
| `Button`          | default, hover, disabled, loading      | Dung cho save, preview, export PDF               |
| `Input`           | default, focus, error, disabled        | Text, number, currency                           |
| `Select`          | default, open, error                   | Chon dong san pham, khach hang                   |
| `CurrencyField`   | display, edit                          | Format VND nhat quan                             |
| `StatusChip`      | info, success, warning, neutral, error | Trang thai bao gia / don hang                    |
| `Card`            | default                                | KPI, tong hop ket qua tinh                        |
| `DataTable`       | loading, empty, populated              | Dua tren `Datagrid` cua react-admin              |
| `FormulaSummary`  | default                                | Tom tat thong so va cong thuc da tinh            |
| `ExcelCalcGrid`   | default, highlighted cells, readonly   | Bang tinh mo phong file Excel                    |
| `QuotePreview`    | default, loading                       | Xem truoc phieu chao gia                         |
| `PdfExportButton` | idle, generating, success, error       | Tao PDF                                           |
| `EmptyState`      | default                                | Khi chua co du lieu                              |

### 5.2 Resource-Specific Components

| Component                 | Description                                                           |
| ------------------------- | --------------------------------------------------------------------- |
| `LedQuoteCreateForm`      | Form nhap thong so man hinh va thong tin khach hang                   |
| `LedCalculatorPanel`      | Khu vuc tinh module / nguon / card / m2                               |
| `ExcelStyleCalculator`    | Man hinh tinh cau hinh theo dang bang ky thuat                        |
| `MaterialBreakdownTable`  | Bang liet ke vat tu va thanh tien                                     |
| `QuoteTotalsCard`         | Tong truoc thue, VAT, tong thanh toan                                 |
| `QuotePdfTemplate`        | Template phieu chao gia bam sat mau Excel / PDF                       |
| `LedProductConfigForm`    | Form cau hinh dong san pham LED                                       |
| `CustomerSummaryCard`     | Tom tat thong tin khach hang trong quote detail                       |

### 5.3 Layout Components

| Component          | Description                                    |
| ------------------ | ---------------------------------------------- |
| `AdminLayout`      | Layout tong cua he thong                       |
| `SidebarMenu`      | Menu resource va dashboard                     |
| `PageHeader`       | Tieu de + hanh dong chinh                      |
| `CalculatorLayout` | Chia form trai va preview phai                 |
| `SectionCard`      | Gom nhom noi dung thanh tung khoi ro rang      |

---

## 6. Technical Approach

### 6.1 Project Structure

```txt
src/
├── app/
│   ├── App.tsx
│   ├── main.tsx
│   └── theme/
│       └── index.ts
├── data/
│   ├── db.ts
│   ├── seed.ts
│   └── dataProvider.ts
├── resources/
│   ├── dashboard/
│   │   └── Dashboard.tsx
│   ├── led-quotes/
│   │   ├── LedQuoteList.tsx
│   │   ├── LedQuoteCreate.tsx
│   │   ├── LedQuoteEdit.tsx
│   │   ├── LedQuoteShow.tsx
│   │   └── pdfTemplate.tsx
│   ├── led-products/
│   │   ├── LedProductList.tsx
│   │   ├── LedProductCreate.tsx
│   │   └── LedProductEdit.tsx
│   ├── inventory-items/
│   │   ├── InventoryItemList.tsx
│   │   └── InventoryItemEdit.tsx
│   ├── customers/
│   │   ├── CustomerList.tsx
│   │   ├── CustomerCreate.tsx
│   │   └── CustomerEdit.tsx
│   └── orders/
│       ├── OrderList.tsx
│       └── OrderEdit.tsx
├── components/
│   ├── layout/
│   ├── calculator/
│   ├── preview/
│   └── fields/
├── utils/
│   ├── currency.ts
│   ├── ids.ts
│   ├── led-calculator.ts
│   ├── pdf.ts
│   └── validators.ts
└── types/
    └── index.ts
```

### 6.2 IndexedDB Schema (Dexie)

```ts
ledQuotes: (++id,
  code,
  quoteDate,
  customerId,
  customerName,
  ledProductId,
  ledProductName,
  requestedWidth,
  requestedHeight,
  actualWidth,
  actualHeight,
  actualAreaM2,
  totalModules,
  totalPowerSupplies,
  totalReceivingCards,
  subtotal,
  vatRate,
  vatAmount,
  discountAmount,
  grandTotal,
  status,
  note,
  createdAt,
  updatedAt);

ledProducts: (++id,
  name,
  pitch,
  environment,
  moduleWidth,
  moduleHeight,
  modulesPerCabinet,
  maxModulesPerPSU,
  maxModulesPerCard,
  unitPricePerModule,
  unitPricePerPSU,
  unitPricePerCard,
  frameLaborPerM2,
  otherCostPerM2,
  status,
  createdAt,
  updatedAt);

inventoryItems: (++id,
  sku,
  name,
  category,
  unit,
  unitPrice,
  status,
  createdAt,
  updatedAt);

customers: (++id,
  name,
  company,
  phone,
  email,
  address,
  note,
  createdAt,
  updatedAt);

orders: (++id,
  code,
  quoteId,
  customerId,
  status,
  totalAmount,
  createdAt,
  updatedAt);
```

### 6.3 Resource Mapping in react-admin

| Resource          | Purpose                                         |
| ----------------- | ----------------------------------------------- |
| `led-quotes`      | Trung tam demo: bao gia va ket qua tinh toan    |
| `led-products`    | Cau hinh dong san pham LED                      |
| `inventory-items` | Danh muc vat tu co ban                          |
| `customers`       | Danh muc khach hang                             |
| `orders`          | Don hang sau bao gia                            |

### 6.4 Data Rules

- Ma bao gia phai duy nhat trong local database
- `requestedWidth` va `requestedHeight` phai > 0
- Kich thuoc thuc te duoc tinh theo boi so module, khong dung kich thuoc yeu cau de tinh gia
- `actualAreaM2` duoc dung de tinh cac chi phi theo m2
- `subtotal` la tong tat ca line items truoc VAT
- `grandTotal = beforeTax + vatAmount`
- Bao gia da xuat PDF van co the sua o demo v1, nhung nen danh dau trang thai `Draft` / `Final`

### 6.5 Suggested PDF Strategy

- Uu tien dung 1 trong 2 huong:
  - `react-pdf` neu muon render PDF on dinh tu component
  - `print stylesheet + window.print()` neu can ra demo nhanh hon
- Can tach rieng `QuotePreview` va `QuotePdfTemplate` de tranh giao dien web va giao dien in chen logic vao nhau
- Can co logo fallback neu demo tren may chua day du tai nguyen

### 6.6 Demo Constraints

- Khong co backend that, khong co dang nhap that
- Du lieu luu local trong browser hien tai
- Khong dong bo nhieu thiet bi
- Cac module ngoai pham vi demo co the seed mock data
- Uu tien cao nhat la flow tao bao gia -> preview -> xuat PDF khong loi

---

## 7. Milestones

### Milestone 1 — Foundation

- Khoi tao app React + react-admin + Dexie
- Dinh nghia schema `led-products`, `led-quotes`, `customers`
- Seed 3-5 dong san pham LED mau
- Tao layout va dashboard co ban

### Milestone 2 — Demo Core Calculator

- Hoan thanh form tao bao gia
- Xay dung engine tinh module / nguon / card / m2
- Hien bang vat tu va tong hop gia tri
- Luu bao gia vao IndexedDB

### Milestone 3 — PDF Demo Ready

- Tao preview bao gia chuyen nghiep
- Hoan thanh xuat / tai PDF
- Seed du lieu khach hang va bao gia mau
- Polish giao dien, format VND, xu ly validation va loading states

### Milestone 4 — Basic Supporting Modules

- Them CRUD co ban cho `inventory-items`, `customers`, `orders`
- Them trang thai bao gia / don hang
- Tao bao cao don gian tren dashboard

---

## 8. Non-Goals (Out of Scope for v1)

- ERP day du cho kho, mua hang, ke toan
- Dong bo online, phan quyen, multi-user realtime
- Quan ly ton kho chinh xac theo serial / lo hang
- Tinh toan ky thuat qua sau cho moi loai tu nguon / card / processor phuc tap
- Tich hop chu ky so, hoa don dien tu, CRM, Zalo, email automation
- Mobile app native
- Bao cao nang cao, workflow phe duyet phuc tap
