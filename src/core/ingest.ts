import { categorize } from "./categories";
import { matchAccount } from "./matching";
import { parseSms, smsHash, splitMessages } from "./parser";
import { ParsedKind, TxnSource, type Account, type Txn } from "./types";

export function countTransactions(texts: string[], now: Date): number {
  const hashes = new Set<string>();
  for (const text of texts.flatMap(splitMessages)) if (parseSms(text, now)?.kind === ParsedKind.Txn) hashes.add(smsHash(text));
  return hashes.size;
}

export function planIngest(
  texts: string[],
  accounts: Account[],
  now: Date,
  newId: () => string,
  ignored: ReadonlySet<string> = new Set(),
): Txn[] {
  const seen = new Set<string>(ignored);
  const rows: Txn[] = [];
  for (const text of texts.flatMap(splitMessages)) {
    const hash = smsHash(text);
    if (seen.has(hash)) continue;
    seen.add(hash);
    const p = parseSms(text, now);
    if (p?.kind !== ParsedKind.Txn) continue;
    rows.push({
      id: newId(),
      accountId: matchAccount(p, accounts),
      direction: p.direction,
      amountPiastres: p.amountPiastres,
      currency: p.currency,
      category: categorize(p.merchant, p.direction, p.transfer),
      merchant: p.merchant,
      occurredOn: p.occurredOn,
      source: TxnSource.Sms,
      smsHash: hash,
      note: "",
    });
  }
  return rows;
}
