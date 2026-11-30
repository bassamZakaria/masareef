import * as AppIntents from "expo-app-intents";
import { useRef } from "react";

import { useDb, useRefresh } from "@/db/DataProvider";
import { ingestSmsTexts } from "@/db/repo";

export const ADD_BANK_SMS_INTENT = "addBankSms";

export function useIosCapture(): void {
  const db = useDb();
  const refresh = useRefresh();
  const handled = useRef(new Set<string>());

  AppIntents.useAppIntents(async (pending) => {
    const fresh = pending.filter((i) => i.name === ADD_BANK_SMS_INTENT && !handled.current.has(i.id));
    if (fresh.length === 0) return;
    const texts = fresh.map((i) => (typeof i.params?.text === "string" ? i.params.text : "")).filter(Boolean);
    // Ingest is idempotent by SMS hash, so a crash before removal only re-delivers duplicates that are ignored.
    await ingestSmsTexts(db, texts, new Date());
    for (const i of fresh) {
      handled.current.add(i.id);
      await AppIntents.removePendingInvocationAsync(i.id);
    }
    refresh();
  });
}
