// Lệnh list [YYYY-MM]: liệt kê các khoản chi của một tháng theo ngày rồi theo mã.
const { readData } = require('../store');
const { today } = require('../dates');
const {
  normalizeCode,
  formatMoney,
  formatShortDate,
  isValidMonth,
  formatMonth,
  okResult,
  errorResult,
} = require('../format');

function handleList(args) {
  const month = args.length > 0 ? String(args[0]).trim() : today().slice(0, 7);
  if (!isValidMonth(month)) {
    return errorResult(`Tháng không hợp lệ: ${month}`);
  }
  const categories = readData('categories');
  const nameByCode = new Map(categories.map(c => [normalizeCode(c.code), c.name]));
  const items = readData('transactions')
    .filter(tx => tx.date.startsWith(`${month}-`))
    .sort((a, b) => a.date.localeCompare(b.date) || a.code.localeCompare(b.code));

  if (!items.length) {
    return okResult([`Tháng ${formatMonth(month)} chưa có khoản chi nào`]);
  }
  let sum = 0;
  const lines = items.map(tx => {
    sum += tx.amount;
    const catName = nameByCode.get(normalizeCode(tx.category)) || tx.category;
    const note = tx.note ? tx.note : '-';
    return `${tx.code} | ${formatShortDate(tx.date)} | ${catName} | ${formatMoney(tx.amount)} | ${note}`;
  });
  lines.push(`Tổng: ${formatMoney(sum)} (${items.length} khoản)`);
  return okResult(lines);
}

module.exports = { handleList };
