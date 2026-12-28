# Plan: Sổ chi tiêu cá nhân (`expenses`)

**Spec:** `docs/specs/expenses.md`

### Task 1: Hàm tiện ích định dạng và bộ định tuyến lệnh trong `src/app.js`

**Files:**
- Create: `src/format.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `src/dates.js` (`today`)
- Produces: `src/format.js` (`normalizeCode`, `formatMoney`, `formatMoneyNoUnit`, `formatShortDate`, `isValidMonth`, `formatMonth`, `roundPercent`, `daysRemainingInMonth`, `okResult`, `errorResult`), `src/app.js` (`run`, `USAGE`)

Các bước:
1. Tạo `src/format.js` (CommonJS, Node thuần) gồm:
   - `normalizeCode(value)`: trả `String(value || '').trim().toLowerCase()`.
   - `formatMoney(amount)`: định dạng số nguyên đồng với dấu chấm ngăn hàng nghìn và hậu tố ` đ` (ví dụ `1510000` → `1.510.000 đ`).
   - `formatMoneyNoUnit(amount)`: như trên nhưng bỏ ` đ` (dùng cho cột đã chi của `total`).
   - `formatShortDate(dateStr)`: đổi `YYYY-MM-DD` sang `dd/mm`.
   - `isValidMonth(monthStr)`: kiểm đúng dạng `YYYY-MM` với tháng từ `01` đến `12`.
   - `formatMonth(monthStr)`: đổi `YYYY-MM` sang `mm/yyyy`.
   - `roundPercent(spent, limit)`: nếu `limit <= 0` trả `0`; ngược lại trả `Math.floor((spent * 100) / limit + 0.5)` (0,5 làm tròn lên).
   - `daysRemainingInMonth(dateStr)`: tính số ngày từ `dateStr` tới hết tháng (bao gồm cả `dateStr`) bằng UTC.
   - `okResult(lines)` và `errorResult(message)` trả `{ code: 0, lines }` và `{ code: 1, errors: [message] }`.
2. Sửa `src/app.js`: cập nhật hàm `run(params)` để tách lệnh đầu tiên, dùng bảng ánh xạ handler rỗng cho tới khi các task sau gắn vào, lệnh rỗng hoặc không tồn tại trả `{ code: 1, errors: USAGE }`.
3. Dừng lại để đọc `git diff` và `git status --short`, không commit.

- Run: `node scripts/try.js unknown-cmd`
- Expected: dòng đầu `Cách dùng:`, kết thúc bằng `mã thoát 1`
- Run: `npm test`
- Expected: `pass 2`, `fail 16`

### Task 2: Lệnh `list` xem khoản chi theo tháng

**Files:**
- Create: `src/commands/list.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`formatMoney`, `formatShortDate`, `isValidMonth`, `formatMonth`, `okResult`, `errorResult`), `src/store.js` (`readData`), `src/dates.js` (`today`)
- Produces: `src/commands/list.js` (`handleList`)

Các bước:
1. Tạo `src/commands/list.js`: xuất `handleList(args)`.
   - Nếu không truyền tháng thì dùng `today().slice(0, 7)`.
   - Kiểm tra `isValidMonth(month)`; sai thì trả `errorResult('Tháng không hợp lệ: ' + month)`.
   - Đọc `categories` và `transactions` qua `readData`.
   - Lọc giao dịch có `date.startsWith(month)`, sắp xếp theo `date` tăng dần rồi `code` tăng dần.
   - Không có khoản chi nào thì trả `Tháng <mm/yyyy> chưa có khoản chi nào`, mã thoát 0.
   - Có khoản chi thì in `<mã> | <dd/mm> | <tên danh mục> | <số tiền> | <ghi chú hoặc ->`, dòng cuối `Tổng: <tổng tiền> (<n> khoản)`.
2. Sửa `src/app.js`: gắn lệnh `list` vào `run`.
3. Dừng lại để đọc `git diff` và `git status --short`, không commit.

- Run: `node scripts/try.js list 2026-12`
- Expected: có `GD004 | 01/12 | Ăn uống | 35.000 đ | Bún chả`, `GD015 | 11/12 | Đi lại | 50.000 đ | Đổ xăng`, `GD014 | 16/12 | Ăn uống | 30.000 đ | -`, `Tổng: 1.510.000 đ (13 khoản)`, `mã thoát 0`
- Run: `node scripts/try.js list 2026-11`
- Expected: có `GD001 | 25/11 | Ăn uống | 45.000 đ | Cơm trưa`, `GD002 | 28/11 | Học tập | 120.000 đ | Sách tiếng Anh`, `GD003 | 30/11 | Đi lại | 30.000 đ | Xe buýt`, `Tổng: 195.000 đ (3 khoản)`, `mã thoát 0`
- Run: `node scripts/try.js list`
- Expected: có `GD016 | 18/12 | Ăn uống | 25.000 đ | Bánh mì`, `Tổng: 1.510.000 đ (13 khoản)`, `mã thoát 0`
- Run: `node scripts/try.js list 2027-01`
- Expected: `Tháng 01/2027 chưa có khoản chi nào`, `mã thoát 0`
- Run: `node scripts/try.js list 2026-13`
- Expected: `Tháng không hợp lệ: 2026-13`, `mã thoát 1`

### Task 3: Lệnh `total` tổng hợp theo danh mục so với hạn mức

**Files:**
- Create: `src/commands/total.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`formatMoney`, `formatMoneyNoUnit`, `isValidMonth`, `roundPercent`, `okResult`, `errorResult`), `src/store.js` (`readData`), `src/dates.js` (`today`)
- Produces: `src/commands/total.js` (`handleTotal`)

Các bước:
1. Tạo `src/commands/total.js`: xuất `handleTotal(args)`.
   - Nếu không truyền tháng thì dùng `today().slice(0, 7)`.
   - Kiểm tra `isValidMonth(month)`; sai thì trả `errorResult('Tháng không hợp lệ: ' + month)`.
   - Đọc `categories` và `transactions` qua `readData`.
   - Với từng danh mục theo đúng thứ tự trong `categories.json`, cộng tổng `amount` của các khoản chi thuộc tháng đó; tính phần trăm bằng `roundPercent(spent, category.limit)`.
   - Dòng định dạng: `<tên>: <đã chi không có đ> / <hạn mức có đ> (<phần trăm>%)`, nối thêm ` vượt hạn mức` khi `spent > category.limit`.
   - Dòng cuối: `Tổng: <tổng đã chi có đ>`.
2. Sửa `src/app.js`: gắn lệnh `total` vào `run`.
3. Dừng lại để đọc `git diff` và `git status --short`, không commit.

- Run: `node scripts/try.js total 2026-12`
- Expected: có `Ăn uống: 330.000 / 1.500.000 đ (22%)`, `Đi lại: 310.000 / 300.000 đ (103%) vượt hạn mức`, `Học tập: 350.000 / 500.000 đ (70%)`, `Giải trí: 430.000 / 400.000 đ (108%) vượt hạn mức`, `Khác: 90.000 / 200.000 đ (45%)`, `Tổng: 1.510.000 đ`, `mã thoát 0`
- Run: `node scripts/try.js total 2027-01`
- Expected: có `Ăn uống: 0 / 1.500.000 đ (0%)`, `Tổng: 0 đ`, `mã thoát 0`
- Run: `node scripts/try.js total 12-2026`
- Expected: `Tháng không hợp lệ: 12-2026`, `mã thoát 1`

### Task 4: Lệnh `add` ghi một khoản chi mới

**Files:**
- Create: `src/commands/add.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`, `formatMoney`, `okResult`, `errorResult`), `src/store.js` (`readData`, `writeData`), `src/dates.js` (`today`, `isDate`, `formatDate`)
- Produces: `src/commands/add.js` (`handleAdd`)

Các bước:
1. Tạo `src/commands/add.js`: xuất `handleAdd(args)`.
   - Kiểm lỗi đúng thứ tự của `docs/contract.md`:
     1. Thiếu 3 tham số đầu (`args.length < 3`): `Cách dùng: node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]`.
     2. `!isDate(dateStr)`: `Ngày không hợp lệ: <dateStr>`.
     3. `dateStr > today()`: `Không ghi khoản chi cho ngày sau hôm nay: <dd/mm/yyyy>`.
     4. Số tiền không khớp `/^\d+$/` hoặc `Number(amountStr) <= 0`: `Số tiền không hợp lệ: <amountStr>`.
     5. Tìm danh mục theo `normalizeCode`; không có thì `Không có danh mục <rawCategoryTrimmed>`.
   - Sinh mã mới: lấy số lớn nhất của hậu tố số trong `transactions` + 1, pad 3 chữ số (`GD017`).
   - Ghi chú: `args.slice(3).join(' ')` (không có thì `""`).
   - Lưu `transactions` qua `writeData`, trả `Đã thêm <mã>: <dd/mm/yyyy>, <tên danh mục>, <số tiền>`.
2. Sửa `src/app.js`: gắn lệnh `add` vào `run`.
3. Dừng lại để đọc `git diff` và `git status --short`, không commit.

- Run: `node scripts/try.js add 2026-12-18 35000 an-uong Cơm trưa`
- Expected: `Đã thêm GD017: 18/12/2026, Ăn uống, 35.000 đ`, `mã thoát 0`
- Run: `node scripts/try.js add 2026-12-18 35000 AN-UONG Cơm trưa + list 2026-12`
- Expected: có `GD017 | 18/12 | Ăn uống | 35.000 đ | Cơm trưa`, `Tổng: 1.545.000 đ (14 khoản)`, `mã thoát 0`
- Run: `node scripts/try.js add 2026-12-18 35000`
- Expected: `Cách dùng: node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]`, `mã thoát 1`
- Run: `node scripts/try.js add 2026-02-30 35k an-vat`
- Expected: `Ngày không hợp lệ: 2026-02-30`, `mã thoát 1`
- Run: `node scripts/try.js add 2026-12-19 35000 an-uong`
- Expected: `Không ghi khoản chi cho ngày sau hôm nay: 19/12/2026`, `mã thoát 1`
- Run: `node scripts/try.js add 2026-12-18 35k an-vat`
- Expected: `Số tiền không hợp lệ: 35k`, `mã thoát 1`
- Run: `node scripts/try.js add 2026-12-18 35000 an-vat`
- Expected: `Không có danh mục an-vat`, `mã thoát 1`
- Run: `node scripts/try.js add 2026-12-18 35000 an-vat + list 2026-12`
- Expected: có `Không có danh mục an-vat`, `Tổng: 1.510.000 đ (13 khoản)`, `mã thoát 0`

### Task 5: Lệnh `delete` xóa khoản chi của tháng hiện tại

**Files:**
- Create: `src/commands/delete.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`, `formatMonth`, `okResult`, `errorResult`), `src/store.js` (`readData`, `writeData`), `src/dates.js` (`today`)
- Produces: `src/commands/delete.js` (`handleDelete`)

Các bước:
1. Tạo `src/commands/delete.js`: xuất `handleDelete(args)`.
   - Kiểm lỗi theo thứ tự:
     1. Thiếu mã (`args.length < 1` hoặc rỗng sau trim): `Cách dùng: node src/app.js delete <mã khoản chi>`.
     2. Không tìm thấy giao dịch khớp `normalizeCode`: `Không có khoản chi <rawCodeTrimmed>`.
     3. Giao dịch không thuộc tháng `today().slice(0, 7)`: `Không xóa được <mã trong dữ liệu>: khoản chi tháng <mm/yyyy> đã chốt`.
   - Xóa giao dịch khỏi mảng, lưu bằng `writeData`, trả `Đã xóa <mã trong dữ liệu>`.
2. Sửa `src/app.js`: gắn lệnh `delete` vào `run`.
3. Dừng lại để đọc `git diff` và `git status --short`, không commit.

- Run: `node scripts/try.js delete gd016 + list 2026-12`
- Expected: có `Đã xóa GD016`, `Tổng: 1.485.000 đ (12 khoản)`, `mã thoát 0`
- Run: `node scripts/try.js delete GD002`
- Expected: `Không xóa được GD002: khoản chi tháng 11/2026 đã chốt`, `mã thoát 1`
- Run: `node scripts/try.js delete GD999`
- Expected: `Không có khoản chi GD999`, `mã thoát 1`
- Run: `node scripts/try.js delete`
- Expected: `Cách dùng: node src/app.js delete <mã khoản chi>`, `mã thoát 1`
- Run: `npm test`
- Expected: `pass 18`, `fail 0`

### Task 6: Lệnh `budget` tính ngân sách mỗi ngày và cập nhật tài liệu

**Files:**
- Create: `src/commands/budget.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`, `formatMoney`, `formatMonth`, `daysRemainingInMonth`, `okResult`, `errorResult`), `src/store.js` (`readData`), `src/dates.js` (`today`)
- Produces: `src/commands/budget.js` (`handleBudget`)

Các bước:
1. Tạo `src/commands/budget.js`: xuất `handleBudget(args)`.
   - Nếu `args.length > 1` trả `errorResult('Cách dùng: node src/app.js budget [mã danh mục]')`.
   - Tính tháng hiện tại `month = today().slice(0, 7)` và `daysLeft = daysRemainingInMonth(today())`.
   - Hàm nội bộ tính mức chi mỗi ngày: `daily = Math.floor(remaining / daysLeft / 1000) * 1000`.
   - Khi truyền 1 mã danh mục: tìm theo `normalizeCode`; không có thì `Không có danh mục <rawTrimmed>`. Nếu vượt hạn mức in `<tên>: đã vượt <số tiền>`; ngược lại in `<tên>: còn <số tiền còn lại>, mỗi ngày <daily> (còn <daysLeft> ngày)`.
   - Khi không truyền tham số: dòng đầu `Ngân sách tháng <mm/yyyy> (còn <daysLeft> ngày kể cả hôm nay):`; tiếp theo từng danh mục `<tên>: đã vượt <số tiền>` hoặc `<tên>: còn <còn lại>, mỗi ngày <daily>`; dòng cuối `Tổng: ...`.
2. Sửa `src/app.js`: gắn lệnh `budget` vào `run` và thêm dòng `budget` vào `USAGE`.
3. Sửa `AGENTS.md`: bổ sung dòng lệnh mẫu `node scripts/try.js budget` vào mục `## Lệnh` (giữ tổng số dòng có chữ không quá 60).
4. Dừng lại để đọc `git diff` và `git status --short`, không commit.

- Run: `node scripts/try.js budget`
- Expected: có `Ngân sách tháng 12/2026 (còn 14 ngày kể cả hôm nay):`, `Ăn uống: còn 1.170.000 đ, mỗi ngày 83.000 đ`, `Đi lại: đã vượt 10.000 đ`, `Học tập: còn 150.000 đ, mỗi ngày 10.000 đ`, `Giải trí: đã vượt 30.000 đ`, `Khác: còn 110.000 đ, mỗi ngày 7.000 đ`, `Tổng: còn 1.390.000 đ, mỗi ngày 99.000 đ`, `mã thoát 0`
- Run: `node scripts/try.js budget AN-UONG`
- Expected: `Ăn uống: còn 1.170.000 đ, mỗi ngày 83.000 đ (còn 14 ngày)`, `mã thoát 0`
- Run: `node scripts/try.js budget di-lai`
- Expected: `Đi lại: đã vượt 10.000 đ`, `mã thoát 0`
- Run: `node scripts/try.js add 2026-12-18 35000 an-uong Cơm trưa + budget an-uong`
- Expected: có `Ăn uống: còn 1.135.000 đ, mỗi ngày 81.000 đ (còn 14 ngày)`, `mã thoát 0`
- Run: `node scripts/try.js budget an-vat`
- Expected: `Không có danh mục an-vat`, `mã thoát 1`
- Run: `node scripts/try.js budget an-uong thua`
- Expected: `Cách dùng: node src/app.js budget [mã danh mục]`, `mã thoát 1`
- Run: `npm test`
- Expected: `pass 18`, `fail 0`
