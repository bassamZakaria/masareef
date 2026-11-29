import { describe, expect, test } from "vitest";

import * as F from "./fixtures";
import { parseSms, smsHash, splitMessages } from "./parser";
import { BankId, Direction, ParsedKind, type ParsedTxn } from "./types";

const txn = (text: string, now = F.NOW): ParsedTxn => {
  const p = parseSms(text, now);
  if (p?.kind !== ParsedKind.Txn) throw new Error(`not a txn: ${text}`);
  return p;
};

describe("HSBC", () => {
  test("card purchase", () => {
    expect(txn(F.HSBC_CARD_PURCHASE)).toMatchObject({
      bank: BankId.HSBC, direction: Direction.Out, amountPiastres: 31550, currency: "EGP",
      occurredOn: "2026-08-28", last4: "4417", merchant: "SEOUDI", transfer: false,
    });
  });

  test("'Credit Card ... used' is spending, not income", () => {
    expect(txn(F.HSBC_CARD_PURCHASE).direction).toBe(Direction.Out);
  });

  test("foreign currency purchase keeps its currency", () => {
    expect(txn(F.HSBC_CARD_FX)).toMatchObject({ amountPiastres: 2000, currency: "USD", merchant: "OPENAI" });
  });

  test("transfer to own card is a transfer from the source account", () => {
    expect(txn(F.HSBC_TRANSFER_TO_CARD)).toMatchObject({
      direction: Direction.Out, amountPiastres: 300000, transfer: true, last4: null, occurredOn: "2026-09-01",
    });
  });

  test("salary is income", () => {
    expect(txn(F.HSBC_SALARY)).toMatchObject({ direction: Direction.In, amountPiastres: 3215000 });
  });

  test("security notice is a notice", () => {
    expect(parseSms(F.HSBC_SECURITY_NOTICE, F.NOW)?.kind).toBe(ParsedKind.Notice);
  });
});

describe("NBE", () => {
  test("account purchase", () => {
    expect(txn(F.NBE_PURCHASE)).toMatchObject({
      bank: BankId.NBE, direction: Direction.Out, amountPiastres: 74200, currency: "EGP",
      occurredOn: "2026-09-03", last4: "3381", merchant: "CARREFOUR-Maadi",
    });
  });

  test("incoming transfer", () => {
    expect(txn(F.NBE_INCOMING)).toMatchObject({
      direction: Direction.In, amountPiastres: 1500000, merchant: "AHMED MOSTAFA KAMEL", occurredOn: "2026-09-01",
    });
  });

  test("outgoing transfer", () => {
    expect(txn(F.NBE_TRANSFER_OUT)).toMatchObject({
      direction: Direction.Out, amountPiastres: 215075, merchant: "مريم ع***ي",
    });
  });

  test("card purchase", () => {
    expect(txn(F.NBE_CARD_PURCHASE)).toMatchObject({
      direction: Direction.Out, amountPiastres: 86000, last4: "5502", merchant: "BUFFALO BURGER",
    });
  });

  test("statement is not spending", () => {
    expect(parseSms(F.NBE_STATEMENT, F.NOW)).toMatchObject({
      kind: ParsedKind.Statement, last4: "5502", owedPiastres: 1840000,
    });
  });

  test("day-month without year resolves to this year", () => {
    expect(txn(F.NBE_PURCHASE, F.NOW).occurredOn).toBe("2026-09-03");
  });

  test("day-month without year in early January resolves to last year", () => {
    expect(txn(F.NBE_PURCHASE, new Date("2026-01-02T09:00:00Z")).occurredOn).toBe("2025-09-03");
  });
});

describe("general", () => {
  test("empty text is null", () => {
    expect(parseSms("   ", F.NOW)).toBeNull();
  });

  test("text without an amount is a notice", () => {
    expect(parseSms("Your OTP is 4821. Do not share it.", F.NOW)?.kind).toBe(ParsedKind.Notice);
  });

  test("hash ignores whitespace differences", () => {
    expect(smsHash(`  ${F.NBE_PURCHASE.replace(/ /g, "  ")}\n`)).toBe(smsHash(F.NBE_PURCHASE));
  });

  test("hash differs for different messages", () => {
    expect(smsHash(F.NBE_PURCHASE)).not.toBe(smsHash(F.NBE_CARD_PURCHASE));
  });

  test("split on blank lines", () => {
    expect(splitMessages(`${F.HSBC_CARD_PURCHASE}\n\n${F.NBE_PURCHASE}`)).toEqual([F.HSBC_CARD_PURCHASE, F.NBE_PURCHASE]);
  });

  test("split one alert per line when lines each carry money", () => {
    expect(splitMessages(`${F.HSBC_CARD_PURCHASE}\n${F.HSBC_CARD_FX}`)).toHaveLength(2);
  });

  test("a single message wrapped over lines stays one", () => {
    expect(splitMessages("HSBC: Your Credit Card ending with *** 4417\nhas been used for EGP 10.00 at X on 28AUG26.")).toHaveLength(1);
  });
});
