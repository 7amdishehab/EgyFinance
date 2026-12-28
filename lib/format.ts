import type { Lang } from "@/types/market";

/** Western digits in both languages, as on Egyptian price boards and bank apps. */
const locale = (lang: Lang) => (lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB");

export const money = (n: number, digits = 0) =>
  n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const rate = (n: number) => money(n, n >= 1 ? 2 : 4);

export const percent = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toFixed(2)}%`;

export const shortDate = (date: string, lang: Lang) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString(locale(lang), { day: "numeric", month: "short" });

export function moment(iso: string, lang: Lang) {
  const at = new Date(iso);
  const sameDay = at.toDateString() === new Date().toDateString();
  const time = at.toLocaleTimeString(locale(lang), { hour: "numeric", minute: "2-digit" });
  return sameDay ? time : `${at.toLocaleDateString(locale(lang), { day: "numeric", month: "long" })}, ${time}`;
}

export function ago(iso: string, lang: Lang) {
  const minutes = Math.min(0, Math.round((Date.parse(iso) - Date.now()) / 60_000));
  const relative = new Intl.RelativeTimeFormat(locale(lang), { numeric: "auto" });
  if (minutes > -60) return relative.format(minutes, "minute");
  if (minutes > -1440) return relative.format(Math.round(minutes / 60), "hour");
  return relative.format(Math.round(minutes / 1440), "day");
}

/** What a person typed in a number field, Arabic digits included, as a plain decimal */
export const typedNumber = (text: string, max = 10) =>
  text
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/٫/g, ".")
    .replace(/[^0-9.]/g, "")
    .replace(/(\..*)\./g, "$1")
    .slice(0, max);
