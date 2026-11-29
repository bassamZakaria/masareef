import { Category, Direction, type Budget, type Txn } from "./types";

const HOME_CURRENCY = "EGP";

const isSpend = (t: Txn, month: string) =>
  t.direction === Direction.Out &&
  t.category !== Category.Transfers &&
  t.currency === HOME_CURRENCY &&
  t.occurredOn.startsWith(month);

export const previousMonth = (month: string): string => {
  const [y, m] = month.split("-").map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
};

export const monthSpend = (txns: Txn[], month: string): number =>
  txns.reduce((sum, t) => (isSpend(t, month) ? sum + t.amountPiastres : sum), 0);

export function byCategory(txns: Txn[], month: string): { category: Category; piastres: number }[] {
  const totals = new Map<Category, number>();
  for (const t of txns) if (isSpend(t, month)) totals.set(t.category, (totals.get(t.category) ?? 0) + t.amountPiastres);
  return [...totals].map(([category, piastres]) => ({ category, piastres })).sort((a, b) => b.piastres - a.piastres);
}

export function compareMonths(txns: Txn[], month: string): { current: number; previous: number; deltaPct: number | null } {
  const current = monthSpend(txns, month);
  const previous = monthSpend(txns, previousMonth(month));
  return { current, previous, deltaPct: previous === 0 ? null : Math.round(((current - previous) / previous) * 100) };
}

export function topMerchants(txns: Txn[], month: string, n: number): { merchant: string; piastres: number; count: number }[] {
  const groups = new Map<string, { merchant: string; piastres: number; count: number }>();
  for (const t of txns) {
    if (!isSpend(t, month) || !t.merchant.trim()) continue;
    const key = t.merchant.trim().toLowerCase();
    const g = groups.get(key) ?? { merchant: t.merchant.trim(), piastres: 0, count: 0 };
    g.piastres += t.amountPiastres;
    g.count += 1;
    groups.set(key, g);
  }
  return [...groups.values()].sort((a, b) => b.piastres - a.piastres).slice(0, n);
}

export function budgetProgress(
  txns: Txn[],
  budgets: Budget[],
  month: string,
): { category: Category; spent: number; limit: number; ratio: number }[] {
  const spent = new Map(byCategory(txns, month).map((c) => [c.category, c.piastres]));
  return budgets
    .filter((b) => b.month === month && b.limitPiastres > 0)
    .map((b) => {
      const s = spent.get(b.category) ?? 0;
      return { category: b.category, spent: s, limit: b.limitPiastres, ratio: s / b.limitPiastres };
    });
}
