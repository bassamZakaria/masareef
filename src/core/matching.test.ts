import { expect, test } from "vitest";

import * as F from "./fixtures";
import { matchAccount } from "./matching";
import { parseSms } from "./parser";
import { AccountKind, BankId, type Account, type ParsedTxn } from "./types";

const acct = (id: string, bank: BankId | null, kind: AccountKind, last4: string | null): Account =>
  ({ id, bank, kind, name: id, last4, currency: "EGP", openingPiastres: 0 });

const txn = (text: string) => parseSms(text, F.NOW) as ParsedTxn;

const ACCOUNTS = [
  acct("hsbc-current", BankId.HSBC, AccountKind.Account, null),
  acct("hsbc-card", BankId.HSBC, AccountKind.Card, "4417"),
  acct("nbe-current", BankId.NBE, AccountKind.Account, "3381"),
];

test("matches by last 4 digits", () => {
  expect(matchAccount(txn(F.HSBC_CARD_PURCHASE), ACCOUNTS)).toBe("hsbc-card");
});

test("falls back to the only account of that bank and kind", () => {
  expect(matchAccount(txn(F.HSBC_SALARY), ACCOUNTS)).toBe("hsbc-current");
});

test("unknown card of a known bank stays unassigned when the kind is ambiguous", () => {
  const two = [...ACCOUNTS, acct("nbe-card-a", BankId.NBE, AccountKind.Card, "1111"), acct("nbe-card-b", BankId.NBE, AccountKind.Card, "2222")];
  expect(matchAccount(txn(F.NBE_CARD_PURCHASE), two)).toBeNull();
});

test("bank the user never added is unassigned", () => {
  expect(matchAccount(txn(F.NBE_PURCHASE), [ACCOUNTS[0]])).toBeNull();
});
