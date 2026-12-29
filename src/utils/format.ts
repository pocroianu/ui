export function formatNumber(
  value: number,
  locale = "ro-RO",
  options: Intl.NumberFormatOptions = {},
) {
  return new Intl.NumberFormat(locale, options).format(value);
}
export function formatCurrency(
  value: number,
  currency = "RON",
  locale = "ro-RO",
  options: Intl.NumberFormatOptions = {},
) {
  return formatNumber(value, locale, {
    ...options,
    style: "currency",
    currency,
  });
}
export function formatPercent(
  value: number,
  locale = "ro-RO",
  options: Intl.NumberFormatOptions = { maximumFractionDigits: 1 },
) {
  return formatNumber(value, locale, { ...options, style: "percent" });
}
