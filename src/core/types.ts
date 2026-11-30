export const HOME_CURRENCY = "EGP";

export enum Direction {
  In = "in",
  Out = "out",
}

export enum BankId {
  HSBC = "hsbc",
  NBE = "nbe",
}

export enum ParsedKind {
  Txn = "txn",
  Statement = "statement",
  Notice = "notice",
}

export enum Category {
  Groceries = "groceries",
  Dining = "dining",
  Transport = "transport",
  Bills = "bills",
  Health = "health",
  Shopping = "shopping",
  Transfers = "transfers",
  Income = "income",
  Other = "other",
}

export type ParsedTxn = {
  kind: ParsedKind.Txn;
  bank: BankId | null;
  direction: Direction;
  amountPiastres: number;
  currency: string;
  occurredOn: string;
  last4: string | null;
  merchant: string;
  transfer: boolean;
  text: string;
};

export type ParsedStatement = {
  kind: ParsedKind.Statement;
  bank: BankId | null;
  last4: string | null;
  owedPiastres: number | null;
  text: string;
};

export type ParsedNotice = {
  kind: ParsedKind.Notice;
  text: string;
};

export type ParsedSms = ParsedTxn | ParsedStatement | ParsedNotice;

export enum AccountKind {
  Account = "account",
  Card = "card",
  Cash = "cash",
}

export enum TxnSource {
  Sms = "sms",
  Manual = "manual",
}

export type Account = {
  id: string;
  bank: BankId | null;
  kind: AccountKind;
  name: string;
  last4: string | null;
  currency: string;
  openingPiastres: number;
};

export type Txn = {
  id: string;
  accountId: string | null;
  direction: Direction;
  amountPiastres: number;
  currency: string;
  category: Category;
  merchant: string;
  occurredOn: string;
  source: TxnSource;
  smsHash: string | null;
  note: string;
};

export type Budget = {
  category: Category;
  month: string;
  limitPiastres: number;
};
