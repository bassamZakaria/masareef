import { expect, test } from "vitest";

import { isIsoDate, normalizeDigits, parseAmount, shiftMonth } from "./dates";

test.each([
  ["250", 25000],
  ["1,250.5", 125050],
  ["٢٥٠", 25000],
  ["12٫75", 1275],
  [" 99.99 ", 9999],
])("parseAmount(%s) = %d", (input, expected) => {
  expect(parseAmount(input)).toBe(expected);
});

test.each(["", "abc", "1.234", "-5", "0", "0.00"])("parseAmount rejects %j", (input) => {
  expect(parseAmount(input)).toBeNull();
});

test("shiftMonth crosses years", () => {
  expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  expect(shiftMonth("2025-12", 1)).toBe("2026-01");
});

test("isIsoDate", () => {
  expect(isIsoDate("2026-09-03")).toBe(true);
  expect(isIsoDate("2026-02-30")).toBe(false);
  expect(isIsoDate("03-09-2026")).toBe(false);
});

test("normalizeDigits turns Arabic-Indic and Persian digits into ASCII", () => {
  expect(normalizeDigits("٤٤١٧")).toBe("4417");
  expect(normalizeDigits("۴۴۱۷")).toBe("4417");
  expect(normalizeDigits("12a")).toBe("12a");
});
