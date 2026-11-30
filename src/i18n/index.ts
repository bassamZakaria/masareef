/* eslint-disable import/no-named-as-default-member */
import { getLocales } from "expo-localization";
import * as Updates from "expo-updates";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { DevSettings, I18nManager } from "react-native";

import ar from "./ar.json";
import en from "./en.json";

export enum Language {
  En = "en",
  Ar = "ar",
}

export const LANGUAGE_SETTING = "language";

export const deviceLanguage = (): Language =>
  getLocales()[0]?.languageCode === Language.Ar ? Language.Ar : Language.En;

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ar: { translation: ar } },
  lng: deviceLanguage(),
  fallbackLng: Language.En,
  interpolation: { escapeValue: false },
});

export async function applyLanguage(lang: Language): Promise<void> {
  await i18n.changeLanguage(lang);
  const rtl = lang === Language.Ar;
  if (I18nManager.isRTL !== rtl) {
    I18nManager.allowRTL(rtl);
    I18nManager.forceRTL(rtl);
    // Layout direction only changes after a full reload.
    if (__DEV__) DevSettings.reload();
    else await Updates.reloadAsync();
  }
}

export default i18n;
