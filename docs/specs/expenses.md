# Spec: Sổ chi tiêu cá nhân (`expenses`)

Người duyệt: Trần Đức Anh · Trạng thái: đã duyệt

## User story

Là Minh (sinh viên ở ký túc xá), mình muốn ghi khoản chi, xem danh sách theo tháng, tổng hợp so với hạn mức từng danh mục, xóa khoản chi nhầm trong tháng hiện tại và xem số tiền còn được tiêu mỗi ngày từ hôm nay tới hết tháng, để chủ động kiểm soát chi tiêu trước khi vượt hạn mức cuối tháng.

## Quy ước lệnh mới `budget [mã danh mục]`

- Tính cho tháng của `today()` (mặc định `2026-12-18` khi chạy qua `scripts/try.js`).
- Số ngày còn lại tính cả hôm nay tới ngày cuối tháng: tháng 12/2026 có 31 ngày nên từ 18/12 đến 31/12 là 14 ngày.
- Số tiền mỗi ngày được tiêu = làm tròn xuống bội của `1.000` (`Math.floor(còn lại / số ngày / 1000) * 1000`) để bảo đảm không vượt hạn mức khi tiêu đúng mức gợi ý.
- Mục đã vượt hạn mức (`đã chi > hạn mức`) báo thẳng số tiền vượt, không in mức chi mỗi ngày.
- Mục chưa có mã danh mục hợp lệ báo `Không có danh mục <mã đã trim>` ra `console.error`, mã thoát 1; truyền quá 1 tham số báo `Cách dùng: node src/app.js budget [mã danh mục]`, mã thoát 1.
- Mã danh mục không phân biệt hoa thường và bỏ khoảng trắng hai đầu.

## Tiêu chí chấp nhận

1. `node scripts/try.js list 2026-12` → `GD004 | 01/12 | Ăn uống | 35.000 đ | Bún chả`, `GD015 | 11/12 | Đi lại | 50.000 đ | Đổ xăng`, `GD014 | 16/12 | Ăn uống | 30.000 đ | -`, `Tổng: 1.510.000 đ (13 khoản)` → mã thoát 0
2. `node scripts/try.js list 2026-11` → `GD001 | 25/11 | Ăn uống | 45.000 đ | Cơm trưa`, `GD002 | 28/11 | Học tập | 120.000 đ | Sách tiếng Anh`, `GD003 | 30/11 | Đi lại | 30.000 đ | Xe buýt`, `Tổng: 195.000 đ (3 khoản)` → mã thoát 0
3. `node scripts/try.js list` → `GD016 | 18/12 | Ăn uống | 25.000 đ | Bánh mì`, `Tổng: 1.510.000 đ (13 khoản)` → mã thoát 0
4. `node scripts/try.js list 2027-01` → `Tháng 01/2027 chưa có khoản chi nào` → mã thoát 0
5. `node scripts/try.js list 2026-13` → `Tháng không hợp lệ: 2026-13` → mã thoát 1
6. `node scripts/try.js total 2026-12` → `Ăn uống: 330.000 / 1.500.000 đ (22%)`, `Đi lại: 310.000 / 300.000 đ (103%) vượt hạn mức`, `Học tập: 350.000 / 500.000 đ (70%)`, `Giải trí: 430.000 / 400.000 đ (108%) vượt hạn mức`, `Khác: 90.000 / 200.000 đ (45%)`, `Tổng: 1.510.000 đ` → mã thoát 0
7. `node scripts/try.js total 2027-01` → `Ăn uống: 0 / 1.500.000 đ (0%)`, `Tổng: 0 đ` → mã thoát 0
8. `node scripts/try.js total 12-2026` → `Tháng không hợp lệ: 12-2026` → mã thoát 1
9. `node scripts/try.js add 2026-12-18 35000 an-uong Cơm trưa` → `Đã thêm GD017: 18/12/2026, Ăn uống, 35.000 đ` → mã thoát 0
10. `node scripts/try.js add 2026-12-18 35000 AN-UONG Cơm trưa + list 2026-12` → `GD017 | 18/12 | Ăn uống | 35.000 đ | Cơm trưa`, `Tổng: 1.545.000 đ (14 khoản)` → mã thoát 0
11. `node scripts/try.js add 2026-12-18 35000` → `Cách dùng: node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]` → mã thoát 1
12. `node scripts/try.js add 2026-02-30 35k an-vat` → `Ngày không hợp lệ: 2026-02-30` → mã thoát 1
13. `node scripts/try.js add 2026-12-19 35000 an-uong` → `Không ghi khoản chi cho ngày sau hôm nay: 19/12/2026` → mã thoát 1
14. `node scripts/try.js add 2026-12-18 35k an-vat` → `Số tiền không hợp lệ: 35k` → mã thoát 1
15. `node scripts/try.js add 2026-12-18 35000 an-vat` → `Không có danh mục an-vat` → mã thoát 1
16. `node scripts/try.js add 2026-12-18 35000 an-vat + list 2026-12` → `Không có danh mục an-vat`, `Tổng: 1.510.000 đ (13 khoản)` → mã thoát 0
17. `node scripts/try.js delete gd016 + list 2026-12` → `Đã xóa GD016`, `Tổng: 1.485.000 đ (12 khoản)` → mã thoát 0
18. `node scripts/try.js delete GD002` → `Không xóa được GD002: khoản chi tháng 11/2026 đã chốt` → mã thoát 1
19. `node scripts/try.js delete GD999` → `Không có khoản chi GD999` → mã thoát 1
20. `node scripts/try.js delete` → `Cách dùng: node src/app.js delete <mã khoản chi>` → mã thoát 1
21. `node scripts/try.js budget` → `Ngân sách tháng 12/2026 (còn 14 ngày kể cả hôm nay):`, `Ăn uống: còn 1.170.000 đ, mỗi ngày 83.000 đ`, `Đi lại: đã vượt 10.000 đ`, `Học tập: còn 150.000 đ, mỗi ngày 10.000 đ`, `Giải trí: đã vượt 30.000 đ`, `Khác: còn 110.000 đ, mỗi ngày 7.000 đ`, `Tổng: còn 1.390.000 đ, mỗi ngày 99.000 đ` → mã thoát 0
22. `node scripts/try.js budget AN-UONG` → `Ăn uống: còn 1.170.000 đ, mỗi ngày 83.000 đ (còn 14 ngày)` → mã thoát 0
23. `node scripts/try.js budget di-lai` → `Đi lại: đã vượt 10.000 đ` → mã thoát 0
24. `node scripts/try.js add 2026-12-18 35000 an-uong Cơm trưa + budget an-uong` → `Ăn uống: còn 1.135.000 đ, mỗi ngày 81.000 đ (còn 14 ngày)` → mã thoát 0
25. `node scripts/try.js budget an-vat` → `Không có danh mục an-vat` → mã thoát 1
26. `node scripts/try.js budget an-uong thua` → `Cách dùng: node src/app.js budget [mã danh mục]` → mã thoát 1

## Ngoài phạm vi

- Không hỗ trợ vẽ biểu đồ chi tiêu, xuất tệp Excel/CSV hay giao diện web.
- Không thêm lệnh quản lý danh mục (thêm/sửa/xóa hạn mức trong `data/categories.json`).
- Không hỗ trợ tính ngân sách cho tháng khác tháng chứa `today()` trong lệnh `budget`.
- Không hỗ trợ nhập số tiền có đơn vị chữ (`35k`), dấu phân cách (`35.000`), số âm hoặc số 0.
- Không hỗ trợ sửa khoản chi cũ hoặc xóa khoản chi của tháng đã chốt trước tháng hiện tại.
