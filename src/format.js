// Các hàm tiện ích chuẩn hóa mã, định dạng tiền/ngày và tạo kết quả trả về.
function normalizeCode(value) {
  return String(value || '').trim().toLowerCase();
}

function formatMoneyNoUnit(amount) {
  return String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatMoney(amount) {
  return `${formatMoneyNoUnit(amount)} đ`;
}

function formatShortDate(dateStr) {
  const [, month, day] = dateStr.split('-');
  return `${day}/${month}`;
}

function isValidMonth(monthStr) {
  const m = String(monthStr || '').match(/^(\d{4})-(\d{2})$/);
  if (!m) return false;
  const month = Number(m[2]);
  return month >= 1 && month <= 12;
}

function formatMonth(monthStr) {
  const [year, month] = monthStr.split('-');
  return `${month}/${year}`;
}

function roundPercent(spent, limit) {
  if (limit <= 0) return 0;
  return Math.floor((spent * 200 + limit) / (limit * 2));
}

function daysRemainingInMonth(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return lastDay - day + 1;
}

function okResult(lines) {
  return { code: 0, lines };
}

function errorResult(message) {
  return { code: 1, errors: [message] };
}

module.exports = {
  normalizeCode,
  formatMoney,
  formatMoneyNoUnit,
  formatShortDate,
  isValidMonth,
  formatMonth,
  roundPercent,
  daysRemainingInMonth,
  okResult,
  errorResult,
};
