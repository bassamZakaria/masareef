import { useEffect } from "react";
import { AppState } from "react-native";

import { useDb, useRefresh } from "@/db/DataProvider";
import { ingestSmsTexts } from "@/db/repo";
import SmsReader from "../../modules/sms-reader";

export function useAndroidCapture(): void {
  const db = useDb();
  const refresh = useRefresh();

  useEffect(() => {
    if (!SmsReader) return;
    const reader = SmsReader;
    const drain = async () => {
      const texts = await reader.drainPending();
      if (texts.length === 0) return;
      await ingestSmsTexts(db, texts, new Date());
      refresh();
    };
    void drain();
    const appState = AppState.addEventListener("change", (s) => s === "active" && void drain());
    const sms = reader.addListener("onSms", () => void drain());
    return () => {
      appState.remove();
      sms.remove();
    };
  }, [db, refresh]);
}
