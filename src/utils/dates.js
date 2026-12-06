// Formats a "YYYY-MM" range the way the portfolio writes it:
// "June to September 2025", or "December 2025 to March 2026" across years.
const MONTHS = ["January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December"];

export function monthName(value) {
  return MONTHS[Number(value.slice(5, 7)) - 1];
}

export function monthYear(value) {
  return `${monthName(value)} ${value.slice(0, 4)}`;
}

export function sameYear(start, end) {
  return start.slice(0, 4) === end.slice(0, 4);
}
