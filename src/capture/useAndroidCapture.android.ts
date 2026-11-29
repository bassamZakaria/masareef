import { useEffect } from "react";
import { AppState } from "react-native";

import { useDb, useRefresh } from "@/db/DataProvider";
import { getSetting, ingestSmsTexts, setSetting } from "@/db/repo";

import SmsReader from "../../modules/sms-reader";

export const LAST_SMS_SYNC_SETTING = "lastSmsSync";
const CATCH_UP_OVERLAP_MS = 86_400_000;

export function useAndroidCapture(): void {
  const db = useDb();
  const refresh = useRefresh();

  useEffect(() => {
    if (!SmsReader) return;
    const reader = SmsReader;
    let running = false;
    const sync = async () => {
      if (running) return;
      running = true;
      try {
        const texts = await reader.drainPending();
        const last = await getSetting(db, LAST_SMS_SYNC_SETTING);
        const startedAt = Date.now();
        // Android skips broadcasts to a force-stopped app, so the inbox is the source of truth on open.
        if (last && reader.hasPermission()) texts.push(...(await reader.readInbox(Number(last) - CATCH_UP_OVERLAP_MS)));
        if (texts.length > 0) {
          const { added } = await ingestSmsTexts(db, texts, new Date());
          if (added > 0) refresh();
        }
        if (reader.hasPermission()) await setSetting(db, LAST_SMS_SYNC_SETTING, String(startedAt));
      } finally {
        running = false;
      }
    };
    void sync();
    const appState = AppState.addEventListener("change", (s) => s === "active" && void sync());
    const sms = reader.addListener("onSms", () => void sync());
    return () => {
      appState.remove();
      sms.remove();
    };
  }, [db, refresh]);
}
