# UI/UX Design System — Kandang Pagi

## Brand and appearance

- Product name: **Kandang Pagi**.
- Use the supplied logo from `public/logo.png` in the application. The sidebar mark and wordmark use `sidebar-primary` in both themes. Use the App Router icon files for the browser tab and Apple touch icon.
- Client-requested primary **red**; proposed token `#DC2626` with hover `#B91C1C`, pale red for subtle selected states. Preserve flexibility if the client later provides official brand colors.
- **Poppins** via `next/font/google`, applied consistently to body, forms, dialogs, tables, navigation, charts and PDF UI where applicable.
- Offer **Terang**, **Gelap** and **Sistem**. Persist the authenticated choice on the profile and apply it on sign-in. Sistem follows changes in the device color scheme.
- Use red for primary actions/active nav; success/warning/error use distinct semantic tokens. Not every status/chart should become red.
- A clean, modern operations dashboard: compact but readable, moderate radius/space, subtle surfaces and deliberate chart color use. No flat page of raw HTML primitives.

## Component contract

Use **library-generated shadcn/ui for Base UI**, including when rendering field controls and data tables. Inspect existing `components.json`; do NOT reinitialize to Radix or copy incompatible snippets. An app-specific `DatePicker`, `MoneyField`, `QuantityField`, `DataTable` or chart wrapper may be composed from shadcn components, but not be a homemade replacement for foundational Button/Dialog/Select/Input etc.

Recommended: sidebar, breadcrumb/header, Card, Tabs, Button, Badge, Table and TanStack Table, Input, Select, Checkbox, Textarea, Popover/Calendar, Dialog, AlertDialog, Sheet or Drawer, Tooltip, Skeleton, Form/Field, Sonner Toaster, DropdownMenu, Pagination. Install missing shadcn components via the current CLI and inspect generated source carefully.

## Sidebar and page map

Exactly one sidebar entry for each:

1. Dashboard
2. Populasi Ternak
3. Pakan
4. Produksi Telur
5. Kesehatan & Vaksin
6. Keuangan
7. Reseller
8. Laporan
9. Pengaturan

Permission-hide inaccessible modules and protect routes server-side. Within each page use tabs for subfeatures. Action button must reflect selected tab, e.g. on Pakan: `Tambah Pakan Masuk`, `Buat Mix Pakan`, `Catat Pakan Keluar`, `Catat Sisa Pakan` — never one vague `Tambah Data` for every tab.

## Data module visual hierarchy

1. Keep the module header compact and align its icon with the title.
2. Show the selected mode and its action near the top on mobile. Keep urgent context visible and allow secondary metrics to collapse under Ringkasan. Use two metric columns when labels fit and give long mobile currency values a full row.
3. Place the search and filter toolbar above the data. Show the applied WIB dates and removable filters. Use the same Calendar inside a desktop Popover or mobile Sheet. Apply a draft explicitly and retain compatible period and scope when switching modes.
4. Show the shared table with pagination and permissions. Keep a small pending indicator on the affected region while a navigation updates the last applied content.

## Dashboard and operational recording

- Put quick actions and current coverage first for operators. Use existing permission-checked forms with a one-use navigation intent. Show coverage for the current WIB business date independently of the historical range.
- Explain where daily counts are complete. Show zero when an observation records zero and use an em dash for unavailable measurements. Retain HDP, HHP and FCR definitions and the whole-farm restriction for cash.
- Use real daily observations with named chart series, readable axes in both themes and an accessible data table. Omit lines across missing records. Show an exact currency table if a value exceeds the safe range for a chart.
- Use the topbar attention panel for effective vaccination, sorting and Administrator correction conditions. Its count represents actionable categories. Resellers use their own scoped overview.

## Shared tables and actions

- Use `DataTable` for the shadcn table surface, `DataTableRow` for the first `#` column, `DataCell` for column-specific alignment and wrapping, and `PageLinks` for the result count and page controls. Use stable row IDs and column IDs. Row numbers follow the result order across pages.
- Filter the authorized result, sort typed values, then paginate. Use allowlisted Drizzle ordering for database-paginated accounts, account audit, and population history. Sort the existing dated flock snapshot before slicing. Use TanStack Table for report sections within the existing report limit. Keep browser sorting independent of the PDF order.
- Use `urut` and `arah` for URL sort state. Clicking a header cycles through ascending, descending, and the default order. Reset pagination on sort or filter changes. When a page has two tables with independent controls, use scoped query keys to preserve the other table's settings.
- Sort monetary amounts as bigint and weights in grams. Compare labels with Indonesian collation. Use nulls last and stable ties. Group incompatible dimensions by unit before comparing their quantities. Choose a clear primary key for composite columns.
- Keep the authorized action column stable across pages and put it at the right of the table scroll region. Render an ellipsis only on rows with authorized actions. Read-only Detail sheets expose the same displayed fields, including any columns hidden by the column picker. Keep essential identity and the active sort column visible.
- Use `StatusBadge` for lifecycle, eligibility or category and `SemanticIndicator` for directions and movement types. Green indicates success, amber pending or attention, red rejected or overdue, blue scheduled or informational, purple adjustments and revisions, and gray inactive, archived or opening balances. The indicator always includes a readable label. Colors for egg categories distinguish ungraded, brown, white and defective eggs.
- Distinguish `MetricCard` from tables with tinted surfaces, compact Lucide icons on inset tiles, and tabular values. Use the shared light/dark palette, retaining the distinction between zero and missing observations.
- Place Sonner notifications in the top right with Sonner's built-in rich colors and the active light/dark theme.

## Forms

- Use Zod on both client and server with the shared Base UI field, label and error composition. Focus the first invalid field and retain form input if a save fails.
- Date input must be usable on both mobile and desktop, with Jakarta-local date clearly displayed; do not rely only on raw browser date/time picker if UX degrades.
- Currency field displays `Rp`, accepts valid locale-friendly input, normalizes safely to exact IDR; quantities show kg/butir with explicit precision and conversion rules.
- Derived numbers (price/kg, mix totals, egg sale total) shown read-only and recalculated on server before commit.
- Use a desktop Dialog or mobile Sheet with a scrollable form body and persistent Batal and submit actions. Protect edited forms on dismissal and while saving. Use a searchable Combobox for long reference lists and Select for short enumerations.
- Display stock availability, constraints and consequences before transaction submission; sensible confirmation for cancellation, approval or stock impact.
- Preserve input after server-side errors and show field and form-level messages.

## Responsive acceptance

- Test at 320, 360, 375, 390, 430, 768, 1024, 1280 and 1440 px, including long Indonesian words, charts and error states.
- Keep horizontal scrolling within each table’s single keyboard-focusable scroll region. Allow meaningful long descriptions to wrap and keep amounts right-aligned.
- Buttons must be tappable; modals must fit viewport and scroll internally; keyboard focus remains visible and trapped when appropriate.
- Keep the mobile sidebar and place the compact module selector next to the active action. Keep pagination and form actions within the viewport. Show 12, 25 and 50 as supported table sizes, with 15 retained as the default for reports and audit.
- Skeleton loading for meaningful network fetches; avoid flashing `Menghubungkan...` or a fake live status for fast requests.

## Indonesian copy guidance

- Plain familiar labels: `Tambah`, `Simpan`, `Batalkan`, `Konfirmasi`, `Tanggal`, `Jumlah`, `Berat (kg)`, `Harga`, `Stok Tersedia`, `Belum Disortir`, `Menunggu Pencatatan`, `Koreksi Ditolak`, `Lihat Riwayat`.
- Never show developer jargon (ORM, Zod, JWT, transaction rollback) to operators.
- Distinguish stock **available** vs stock **already distributed**, current **zero** vs **not measured**; cash balance vs profit.
- Receipts and PDFs with Indonesian headings and dates.

## Review checklist

Use visible UI review for desktop/mobile. Verify form errors, menu tab actions, empty data, cross-role navigation, light/dark contrast, Poppins loading, toast timing, and page-level scroll. Correct major design regressions before stage commit.

## Reports

Show the applied family, WIB dates and scope beside Unduh PDF. Keep the scope fixed until filters are applied. Link to sections with unique anchors and preserve report notes. Browser table sorting, visibility and pagination leave the PDF dataset and ordering intact.
