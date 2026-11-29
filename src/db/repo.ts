import type { SQLiteDatabase } from "expo-sqlite";

import { countTransactions, planIngest } from "@/core/ingest";
import type { Account, AccountKind, BankId, Budget, Category, Direction, Txn, TxnSource } from "@/core/types";

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;

type AccountRow = { id: string; bank: string | null; kind: string; name: string; last4: string | null; currency: string; opening_piastres: number };
type TxnRow = {
  id: string; account_id: string | null; direction: string; amount_piastres: number; currency: string; category: string;
  merchant: string; occurred_on: string; source: string; sms_hash: string | null; note: string;
};

const toAccount = (r: AccountRow): Account => ({
  id: r.id, bank: r.bank as BankId | null, kind: r.kind as AccountKind, name: r.name, last4: r.last4,
  currency: r.currency, openingPiastres: r.opening_piastres,
});

const toTxn = (r: TxnRow): Txn => ({
  id: r.id, accountId: r.account_id, direction: r.direction as Direction, amountPiastres: r.amount_piastres,
  currency: r.currency, category: r.category as Category, merchant: r.merchant, occurredOn: r.occurred_on,
  source: r.source as TxnSource, smsHash: r.sms_hash, note: r.note,
});

export async function listAccounts(db: SQLiteDatabase): Promise<Account[]> {
  return (await db.getAllAsync<AccountRow>("SELECT * FROM accounts ORDER BY name")).map(toAccount);
}

export async function saveAccount(db: SQLiteDatabase, a: Account): Promise<void> {
  await db.runAsync(
    `INSERT INTO accounts (id, bank, kind, name, last4, currency, opening_piastres) VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET bank = excluded.bank, kind = excluded.kind, name = excluded.name,
       last4 = excluded.last4, currency = excluded.currency, opening_piastres = excluded.opening_piastres`,
    a.id, a.bank, a.kind, a.name, a.last4, a.currency, a.openingPiastres,
  );
}

export async function deleteAccount(db: SQLiteDatabase, id: string): Promise<void> {
  await db.runAsync("DELETE FROM accounts WHERE id = ?", id);
}

export async function listTxns(db: SQLiteDatabase, month?: string): Promise<Txn[]> {
  const rows = month
    ? await db.getAllAsync<TxnRow>("SELECT * FROM transactions WHERE occurred_on LIKE ? ORDER BY occurred_on DESC, created_at DESC", `${month}%`)
    : await db.getAllAsync<TxnRow>("SELECT * FROM transactions ORDER BY occurred_on DESC, created_at DESC");
  return rows.map(toTxn);
}

export async function listTxnsBetween(db: SQLiteDatabase, fromMonth: string, toMonth: string): Promise<Txn[]> {
  const rows = await db.getAllAsync<TxnRow>(
    "SELECT * FROM transactions WHERE occurred_on >= ? AND occurred_on < ? ORDER BY occurred_on DESC, created_at DESC",
    `${fromMonth}-01`, `${toMonth}-32`,
  );
  return rows.map(toTxn);
}

export async function listRecentTxns(db: SQLiteDatabase, limit: number): Promise<Txn[]> {
  return (await db.getAllAsync<TxnRow>("SELECT * FROM transactions ORDER BY occurred_on DESC, created_at DESC LIMIT ?", limit)).map(toTxn);
}

export async function countUnassigned(db: SQLiteDatabase): Promise<number> {
  return (await db.getFirstAsync<{ n: number }>("SELECT COUNT(*) AS n FROM transactions WHERE account_id IS NULL"))?.n ?? 0;
}

export async function getTxn(db: SQLiteDatabase, id: string): Promise<Txn | null> {
  const r = await db.getFirstAsync<TxnRow>("SELECT * FROM transactions WHERE id = ?", id);
  return r ? toTxn(r) : null;
}

export async function upsertTxn(db: SQLiteDatabase, t: Txn): Promise<void> {
  await db.runAsync(
    `INSERT INTO transactions (id, account_id, direction, amount_piastres, currency, category, merchant, occurred_on, source, sms_hash, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET account_id = excluded.account_id, direction = excluded.direction,
       amount_piastres = excluded.amount_piastres, currency = excluded.currency, category = excluded.category,
       merchant = excluded.merchant, occurred_on = excluded.occurred_on, note = excluded.note`,
    t.id, t.accountId, t.direction, t.amountPiastres, t.currency, t.category, t.merchant, t.occurredOn, t.source, t.smsHash, t.note, Date.now(),
  );
}

export async function deleteTxn(db: SQLiteDatabase, id: string): Promise<void> {
  await db.withTransactionAsync(async () => {
    // Remember deleted SMS so inbox catch-up and history import never bring them back.
    await db.runAsync("INSERT OR IGNORE INTO ignored_sms (sms_hash) SELECT sms_hash FROM transactions WHERE id = ? AND sms_hash IS NOT NULL", id);
    await db.runAsync("DELETE FROM transactions WHERE id = ?", id);
  });
}

let ingestQueue: Promise<unknown> = Promise.resolve();

export function ingestSmsTexts(db: SQLiteDatabase, texts: string[], now: Date): Promise<{ added: number; skipped: number }> {
  // expo-sqlite transactions do not block other callers, so imports must run one at a time.
  const run = ingestQueue.then(() => ingestNow(db, texts, now));
  ingestQueue = run.catch(() => undefined);
  return run;
}

async function ingestNow(db: SQLiteDatabase, texts: string[], now: Date): Promise<{ added: number; skipped: number }> {
  const ignored = new Set((await db.getAllAsync<{ sms_hash: string }>("SELECT sms_hash FROM ignored_sms")).map((r) => r.sms_hash));
  const rows = planIngest(texts, await listAccounts(db), now, newId, ignored);
  let added = 0;
  await db.withTransactionAsync(async () => {
    for (const t of rows) {
      const res = await db.runAsync(
        `INSERT OR IGNORE INTO transactions (id, account_id, direction, amount_piastres, currency, category, merchant, occurred_on, source, sms_hash, note, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        t.id, t.accountId, t.direction, t.amountPiastres, t.currency, t.category, t.merchant, t.occurredOn, t.source, t.smsHash, t.note, Date.now(),
      );
      added += res.changes;
    }
  });
  return { added, skipped: countTransactions(texts, now) - added };
}

export async function listBudgets(db: SQLiteDatabase, month: string): Promise<Budget[]> {
  const rows = await db.getAllAsync<{ category: string; month: string; limit_piastres: number }>(
    "SELECT * FROM budgets WHERE month = ?", month,
  );
  return rows.map((r) => ({ category: r.category as Category, month: r.month, limitPiastres: r.limit_piastres }));
}

export async function setBudget(db: SQLiteDatabase, b: Budget): Promise<void> {
  if (b.limitPiastres <= 0) {
    await db.runAsync("DELETE FROM budgets WHERE category = ? AND month = ?", b.category, b.month);
    return;
  }
  await db.runAsync(
    "INSERT INTO budgets (category, month, limit_piastres) VALUES (?, ?, ?) ON CONFLICT(category, month) DO UPDATE SET limit_piastres = excluded.limit_piastres",
    b.category, b.month, b.limitPiastres,
  );
}

export async function getSetting(db: SQLiteDatabase, key: string): Promise<string | null> {
  return (await db.getFirstAsync<{ value: string }>("SELECT value FROM settings WHERE key = ?", key))?.value ?? null;
}

export async function setSetting(db: SQLiteDatabase, key: string, value: string): Promise<void> {
  await db.runAsync("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", key, value);
}
