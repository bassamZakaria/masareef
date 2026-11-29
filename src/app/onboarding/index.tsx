import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { useAppState } from "@/app-state";
import { Language } from "@/i18n";
import { space } from "@/theme";
import { Button, Card, Chip, ChipRow, Label, Screen, Title } from "@/ui";

export default function Welcome() {
  const { t } = useTranslation();
  const { language, setLanguage } = useAppState();
  return (
    <Screen>
      <View style={{ gap: space.sm, paddingTop: space.xl }}>
        <Title>{t("app.name")}</Title>
        <Label>{t("onboarding.welcome")}</Label>
        <Label soft>{t("onboarding.welcomeHint")}</Label>
      </View>
      <Card>
        <Label soft>{t("onboarding.language")}</Label>
        <ChipRow>
          <Chip label="English" selected={language === Language.En} onPress={() => setLanguage(Language.En)} />
          <Chip label="العربية" selected={language === Language.Ar} onPress={() => setLanguage(Language.Ar)} />
        </ChipRow>
      </Card>
      <Button title={t("common.next")} onPress={() => router.push("/onboarding/accounts")} />
    </Screen>
  );
}
