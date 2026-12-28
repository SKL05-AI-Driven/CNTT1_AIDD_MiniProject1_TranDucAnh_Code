// Sổ chi tiêu cá nhân. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const USAGE = [
  'Cách dùng:',
  '  node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]   ghi một khoản chi',
  '  node src/app.js list [YYYY-MM]                                 các khoản chi của tháng',
  '  node src/app.js total [YYYY-MM]                                tổng theo danh mục so với hạn mức',
  '  node src/app.js delete <mã khoản chi>                          xóa một khoản chi của tháng này',
  '  node src/app.js budget [mã danh mục]                           ngân sách còn lại mỗi ngày tới hết tháng',
];

const { handleList } = require('./commands/list');
const { handleTotal } = require('./commands/total');
const { handleAdd } = require('./commands/add');
const { handleDelete } = require('./commands/delete');
const { handleBudget } = require('./commands/budget');

const HANDLERS = {
  list: handleList,
  total: handleTotal,
  add: handleAdd,
  delete: handleDelete,
  budget: handleBudget,
};

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['list', '2026-12'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
function run(params) {
  if (!params || !params.length) return { code: 1, errors: USAGE };
  const [command, ...args] = params;
  const handler = Object.prototype.hasOwnProperty.call(HANDLERS, command) ? HANDLERS[command] : null;
  if (!handler) return { code: 1, errors: USAGE };
  return handler(args);
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
