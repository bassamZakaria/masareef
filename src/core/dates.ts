export const currentMonth = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

export const today = (now = new Date()) => `${currentMonth(now)}-${String(now.getDate()).padStart(2, "0")}`;

export const shiftMonth = (month: string, delta: number): string => {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return currentMonth(d);
};

export function parseAmount(input: string): number | null {
  const normalized = normalizeDigits(input).replace(/[,\s]/g, "").replace("٫", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const piastres = Math.round(Number(normalized) * 100);
  return piastres > 0 ? piastres : null;
}

export function isIsoDate(s: string): boolean {
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return false;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.getFullYear() === Number(m[1]) && d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3]);
}

export const previousMonth = (month: string): string => shiftMonth(month, -1);

export const normalizeDigits = (s: string): string =>
  s.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0));
