import { HOME_CURRENCY } from "@/core/types";
import i18n, { Language } from "@/i18n";

const locale = () => (i18n.language === Language.Ar ? "ar-EG-u-nu-latn" : "en-EG");

export function formatMoney(piastres: number, currency = HOME_CURRENCY, signed = false): string {
  return new Intl.NumberFormat(locale(), {
    style: "currency", currency, maximumFractionDigits: 2, minimumFractionDigits: 0, signDisplay: signed ? "always" : "auto",
  }).format(piastres / 100);
}

export function formatMonth(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return new Intl.DateTimeFormat(locale(), { month: "long", year: "numeric" }).format(new Date(y, m - 1, 1));
}

export function formatDay(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat(locale(), { day: "numeric", month: "short" }).format(new Date(y, m - 1, d));
}

