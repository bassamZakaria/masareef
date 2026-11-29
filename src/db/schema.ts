import type { SQLiteDatabase } from "expo-sqlite";

const MIGRATIONS: string[] = [
  `
  CREATE TABLE accounts (
    id TEXT PRIMARY KEY NOT NULL,
    bank TEXT,
    kind TEXT NOT NULL,
    name TEXT NOT NULL,
    last4 TEXT,
    currency TEXT NOT NULL DEFAULT 'EGP',
    opening_piastres INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE transactions (
    id TEXT PRIMARY KEY NOT NULL,
    account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL,
    direction TEXT NOT NULL,
    amount_piastres INTEGER NOT NULL CHECK (amount_piastres > 0),
    currency TEXT NOT NULL DEFAULT 'EGP',
    category TEXT NOT NULL,
    merchant TEXT NOT NULL DEFAULT '',
    occurred_on TEXT NOT NULL,
    source TEXT NOT NULL,
    sms_hash TEXT UNIQUE,
    note TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL
  );
  CREATE INDEX transactions_occurred_on ON transactions (occurred_on);
  CREATE TABLE budgets (
    category TEXT NOT NULL,
    month TEXT NOT NULL,
    limit_piastres INTEGER NOT NULL,
    PRIMARY KEY (category, month)
  );
  CREATE TABLE settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
  `,
  `
  CREATE TABLE ignored_sms (
    sms_hash TEXT PRIMARY KEY NOT NULL
  );
  `,
];

export async function migrate(db: SQLiteDatabase): Promise<void> {
  await db.execAsync("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  const row = await db.getFirstAsync<{ user_version: number }>("PRAGMA user_version");
  const from = row?.user_version ?? 0;
  for (let v = from; v < MIGRATIONS.length; v++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[v]);
      await db.execAsync(`PRAGMA user_version = ${v + 1}`);
    });
  }
}
