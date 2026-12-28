// Lệnh add <ngày> <số tiền> <mã danh mục> [ghi chú]: ghi thêm một khoản chi mới.
const { readData, writeData } = require('../store');
const { today, isDate, formatDate } = require('../dates');
const { normalizeCode, formatMoney, okResult, errorResult } = require('../format');

function nextCode(transactions) {
  let maxNum = 0;
  for (const tx of transactions) {
    const match = String(tx.code || '').match(/(\d+)$/);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `GD${String(maxNum + 1).padStart(3, '0')}`;
}

function handleAdd(args) {
  if (args.length < 3) {
    return errorResult('Cách dùng: node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]');
  }
  const dateStr = String(args[0]).trim();
  const amountStr = String(args[1]).trim();
  const rawCategory = String(args[2]).trim();
  const note = args.slice(3).join(' ');

  if (!isDate(dateStr)) {
    return errorResult(`Ngày không hợp lệ: ${dateStr}`);
  }
  if (dateStr > today()) {
    return errorResult(`Không ghi khoản chi cho ngày sau hôm nay: ${formatDate(dateStr)}`);
  }
  if (!/^\d+$/.test(amountStr) || Number(amountStr) <= 0) {
    return errorResult(`Số tiền không hợp lệ: ${amountStr}`);
  }

  const categories = readData('categories');
  const category = categories.find(c => normalizeCode(c.code) === normalizeCode(rawCategory));
  if (!category) {
    return errorResult(`Không có danh mục ${rawCategory}`);
  }

  const transactions = readData('transactions');
  const amount = Number(amountStr);
  const code = nextCode(transactions);
  transactions.push({ code, date: dateStr, amount, category: category.code, note });
  writeData('transactions', transactions);
  return okResult([`Đã thêm ${code}: ${formatDate(dateStr)}, ${category.name}, ${formatMoney(amount)}`]);
}

module.exports = { handleAdd };
