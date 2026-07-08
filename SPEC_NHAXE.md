# CMS Nha Xe Noi Bo — Project Specification

> **Version:** 1.0.0
> **Last updated:** 2026-07-03
> **Stack:** React 19 · Vite · TypeScript · react-admin · Material UI · Dexie · IndexedDB

---

## 1. Concept & Vision

He thong noi bo don gian danh cho nha xe, giup thay the cach quan ly bang Excel va thao tac thu cong. Muc tieu la tao mot cong cu de nhan vien co the theo doi cuoc xe, chi phi, cong no, thanh toan, nghi phep co ban, va bao cao tong quan ngay tren may tinh ma khong can quy trinh phuc tap.

Phien ban demo trong 3 ngay uu tien:

- De xem va nhap lieu nhanh
- De tim lai thong tin cuoc xe
- De hieu ngay tinh hinh doanh thu, chi phi, cong no
- De trinh bay duoc huong chuyen doi tu Excel sang phan mem noi bo

Giai phap duoc thiet ke theo huong **local-first**: du lieu luu trong trinh duyet bang IndexedDB, phu hop cho demo nhanh, chay tren 1 may, khong can backend trong giai doan dau.

---

## 2. Design Language

### 2.1 Aesthetic Direction

**Operational Clarity** — giao dien phai sach, ro, thuc dung va tao cam giac "de van hanh moi ngay". Khong dung phong cach ERP nang ne. Uu tien kha nang doc nhanh, thao tac nhanh, nhin vao la biet hom nay co chuyen gi dang chay.

### 2.2 Color Palette

```txt
Primary:        #16324F  (Deep blue — navigation, headings)
Secondary:      #5B6B7A  (Steel gray — secondary text)
Accent:         #E07A24  (Transport orange — CTAs, highlights)
Accent Light:   #FFF1E6  (Warm light orange — soft emphasis background)
Background:     #F6F8FB  (Cool off-white — page background)
Surface:        #FFFFFF  (White — card/table surfaces)
Border:         #D9E1EA  (Soft blue-gray border)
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

- **Entrance:** fade-in + translateY(6px), 180ms ease-out
- **Hover:** subtle background tint or card lift, no flashy motion
- **Feedback:** save/delete actions show immediate toast notifications
- **Table updates:** no heavy animation, prioritize responsiveness
- **Dialogs:** quick fade 120ms, operational software should feel fast

### 2.6 Visual Assets

- **Icons:** Material Symbols or MUI icons
- **Charts:** Recharts with simple, high-contrast colors
- **Illustrations:** none required for v1 demo
- **Empty states:** clean icon + text + CTA, no decorative art

---

## 3. Layout & Structure

### 3.1 Application Shell

```txt
┌──────────────────────────────────────────────────────┐
│  Sidebar (256px)        │  Main Content Area         │
│  ─────────────────────  │  ─────────────────────────  │
│  Brand / Ten nha xe     │  Top Bar                   │
│  ─────────────────────  │  - Breadcrumb              │
│  Dashboard              │  - Search nhe / quick nav  │
│  Cuoc xe                │  - User menu               │
│  Chi phi chuyens        │  ─────────────────────────  │
│  Cong no                │                            │
│  Thanh toan             │  Page Content              │
│  Nhan su                │  - List / Form / Detail    │
│  Nghi phep              │  - Report cards / charts   │
│  Bao cao                │                            │
│  Cai dat                │                            │
└──────────────────────────────────────────────────────┘
```

### 3.2 Sidebar

- Width: 256px, fixed left
- Background: `#16324F`
- Active item: left accent bar + orange icon/text
- Groups should stay flat and easy to scan
- Mobile/tablet: collapse to drawer

### 3.3 Top Bar

- Height: 56px
- Left: page title + breadcrumb
- Right: quick actions, sync/export shortcut in later phases, user menu
- Background: white with subtle border

### 3.4 Responsive Strategy

```txt
Desktop (>=1280px): Full sidebar + wide tables
Tablet  (768-1279): Sidebar drawer/collapsed, forms become single column
Mobile  (<768px):   Usable but not primary target for demo v1
```

### 3.5 Page Layout Patterns

- **List pages:** Filter row -> data grid -> summary footer
- **Create/Edit pages:** Form card with grouped sections
- **Detail pages:** Header summary -> tabs or stacked sections
- **Dashboard:** KPI cards -> due items -> simple charts

---

## 4. Features & Interactions

### 4.1 Dashboard

```txt
┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│ Tong cuoc   │  │ Doanh thu   │  │ Chi phi     │  │ Cong no     │
│ hom nay     │  │ thang nay   │  │ thang nay   │  │ chua thu    │
│     12      │  │ 87,500,000d │  │ 34,200,000d │  │ 18,000,000d │
└─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘

Bang cuoc xe gan day:
Ma cuoc | Ngay di | Tuyen | Xe | Tai xe | Trang thai | Con no

Canh bao:
- Cuoc xe chua chot chi phi
- Khoan no da qua han
- Nhan vien sap het phep
```

### 4.2 Danh Sach Cuoc Xe

| Action       | Behavior                                                                                                                   |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- |
| List         | Hien thi bang cuoc xe voi cac cot: ma cuoc, ngay di, tuyen, khach hang, xe, tai xe, doanh thu, trang thai, cong no con lai |
| Filter       | Loc theo khoang ngay, tuyen, tai xe, xe, trang thai, khach hang                                                            |
| Search       | Tim theo ma cuoc, ten khach, so dien thoai                                                                                 |
| Sort         | Sap xep theo ngay di, doanh thu, trang thai                                                                                |
| Quick status | Cho phep doi trang thai nhanh tren list neu can                                                                            |

**Trip status flow:**

- `Draft`: moi tao, chua chot
- `Scheduled`: da len lich
- `In Progress`: dang chay
- `Completed`: da xong
- `Cancelled`: da huy

### 4.3 Form Tao Cuoc Xe

| Field             | Type                | Notes                           |
| ----------------- | ------------------- | ------------------------------- |
| Ma cuoc           | Auto-generated text | Dang `CX-YYYYMMDD-XXX`          |
| Ngay di           | Date/time           | Bat buoc                        |
| Tuyen             | Select / free text  | Vi du: Sai Gon -> Da Lat        |
| Khach hang        | Text                | Ten nguoi dat                   |
| So dien thoai     | Text                | De doi chieu cong no            |
| Loai xe           | Select              | Ghe ngoi / Limousine / Hop dong |
| Bien so xe        | Select              | Tu danh muc xe                  |
| Tai xe chinh      | Select              | Tu danh muc nhan vien           |
| Phu xe            | Select              | Optional                        |
| So ghe / so khach | Number              | Optional                        |
| Doanh thu du kien | Currency            | Bat buoc                        |
| Tien da coc       | Currency            | Optional                        |
| Ghi chu           | Textarea            | Optional                        |

Behavior:

- Luu thanh cong se tao trip va chuyen ve trang chi tiet
- Validation inline, khong reload trang
- Mac dinh trang thai ban dau la `Draft` hoac `Scheduled`

### 4.4 Chi Tiet Cuoc Xe

| Section    | Behavior                                                                    |
| ---------- | --------------------------------------------------------------------------- |
| Tong quan  | Hien thong tin chinh: ma cuoc, lich chay, xe, tai xe, khach hang, doanh thu |
| Chi phi    | Danh sach chi phi phat sinh theo chuyen                                     |
| Thanh toan | Tien da thu, hinh thuc thu, ngay thu                                        |
| Cong no    | So tien can thu, da thu, con lai                                            |
| Ghi chu    | Ghi chu dieu hanh / van hanh                                                |
| Action     | Sua, huy cuoc, chot hoan thanh                                              |

### 4.5 Chi Phi Chuyen

| Action      | Behavior                                                         |
| ----------- | ---------------------------------------------------------------- |
| Add expense | Them khoan chi cho mot cuoc xe                                   |
| Categories  | Xang dau, cau duong, an uong, luu tru, sua chua, boi duong, khac |
| Fields      | Loai chi phi, so tien, nguoi chi, ngay chi, ghi chu              |
| Summary     | Tu dong tinh tong chi phi tren detail va dashboard               |
| Edit/Delete | Cho phep sua xoa chi phi da nhap                                 |

### 4.6 Cong No / Thanh Toan

| Action              | Behavior                                                               |
| ------------------- | ---------------------------------------------------------------------- |
| Receivable tracking | Moi cuoc xe co gia tri doanh thu, tien da thu, so con lai              |
| Payment entry       | Ghi nhan thanh toan theo tien mat, chuyen khoan, hoac khac             |
| Due status          | Danh dau `Da thu du`, `Thu mot phan`, `Chua thu`                       |
| Debt list           | Trang tong hop cong no voi bo loc theo khach hang, qua han, trang thai |
| Reconciliation      | Tong hop phai thu, da thu, con lai theo khoang ngay                    |

### 4.7 Nhan Su Co Ban

| Action        | Behavior                                                   |
| ------------- | ---------------------------------------------------------- |
| Employee list | Danh sach tai xe, phu xe, dieu hanh                        |
| Create/Edit   | Ho ten, vai tro, so dien thoai, ngay vao lam, luong co ban |
| Status        | Dang lam / tam nghi                                        |
| Link to trips | Hien cac cuoc xe lien quan trong detail nhan vien          |

### 4.8 Nghi Phep Co Ban

| Action        | Behavior                                                   |
| ------------- | ---------------------------------------------------------- |
| Leave request | Tao phieu nghi phep don gian                               |
| Fields        | Nhan vien, tu ngay, den ngay, loai nghi, ly do, trang thai |
| Status        | Cho duyet / da duyet / tu choi                             |
| Summary       | So ngay nghi da dung trong ky                              |

### 4.9 Cong Luong Co Ban

| Action        | Behavior                                                   |
| ------------- | ---------------------------------------------------------- |
| Payroll entry | Ghi nhan luong co ban theo thang                           |
| Fields        | Nhan vien, thang, luong co ban, phu cap, tru, ghi chu      |
| Auto context  | Co the tham chieu so cuoc da chay trong thang de doi chieu |
| Report        | Tong chi phi nhan su co ban theo thang                     |

### 4.10 Bao Cao Don Gian

- Tong cuoc xe theo ngay / tuan / thang
- Tong doanh thu theo khoang ngay
- Tong chi phi theo khoang ngay
- Loi nhuan tam tinh = doanh thu - chi phi
- Cong no chua thu
- Top tuyen chay nhieu nhat
- Top tai xe nhieu chuyen nhat

---

## 5. Component Inventory

### 5.1 Base UI Components

| Component       | States                                 | Notes                                        |
| --------------- | -------------------------------------- | -------------------------------------------- |
| `AppShell`      | default                                | Bao sidebar + topbar cua react-admin         |
| `Button`        | default, hover, disabled, loading      | Dung MUI button variants                     |
| `Input`         | default, focus, error, disabled        | Ap dung cho text, number, currency           |
| `Select`        | default, open, error                   | Searchable cho xe, tai xe, tuyen             |
| `DateInput`     | default, focus, error                  | Dung cho ngay di, ngay thanh toan, ngay nghi |
| `CurrencyField` | display, edit                          | Format VND nhat quan                         |
| `StatusChip`    | info, success, warning, neutral, error | Hien trang thai cuoc xe, cong no, nghi phep  |
| `Card`          | default                                | KPI cards, summary cards                     |
| `DataTable`     | loading, empty, populated              | Dua tren `Datagrid` cua react-admin          |
| `FilterPanel`   | collapsed, expanded                    | Chua bo loc theo ngay, xe, tai xe            |
| `SummaryBox`    | default                                | Hien tong doanh thu, tong chi phi, cong no   |
| `Dialog`        | open, closed                           | Xac nhan xoa, huy cuoc                       |
| `Toast`         | success, error, warning, info          | Phan hoi thao tac                            |
| `EmptyState`    | default                                | Khi chua co cuoc xe / chua co chi phi        |

### 5.2 Resource-Specific Components

| Component            | Description                                                          |
| -------------------- | -------------------------------------------------------------------- |
| `TripCreateForm`     | Form tao cuoc xe co validation va grouping theo van hanh / tai chinh |
| `TripShowSummary`    | Header tong quan trong trang chi tiet cuoc xe                        |
| `TripExpenseList`    | Bang chi phi theo cuoc xe                                            |
| `PaymentHistoryList` | Lich su thanh toan cua cuoc xe                                       |
| `DebtOverviewCard`   | Tong hop phai thu, da thu, con lai                                   |
| `KpiCard`            | Card thong ke dashboard                                              |
| `SimpleReportChart`  | Bieu do doanh thu / chi phi / cong no                                |

### 5.3 Layout Components

| Component      | Description                         |
| -------------- | ----------------------------------- |
| `AdminLayout`  | Layout tong cua he thong            |
| `SidebarMenu`  | Menu resource va dashboard          |
| `PageHeader`   | Tieu de + hanh dong chinh           |
| `QuickStatRow` | Hang KPI tren dashboard             |
| `SectionCard`  | Nhom thong tin trong trang chi tiet |

---

## 6. Technical Approach

### 6.1 Project Structure

```txt
src/
├── app/
│   ├── App.tsx                  ← <Admin> root
│   ├── main.tsx
│   └── theme/
│       └── index.ts
├── data/
│   ├── db.ts                    ← Dexie database setup
│   ├── seed.ts                  ← Demo seed data
│   └── dataProvider.ts          ← react-admin dataProvider
├── resources/
│   ├── dashboard/
│   │   └── Dashboard.tsx
│   ├── trips/
│   │   ├── TripList.tsx
│   │   ├── TripCreate.tsx
│   │   ├── TripEdit.tsx
│   │   ├── TripShow.tsx
│   │   └── fields.tsx
│   ├── trip-expenses/
│   │   ├── TripExpenseList.tsx
│   │   ├── TripExpenseCreate.tsx
│   │   └── TripExpenseEdit.tsx
│   ├── payments/
│   │   ├── PaymentList.tsx
│   │   ├── PaymentCreate.tsx
│   │   └── PaymentEdit.tsx
│   ├── employees/
│   │   ├── EmployeeList.tsx
│   │   ├── EmployeeCreate.tsx
│   │   └── EmployeeShow.tsx
│   ├── leave-requests/
│   │   ├── LeaveRequestList.tsx
│   │   └── LeaveRequestCreate.tsx
│   └── payroll/
│       ├── PayrollList.tsx
│       └── PayrollCreate.tsx
├── components/
│   ├── layout/
│   ├── dashboard/
│   ├── fields/
│   └── forms/
├── utils/
│   ├── currency.ts
│   ├── date.ts
│   ├── ids.ts
│   └── reports.ts
└── types/
    └── index.ts
```

### 6.2 IndexedDB Schema (Dexie)

```ts
tripCodes: (id, code, departureDate, route, vehicleId, driverId, status);

trips: (++id,
  code,
  departureDate,
  route,
  customerName,
  customerPhone,
  vehicleId,
  assistantId,
  driverId,
  status,
  projectedRevenue,
  depositAmount,
  actualRevenue,
  createdAt,
  updatedAt);

tripExpenses: (++id,
  tripId,
  category,
  amount,
  spentByEmployeeId,
  expenseDate,
  note,
  createdAt);

payments: (++id, tripId, amount, paymentMethod, paymentDate, note, createdAt);

employees: (++id,
  fullName,
  role,
  phone,
  baseSalary,
  startDate,
  status,
  createdAt,
  updatedAt);

leaveRequests: (++id,
  employeeId,
  fromDate,
  toDate,
  leaveType,
  reason,
  status,
  createdAt);

payrollEntries: (++id,
  employeeId,
  payrollMonth,
  baseSalary,
  allowance,
  deduction,
  note,
  createdAt);

vehicles: (++id, plateNumber, vehicleType, seatCount, status);
```

### 6.3 Resource Mapping in react-admin

| Resource         | Purpose                        |
| ---------------- | ------------------------------ |
| `trips`          | Cuoc xe va nghiep vu trung tam |
| `trip-expenses`  | Chi phi cua tung cuoc xe       |
| `payments`       | Lich su thu tien / thanh toan  |
| `employees`      | Tai xe, phu xe, nhan su        |
| `leave-requests` | Nghi phep co ban               |
| `payroll`        | Cong luong co ban              |
| `vehicles`       | Danh muc xe                    |

### 6.4 Data Rules

- Cong no con lai = `actual or projected revenue - sum(payments.amount)`
- Tong chi phi chuyen = `sum(tripExpenses.amount by tripId)`
- Loi nhuan tam tinh = `doanh thu - chi phi`
- Xoa cuoc xe nen la soft delete o phase sau; demo v1 co the hard delete de don gian
- Ma cuoc xe phai duy nhat trong local database

### 6.5 Demo Constraints

- Khong co backend, khong co dang nhap that
- Du lieu luu local trong browser hien tai
- Khong dong bo giua nhieu may
- Nen co seed data va export JSON de tranh mat cong demo

---

## 7. Milestones

### Milestone 1 — Day 1

- Khoi tao app React + react-admin + Dexie
- Dinh nghia IndexedDB schema
- Tao resource `trips`
- Hoan thanh:
  - Danh sach cuoc xe
  - Form tao cuoc xe
  - Trang chi tiet cuoc xe co thong tin tong quan

### Milestone 2 — Day 2

- Tao resource `trip-expenses`
- Tao resource `payments`
- Hien tong chi phi va cong no trong trip detail
- Tao dashboard KPI co du lieu that tu IndexedDB

### Milestone 3 — Day 3

- Them `employees`, `leave-requests`, `payroll` o muc co ban
- Hoan thien bao cao don gian
- Seed du lieu demo
- Polish giao dien, format tien te, bo loc, thong bao thao tac

---

## 8. Non-Goals (Out of Scope for v1)

- Multi-user realtime
- Dang nhap, phan quyen day du
- Dong bo du lieu len server
- Tinh luong phuc tap theo chuyen, phu cap chi tiet, KPI nhan vien
- Dieu do xe thoi gian thuc
- Quan ly bao tri, dang kiem, bao hiem xe
- In phieu, hoa don dien tu, ket noi Zalo/SMS
- Mobile app native
- Bao cao nang cao va xuat Excel/PDF day du
