import { expect, test } from "vitest";

import { budgetProgress, byCategory, compareMonths, monthSpend, topMerchants } from "./insights";
import { Category, Direction, TxnSource, type Txn } from "./types";

let n = 0;
const t = (p: Partial<Txn>): Txn => ({
  id: `t${++n}`, accountId: "a", direction: Direction.Out, amountPiastres: 1000, currency: "EGP",
  category: Category.Other, merchant: "", occurredOn: "2026-09-10", source: TxnSource.Manual, smsHash: null, note: "", ...p,
});

const TXNS = [
  t({ amountPiastres: 5000, category: Category.Groceries, merchant: "SEOUDI" }),
  t({ amountPiastres: 3000, category: Category.Groceries, merchant: "seoudi" }),
  t({ amountPiastres: 2000, category: Category.Dining, merchant: "Costa" }),
  t({ amountPiastres: 90000, category: Category.Transfers }),
  t({ amountPiastres: 500000, direction: Direction.In, category: Category.Income }),
  t({ amountPiastres: 7000, currency: "USD", category: Category.Bills }),
  t({ amountPiastres: 4000, occurredOn: "2026-08-15", category: Category.Dining }),
];

test("month spend excludes income, transfers, foreign currency and other months", () => {
  expect(monthSpend(TXNS, "2026-09")).toBe(10000);
});

test("by category sorted descending", () => {
  expect(byCategory(TXNS, "2026-09")).toEqual([
    { category: Category.Groceries, piastres: 8000 },
    { category: Category.Dining, piastres: 2000 },
  ]);
});

test("compare months", () => {
  expect(compareMonths(TXNS, "2026-09")).toEqual({ current: 10000, previous: 4000, deltaPct: 150 });
});

test("no previous spend gives null delta", () => {
  expect(compareMonths(TXNS, "2026-08").deltaPct).toBeNull();
});

test("top merchants group case-insensitively", () => {
  expect(topMerchants(TXNS, "2026-09", 1)).toEqual([{ merchant: "SEOUDI", piastres: 8000, count: 2 }]);
});

test("budget progress", () => {
  expect(budgetProgress(TXNS, [{ category: Category.Groceries, month: "2026-09", limitPiastres: 10000 }], "2026-09")).toEqual([
    { category: Category.Groceries, spent: 8000, limit: 10000, ratio: 0.8 },
  ]);
});
