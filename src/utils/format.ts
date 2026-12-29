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

// Recognize the locale's grouping before trying an alternate decimal key.
// In ro-RO "1.234" is grouped, but "12.5" can only be a decimal.
export function parseNumber(input: string, locale = "ro-RO"): number | null {
  const fmt = new Intl.NumberFormat(locale);
  const parts = fmt.formatToParts(-1234567.8);
  const symbol = (type: Intl.NumberFormatPartTypes) => parts.find((p) => p.type === type)?.value;
  const decimal = symbol("decimal") ?? ".";
  const spaces = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");
  const group = spaces(symbol("group") ?? "");
  let text = spaces(input.trim()).replace(/[\u061c\u200e\u200f]/g, "");
  const sign = text.startsWith(symbol("minusSign") ?? "-") || text.startsWith("-") ? -1 : 1;
  if (sign < 0 || text.startsWith("+")) text = text.slice(1);
  const digits = (s: string) => {
    if (/[^\x00-\x7F]/.test(s)) {
      for (let i = 0; i < 10; i++) s = s.replaceAll(fmt.format(i), String(i));
    }
    return s;
  };
  text = digits(text);
  let [whole, fraction, ...extra] = text.split(decimal);
  if (extra.length) return null;
  if (group && whole.includes(group)) {
    const plain = whole.replaceAll(group, "");
    if (/^\d+$/.test(plain) && digits(spaces(fmt.format(Number(plain)))) === whole) whole = plain;
  }
  if (fraction === undefined && (whole.includes(".") || whole.includes(","))) {
    const split = whole.split(/[.,]/);
    if (split.length !== 2) return null;
    [whole, fraction] = split;
  }
  if (!/^\d*$/.test(whole) || !/^\d*$/.test(fraction ?? "") || (!whole && !fraction)) return null;
  const value = Number(whole + "." + (fraction ?? "")) * sign;
  return Number.isFinite(value) ? value : null;
}
