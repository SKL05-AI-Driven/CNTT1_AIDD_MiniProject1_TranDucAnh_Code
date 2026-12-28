# AGENTS.md — `expenses`

## Lệnh
- `npm test`: chạy test hợp đồng gốc (`test/contract.test.js`, 18 ca).
- `node scripts/try.js list 2026-12`: xem khoản chi theo tháng trên bản sao (`TODAY=2026-12-18`).
- `node scripts/try.js total 2026-12`: tổng hợp theo danh mục so với hạn mức.
- `node scripts/try.js add 2026-12-18 35000 an-uong Cơm trưa`: thử ghi khoản chi mới (không sửa `data/`).
- `node scripts/try.js delete GD016`: thử xóa khoản chi tháng hiện tại.
- `node scripts/try.js budget`: xem định mức chi mỗi ngày tới hết tháng.

## Cấu trúc thư mục
- `src/`: mã nguồn chính; `src/app.js` export `{ run, USAGE }`, `src/store.js` đọc/ghi JSON, `src/dates.js` xử lý ngày UTC.
- `data/`: dữ liệu thật của Minh (chỉ đọc qua `store.js`).
- `docs/contract.md`: hợp đồng cố định 4 lệnh (`add`, `list`, `total`, `delete`).
- `scripts/try.js` và `test/contract.test.js`: công cụ chạy thử an toàn và bộ test gốc (`package.json` chạy `node --test`).

## Quy ước code
- Node.js thuần CommonJS, không cài gói ngoài; đọc/ghi qua `readData`/`writeData`, lấy ngày qua `today()`.
- Thành công trả `{ code: 0, lines }` (`console.log`); lỗi trả `{ code: 1, errors }` (1 dòng `console.error`, dữ liệu giữ nguyên).
- Không/sai lệnh in khối `Cách dùng:` ra `console.error`, mã thoát `1`.
- Mã danh mục/giao dịch không phân biệt hoa thường, trim hai đầu; tiền nguyên đồng dạng `1.510.000 đ`, ngày lưu `YYYY-MM-DD`.

## Yêu cầu chấp nhận (AC)
- AC-1: `npm test` đạt `18/18`; câu chữ, định dạng và mã thoát khớp `docs/contract.md`.
- AC-2: Kiểm lỗi đúng thứ tự; dữ liệu không đổi khi lệnh lỗi hoặc chạy qua `scripts/try.js`.
- AC-3: Lệnh `budget` tính định mức ngày tới hết tháng (gồm hôm nay), làm tròn xuống `1.000` đ, báo thẳng số tiền vượt.
- AC-4: `data/` nguyên vẹn ở mọi commit; `git status --short` sạch sau mỗi task.

## Không được làm
- Không sửa tay `data/`, `test/contract.test.js`, `docs/contract.md`, `scripts/try.js`, `package.json`.
- Không cài gói npm hoặc tạo `node_modules/`.
- Không tự `git commit`; luôn dừng kiểm `git diff` và `git status --short` sau mỗi task.
