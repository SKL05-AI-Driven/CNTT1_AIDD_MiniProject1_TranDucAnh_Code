// Lệnh delete <mã khoản chi>: xóa một khoản chi thuộc tháng hiện tại.
const { readData, writeData } = require('../store');
const { today } = require('../dates');
const { normalizeCode, formatMonth, okResult, errorResult } = require('../format');

function handleDelete(args) {
  const rawCode = args.length > 0 ? String(args[0]).trim() : '';
  if (!rawCode) {
    return errorResult('Cách dùng: node src/app.js delete <mã khoản chi>');
  }

  const transactions = readData('transactions');
  const idx = transactions.findIndex(tx => normalizeCode(tx.code) === normalizeCode(rawCode));
  if (idx < 0) {
    return errorResult(`Không có khoản chi ${rawCode}`);
  }

  const target = transactions[idx];
  const txMonth = target.date.slice(0, 7);
  const currentMonth = today().slice(0, 7);
  if (txMonth !== currentMonth) {
    return errorResult(`Không xóa được ${target.code}: khoản chi tháng ${formatMonth(txMonth)} đã chốt`);
  }

  transactions.splice(idx, 1);
  writeData('transactions', transactions);
  return okResult([`Đã xóa ${target.code}`]);
}

module.exports = { handleDelete };
