export const businessTimeZone = "Asia/Jakarta";

const businessDateParts = new Intl.DateTimeFormat("en-CA", {
  timeZone: businessTimeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const localDate = new Intl.DateTimeFormat("id-ID", {
  timeZone: businessTimeZone,
  dateStyle: "long",
});
const shortDate = new Intl.DateTimeFormat("id-ID", {
  timeZone: businessTimeZone, day: "numeric", month: "short", year: "numeric",
});
const dayMonth = new Intl.DateTimeFormat("id-ID", { timeZone: businessTimeZone, day: "numeric", month: "short" });
const idr = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
const quantity = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 3 });

export function businessDate(at = new Date()) {
  return businessDateParts.format(at);
}

export function formatDate(date: string) {
  return localDate.format(new Date(`${date}T00:00:00+07:00`));
}

export function formatDateShort(date: string) {
  return shortDate.format(jakartaStart(date));
}

export function formatBusinessPeriod(from: string, to: string) {
  const end = formatDateShort(to);
  if (from === to) return `${end} WIB`;
  const start = from.slice(0, 4) === to.slice(0, 4) ? dayMonth.format(jakartaStart(from)) : formatDateShort(from);
  return `${start} – ${end} WIB`;
}

export function formatIDR(value: number | bigint) {
  return idr.format(value);
}

export function formatQuantity(value: number | bigint) {
  return quantity.format(value);
}

export function jakartaStart(date: string) {
  return new Date(`${date}T00:00:00+07:00`);
}

export function shiftBusinessDate(date: string, days: number) {
  const at = jakartaStart(date);
  at.setUTCDate(at.getUTCDate() + days);
  return businessDate(at);
}

export function datesBetween(from: string, to: string) {
  const values: string[] = [];
  for (let date = from; date <= to; date = shiftBusinessDate(date, 1)) values.push(date);
  return values;
}
