# Masareef v1 — design

## Intent
An expense tracker for people in Egypt that turns bank SMS alerts into a ledger
automatically. Portfolio project for the owner; real users later. Claude
integration (MCP + skill) is a later phase and is out of scope here.

## Goals
- Capture bank SMS automatically on Android and iPhone, fully on-device.
- Ledger, categories, monthly budgets, simple analysis.
- Arabic and English with RTL.

## Non-goals (v1)
- Any server, account, sync or backup. Export/import is deferred too.
- Claude MCP/skill, balance-gap reconciliation, investments/net worth.
- Store publishing (Android APK is sideloaded; iOS via dev build).

## Anti-goals
- Data leaving the device.
- Inventing SMS formats: parser fixtures are real bank wording with digits/amounts changed.

## Constraints
- Local only: SQLite on device (expo-sqlite).
- Needs a dev build (native modules); Expo Go is not enough.
- Banks at launch: HSBC and NBE (formats adapted from the owner's earlier app's
  fixtures, digits and amounts changed). More banks as real samples arrive.

## Approaches considered
- Finish the old `money` web app — rejected by the owner: new app, old one left untouched.
- Hosted backend (Supabase / Firebase) — rejected: the app is local only.
- **Chosen:** Expo (React Native, TypeScript) + on-device SQLite.

## How SMS gets in
- **Android:** a local Expo module listens for `SMS_RECEIVED` and can read the inbox
  (READ_SMS / RECEIVE_SMS) for an optional history import, filtered to known bank senders.
- **iPhone:** `expo-app-intents` exposes an "Add bank SMS" Shortcuts action. The in-app
  guide walks the user through a Message automation (sender = bank → run the action).
  Invocations queue (max 100) and are drained when the app opens.
  Fallback if the alpha package fails: a `masareef://add?sms=` deep link.
- **Both:** paste / share a message into the app.

## Data model (SQLite)
- `accounts` (id, bank, kind: account|card, name, last4, currency, opening_balance)
- `transactions` (id, account_id, amount, direction: in|out, currency, merchant,
  category, occurred_at, source: sms|manual, raw_sms_hash UNIQUE, note)
- `budgets` (category, month, limit)
- Dedupe on a hash of the raw SMS text.

## Screens
1. Onboarding: language, pick banks, add accounts/cards + opening balances.
2. Home: month spend vs budget, recent transactions.
3. Ledger: filter by month / account / category; edit, delete, add manual.
4. Budgets: per-category monthly limits with progress.
5. Insights: by category, this month vs last, top merchants.
6. Settings: language, accounts, SMS capture setup (Android permission / iOS Shortcut guide).

## Left to the builder
Component structure, charting library, exact category list and merchant rules,
visual design (clean, token-based, RTL-safe).
