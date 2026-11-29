import "@/i18n";

import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { AppStateProvider, useAppState } from "@/app-state";
import { useAndroidCapture } from "@/capture/useAndroidCapture";
import { useIosCapture } from "@/capture/useIosCapture";
import { DataProvider } from "@/db/DataProvider";
import { useColors } from "@/theme";

void SplashScreen.preventAutoHideAsync();

function Capture() {
  useIosCapture();
  useAndroidCapture();
  return null;
}

function Navigator() {
  const { ready, onboarded } = useAppState();
  const { t } = useTranslation();
  const c = useColors();

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  const modal = { presentation: "modal" as const, headerShown: true, headerStyle: { backgroundColor: c.surface }, headerTintColor: c.accent, headerTitleStyle: { color: c.text } };
  return (
    <>
    {onboarded ? <Capture /> : null}
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
      <Stack.Protected guard={onboarded}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="txn/[id]" options={{ ...modal, title: t("txn.editTitle") }} />
        <Stack.Screen name="paste" options={{ ...modal, title: t("settings.paste") }} />
        <Stack.Screen name="capture" options={{ ...modal, title: t("settings.capture") }} />
        <Stack.Screen name="account/[id]" options={{ ...modal, title: t("settings.accounts") }} />
      </Stack.Protected>
      <Stack.Protected guard={!onboarded}>
        <Stack.Screen name="onboarding/index" />
        <Stack.Screen name="onboarding/accounts" />
      </Stack.Protected>
    </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <DataProvider>
      <AppStateProvider>
        <Navigator />
      </AppStateProvider>
    </DataProvider>
  );
}
