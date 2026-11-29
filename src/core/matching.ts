import { AccountKind, type Account, type ParsedTxn } from "./types";

export function matchAccount(p: ParsedTxn, accounts: Account[]): string | null {
  if (p.last4) {
    const byLast4 = accounts.find((a) => a.last4 === p.last4 && a.bank === p.bank) ?? accounts.find((a) => a.last4 === p.last4);
    if (byLast4) return byLast4.id;
  }
  if (!p.bank) return null;
  // "credited" contains "credit": only the word card (or بطاقة) may mark a card message.
  const kind = /\bcard\b|بطاقة/i.test(p.text) && !p.transfer ? AccountKind.Card : AccountKind.Account;
  const pool = accounts.filter((a) => a.bank === p.bank && a.kind === kind);
  return pool.length === 1 ? pool[0].id : null;
}
