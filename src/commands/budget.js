// Lệnh budget [mã danh mục]: tính số tiền còn được tiêu mỗi ngày từ hôm nay tới hết tháng.
const { readData } = require('../store');
const { today } = require('../dates');
const {
  normalizeCode,
  formatMoney,
  formatMonth,
  daysRemainingInMonth,
  okResult,
  errorResult,
} = require('../format');

function dailyAllowance(remaining, daysLeft) {
  if (remaining <= 0) return 0;
  return Math.floor(remaining / daysLeft / 1000) * 1000;
}

function formatBudgetLine(name, spent, limit, daysLeft, withDays) {
  const diff = limit - spent;
  if (diff < 0) {
    return `${name}: đã vượt ${formatMoney(-diff)}`;
  }
  const daily = dailyAllowance(diff, daysLeft);
  const suffix = withDays ? ` (còn ${daysLeft} ngày)` : '';
  return `${name}: còn ${formatMoney(diff)}, mỗi ngày ${formatMoney(daily)}${suffix}`;
}

function handleBudget(args) {
  if (args.length > 1) {
    return errorResult('Cách dùng: node src/app.js budget [mã danh mục]');
  }
  const currentDay = today();
  const month = currentDay.slice(0, 7);
  const daysLeft = daysRemainingInMonth(currentDay);
  const categories = readData('categories');
  const transactions = readData('transactions').filter(tx => tx.date.startsWith(`${month}-`));
  const spentByCode = new Map();

  for (const tx of transactions) {
    const key = normalizeCode(tx.category);
    spentByCode.set(key, (spentByCode.get(key) || 0) + tx.amount);
  }

  if (args.length === 1) {
    const rawCat = String(args[0]).trim();
    const cat = categories.find(c => normalizeCode(c.code) === normalizeCode(rawCat));
    if (!cat) {
      return errorResult(`Không có danh mục ${rawCat}`);
    }
    const spent = spentByCode.get(normalizeCode(cat.code)) || 0;
    return okResult([formatBudgetLine(cat.name, spent, cat.limit, daysLeft, true)]);
  }

  let totalSpent = 0;
  let totalLimit = 0;
  const lines = [`Ngân sách tháng ${formatMonth(month)} (còn ${daysLeft} ngày kể cả hôm nay):`];
  for (const cat of categories) {
    const spent = spentByCode.get(normalizeCode(cat.code)) || 0;
    totalSpent += spent;
    totalLimit += cat.limit;
    lines.push(formatBudgetLine(cat.name, spent, cat.limit, daysLeft, false));
  }
  lines.push(formatBudgetLine('Tổng', totalSpent, totalLimit, daysLeft, false));
  return okResult(lines);
}

module.exports = { handleBudget };
