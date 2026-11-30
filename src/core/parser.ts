import { isIsoDate } from "./dates";
import { BankId, Direction, ParsedKind, type ParsedSms } from "./types";

const N = String.raw`\d[\d,]*(?:\.\d{1,2})?`;
const MONTHS: Record<string, number> = {
  JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12,
};

const TXN_VERB = /has been used|debited|credited|transferred|withdraw|reversal|refund|خصم|إضافة|اضافة|تحويل|ايداع|إيداع/i;

const toPiastres = (s: string) => Math.round(Number(s.replace(/,/g, "")) * 100);
const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const normalize = (raw: string) => raw.replace(/\s+/g, " ").trim();

function withYear(month: number, day: number, now: Date): string {
  const y = now.getFullYear();
  const guess = iso(y, month, day);
  const daysAhead = (Date.parse(guess) - now.getTime()) / 86_400_000;
  return daysAhead > 45 ? iso(y - 1, month, day) : guess;
}

function extractDate(text: string, now: Date): string {
  const found = findDate(text, now);
  return found && isIsoDate(found) ? found : iso(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

function findDate(text: string, now: Date): string | null {
  let m = text.match(/\b(\d{1,2})([A-Z]{3})(\d{2})\b/i);
  if (m && MONTHS[m[2].toUpperCase()]) return iso(2000 + Number(m[3]), MONTHS[m[2].toUpperCase()], Number(m[1]));
  m = text.match(/\b(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})\b/);
  if (m) return iso(Number(m[3]), Number(m[2]), Number(m[1]));
  m = text.match(/يوم\s*(\d{1,2})-(\d{1,2})/);
  if (m) return withYear(Number(m[2]), Number(m[1]), now);
  return null;
}

function stripAvailable(text: string): string {
  return text
    .replace(new RegExp(String.raw`available\s+(?:balance|limit)\s+is\s+(?:EGP|USD|EUR|GBP|LE)?\s*${N}`, "i"), " ")
    .replace(new RegExp(String.raw`(?:الرصيد المتاح|المتاح)\s*${N}`), " ");
}

function extractAmount(text: string): { piastres: number; currency: string; sign: string | null } | null {
  let m = text.match(new RegExp(String.raw`بمبلغ\s*(${N})`));
  if (m) return { piastres: toPiastres(m[1]), currency: "EGP", sign: null };
  m = text.match(new RegExp(String.raw`(?:تم\s*)?خصم\s*(${N})`));
  if (m) return { piastres: toPiastres(m[1]), currency: "EGP", sign: null };
  m = text.match(new RegExp(String.raw`\b(EGP|USD|EUR|GBP|LE)\s*(${N})\s*([+\-])?`, "i"));
  if (m) {
    const code = m[1].toUpperCase();
    return { piastres: toPiastres(m[2]), currency: code === "LE" ? "EGP" : code, sign: m[3] ?? null };
  }
  m = text.match(new RegExp(String.raw`(${N})\s*(?:جم|ج\.?م)`));
  if (m) return { piastres: toPiastres(m[1]), currency: "EGP", sign: null };
  return null;
}

function extractLast4(text: string): string | null {
  const m =
    text.match(/ending\s+with\s*\**\s*(\d{4})/i) ??
    text.match(/(?:بطاقة الائتمان|بطاقتكم الائتمانية)\s*رقم\s*(\d{3,4})/) ??
    text.match(/حسابكم\s*رقم\s*(\d{3,4})/);
  return m ? m[1] : null;
}

// Arabic letters are not \w, so \b never matches after them: these lookaheads must not use \b.
function extractMerchant(text: string): string {
  const m =
    text.match(/عند\s+(.+?)(?=\s*(?:يوم|رقم|المتاح|بإستخدام|باستخدام|الساعة)|$)/) ??
    text.match(/\bat\s+(.+?)(?=\s+(?:on|with|using|for|dated|has|have|was)\b|[.,;]|$)/i) ??
    text.match(/جم\s*من\s+(.+?)(?=\s*رقم مرجعي|\s*يوم|$)/) ??
    text.match(/إلى\s+(.+?)(?=\s*رقم مرجعي|\s*يوم|$)/);
  return m ? m[1].trim() : "";
}

function extractDirection(text: string, sign: string | null): Direction {
  if (sign === "-") return Direction.Out;
  if (sign === "+") return Direction.In;
  if (/تم\s*(?:إضافة|ايداع|إيداع)|لحسابكم/.test(text)) return Direction.In;
  if (/تم\s*خصم|من حسابكم|تم تنفيذ تحويل/.test(text)) return Direction.Out;
  if (/\brefund|\breversal/i.test(text)) return Direction.In;
  if (/has been used|withdraw|debited|transferred(?!\s+from)/i.test(text)) return Direction.Out;
  // "Credit Card" contains "credit": only the whole word "credited" may mark money coming in.
  if (/\bcredited\b|deposit|salary|received/i.test(text)) return Direction.In;
  if (/purchase/i.test(text)) return Direction.Out;
  return Direction.Out;
}

function detectBank(text: string): BankId | null {
  if (/\bHSBC\b/i.test(text)) return BankId.HSBC;
  if (/\bNBE\b|الأهلي|حسابكم|بطاقة الائتمان رقم|تم تنفيذ تحويل|رصيد مديونية/.test(text)) return BankId.NBE;
  return null;
}

export function parseSms(raw: string, now: Date): ParsedSms | null {
  const text = normalize(raw ?? "");
  if (!text) return null;
  const bank = detectBank(text);

  if (/إجمالي رصيد مديونية|statement balance/i.test(text)) {
    const owed = text.match(new RegExp(String.raw`هو\s*(${N})`)) ?? text.match(new RegExp(String.raw`is\s*(?:EGP)?\s*(${N})`, "i"));
    return { kind: ParsedKind.Statement, bank, last4: extractLast4(text), owedPiastres: owed ? toPiastres(owed[1]) : null, text };
  }

  const amount = extractAmount(stripAvailable(text));
  if (!amount || amount.piastres <= 0 || !TXN_VERB.test(text)) return { kind: ParsedKind.Notice, text };

  const transfer = /transferred\b.*\bto your credit card/i.test(text);
  return {
    kind: ParsedKind.Txn,
    bank,
    direction: extractDirection(text, amount.sign),
    amountPiastres: amount.piastres,
    currency: amount.currency,
    occurredOn: extractDate(text, now),
    // On a transfer to a card the card named is the destination; the balance belongs to the source account.
    last4: transfer ? null : extractLast4(text),
    merchant: extractMerchant(text),
    transfer,
    text,
  };
}

export function splitMessages(raw: string): string[] {
  const hasMoney = (s: string) => /(?:EGP|USD|LE|L\.E\.?|\$|جم|ج\.م)\s*\d|\d\s*(?:جم|ج\.م)/i.test(s);
  let parts = raw.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  if (parts.length <= 1) {
    const lines = raw.split(/\n/).map((s) => s.trim()).filter(Boolean);
    if (lines.length > 1 && lines.every(hasMoney)) parts = lines;
    else parts = parts.map(normalize);
  }
  return parts;
}

export function smsHash(raw: string): string {
  const text = normalize(raw);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `${(h >>> 0).toString(16).padStart(8, "0")}-${text.length}`;
}
