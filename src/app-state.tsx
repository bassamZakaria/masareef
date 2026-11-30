import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

import { getSetting, setSetting } from "@/db/repo";
import { useDb } from "@/db/DataProvider";
import { applyLanguage, deviceLanguage, Language, LANGUAGE_SETTING } from "@/i18n";

const ONBOARDED_SETTING = "onboarded";

type AppState = { ready: boolean; onboarded: boolean; language: Language; finishOnboarding: () => Promise<void>; setLanguage: (l: Language) => Promise<void> };

const Ctx = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const db = useDb();
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [language, setLang] = useState(deviceLanguage());

  useEffect(() => {
    (async () => {
      let lang = deviceLanguage();
      try {
        const stored = await getSetting(db, LANGUAGE_SETTING);
        if (stored === Language.Ar || stored === Language.En) lang = stored;
        setLang(lang);
        setOnboarded((await getSetting(db, ONBOARDED_SETTING)) === "1");
      } finally {
        setReady(true);
      }
      await applyLanguage(lang);
    })();
  }, [db]);

  const finishOnboarding = useCallback(async () => {
    await setSetting(db, ONBOARDED_SETTING, "1");
    setOnboarded(true);
  }, [db]);

  const setLanguage = useCallback(async (l: Language) => {
    await setSetting(db, LANGUAGE_SETTING, l);
    setLang(l);
    await applyLanguage(l);
  }, [db]);

  return <Ctx.Provider value={{ ready, onboarded, language, finishOnboarding, setLanguage }}>{children}</Ctx.Provider>;
}

export function useAppState(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAppState outside AppStateProvider");
  return v;
}
