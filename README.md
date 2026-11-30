# Masareef (مصاريف)

An expense tracker for Egypt that reads your bank SMS alerts and turns them into a ledger, with budgets and spending insights. Arabic and English, fully offline: the app never sends your data anywhere.

<p>
  <img src="docs/screenshots/07-home.png" width="200" alt="Home: month spend against budget" />
  <img src="docs/screenshots/04-ledger.png" width="200" alt="Ledger with account and category filters" />
  <img src="docs/screenshots/05-budgets.png" width="200" alt="Monthly budgets per category" />
  <img src="docs/screenshots/06-insights.png" width="200" alt="Insights: by category, month over month, top merchants" />
</p>

## What it does

- **Reads bank SMS automatically.** Android: the app receives bank messages directly (and can import the last 90 days). iPhone: apps can't read SMS, so the app adds an **Add bank SMS** action to Shortcuts and walks you through a two-minute Message automation. You can also paste or share any alert.
- **Understands Egyptian bank formats** in English and Arabic: HSBC and National Bank of Egypt today (purchases, foreign-currency charges, transfers, salary, card statements). Statements, OTPs and notices are never recorded as spending, and the same SMS is never stored twice.
- **Matches each message to the right account or card** by its last 4 digits, and keeps anything it can't match visible so you can assign it.
- **Ledger, budgets, insights:** monthly budgets per category, spending by category, this month against last, and top merchants.
- **Arabic and English with full right-to-left layout.** Arabic-Indic digits are accepted everywhere you type a number.

## Privacy

No account, no server, no analytics: the app makes no network calls. Everything is stored in SQLite on the device and is excluded from Android backups. On iPhone, app data is part of your own device or iCloud backup like any app's. There is no in-app backup yet: uninstalling the app deletes your data.

SMS sender names are not authenticated by carriers, so a spoofed message that looks like a bank alert can still be recorded; you can delete it, and it will not come back.

## Stack

Expo SDK 58 · React Native · TypeScript · Expo Router · expo-sqlite · i18next · Vitest · Maestro.

```
src/core/      parser, account matching, insights — pure TypeScript, unit-tested
src/db/        SQLite schema, migrations and queries
src/app/       screens (Expo Router)
src/capture/   SMS capture glue for Android and iOS
modules/sms-reader/   local Expo module (Kotlin): SMS receiver + inbox import
app-intents/   Swift App Intent "Add bank SMS" for Shortcuts (expo-app-intents)
e2e/           Maestro flows
```

## Run it

Native modules mean Expo Go is not enough; build a development client:

```bash
npm install
npm run ios        # iOS simulator (Xcode required)
npm run android    # Android emulator or a connected phone
```

Checks:

```bash
npm test           # unit tests (parser, matching, insights, ingest)
npm run typecheck
npm run lint
maestro test e2e/onboarding-and-capture.yaml e2e/ledger-budgets-insights.yaml   # with the app running
```

## Adding a bank

Bank formats live in `src/core/parser.ts`, tested against `src/core/fixtures.ts`. Fixtures must be real messages (digits, names and amounts changed) — the formats are odd in ways nobody would invent. Add the sender name to `modules/sms-reader/android/.../BankSms.kt` so Android picks it up.

## Status

Early, personal project. Not on the stores yet. Claude integration (an MCP server and a skill to analyse your spending) is planned.
