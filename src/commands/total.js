// Lệnh total [YYYY-MM]: tổng chi theo danh mục so với hạn mức của một tháng.
const { readData } = require('../store');
const { today } = require('../dates');
const {
  normalizeCode,
  formatMoney,
  formatMoneyNoUnit,
  isValidMonth,
  roundPercent,
  okResult,
  errorResult,
} = require('../format');

function handleTotal(args) {
  const month = args.length > 0 ? String(args[0]).trim() : today().slice(0, 7);
  if (!isValidMonth(month)) {
    return errorResult(`Tháng không hợp lệ: ${month}`);
  }
  const categories = readData('categories');
  const transactions = readData('transactions').filter(tx => tx.date.startsWith(`${month}-`));
  const spentByCode = new Map();
  let grandTotal = 0;

  for (const tx of transactions) {
    const key = normalizeCode(tx.category);
    spentByCode.set(key, (spentByCode.get(key) || 0) + tx.amount);
    grandTotal += tx.amount;
  }

  const lines = categories.map(cat => {
    const spent = spentByCode.get(normalizeCode(cat.code)) || 0;
    const pct = roundPercent(spent, cat.limit);
    const over = spent > cat.limit ? ' vượt hạn mức' : '';
    return `${cat.name}: ${formatMoneyNoUnit(spent)} / ${formatMoney(cat.limit)} (${pct}%)${over}`;
  });
  lines.push(`Tổng: ${formatMoney(grandTotal)}`);
  return okResult(lines);
}

module.exports = { handleTotal };
