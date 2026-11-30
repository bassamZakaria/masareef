import { expect, test } from "vitest";

import * as F from "./fixtures";
import { countTransactions, planIngest } from "./ingest";
import { AccountKind, BankId, Category, Direction, TxnSource, type Account } from "./types";

const ACCOUNTS: Account[] = [
  { id: "hsbc-card", bank: BankId.HSBC, kind: AccountKind.Card, name: "HSBC card", last4: "4417", currency: "EGP", openingPiastres: 0 },
];
let n = 0;
const id = () => `id${++n}`;

test("turns a transaction SMS into a row", () => {
  const [row] = planIngest([F.HSBC_CARD_PURCHASE], ACCOUNTS, F.NOW, id);
  expect(row).toMatchObject({
    accountId: "hsbc-card", direction: Direction.Out, amountPiastres: 31550, category: Category.Groceries,
    merchant: "SEOUDI", occurredOn: "2026-08-28", source: TxnSource.Sms,
  });
  expect(row.smsHash).toBeTruthy();
});

test("the same SMS twice in one batch is planned once", () => {
  expect(planIngest([F.HSBC_CARD_PURCHASE, ` ${F.HSBC_CARD_PURCHASE} `], ACCOUNTS, F.NOW, id)).toHaveLength(1);
});

test("notices and statements are not planned", () => {
  expect(planIngest([F.HSBC_SECURITY_NOTICE, F.NBE_STATEMENT, "OTP 1234"], ACCOUNTS, F.NOW, id)).toEqual([]);
});

test("SMS from an account the user did not add is kept unassigned", () => {
  const [row] = planIngest([F.NBE_PURCHASE], ACCOUNTS, F.NOW, id);
  expect(row.accountId).toBeNull();
});

test("a pasted block with several alerts is split", () => {
  expect(planIngest([`${F.HSBC_CARD_PURCHASE}\n\n${F.NBE_PURCHASE}`], ACCOUNTS, F.NOW, id)).toHaveLength(2);
});

test("messages the user deleted are not planned again", () => {
  const [row] = planIngest([F.HSBC_CARD_PURCHASE], ACCOUNTS, F.NOW, id);
  expect(planIngest([F.HSBC_CARD_PURCHASE], ACCOUNTS, F.NOW, id, new Set([row.smsHash!]))).toEqual([]);
});

test("ignored messages are reported as skipped, not as nothing found", () => {
  const [row] = planIngest([F.HSBC_CARD_PURCHASE], ACCOUNTS, F.NOW, id);
  const ignored = new Set([row.smsHash!]);
  const texts = [F.HSBC_CARD_PURCHASE, F.HSBC_SECURITY_NOTICE];
  const planned = planIngest(texts, ACCOUNTS, F.NOW, id, ignored);
  expect(planned).toEqual([]);
  expect(countTransactions(texts, F.NOW) - planned.length).toBe(1);
});
