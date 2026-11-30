import { expect, test } from "vitest";

import { categorize } from "./categories";
import { Category, Direction } from "./types";

test.each([
  ["SEOUDI", Category.Groceries],
  ["CARREFOUR-Maadi", Category.Groceries],
  ["BUFFALO BURGER", Category.Dining],
  ["UBER *TRIP", Category.Transport],
  ["Vodafone Cash", Category.Bills],
  ["El Ezaby Pharmacy", Category.Health],
  ["AMAZON.EG", Category.Shopping],
  ["SOMETHING NEW", Category.Other],
])("%s → %s", (merchant, expected) => {
  expect(categorize(merchant, Direction.Out, false)).toBe(expected);
});

test("incoming money is income", () => {
  expect(categorize("AHMED MOSTAFA KAMEL", Direction.In, false)).toBe(Category.Income);
});

test("transfers are transfers", () => {
  expect(categorize("", Direction.Out, true)).toBe(Category.Transfers);
});
