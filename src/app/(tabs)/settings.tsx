import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { useAppState } from "@/app-state";
import { useQuery } from "@/db/DataProvider";
import { listAccounts } from "@/db/repo";
import { Language } from "@/i18n";
import { Button, ButtonKind, Card, Chip, ChipRow, Label, Row, Screen, Title } from "@/ui";

export default function Settings() {
  const { t } = useTranslation();
  const { language, setLanguage } = useAppState();
  const accounts = useQuery(listAccounts, []) ?? [];
  return (
    <Screen>
      <Title>{t("tabs.settings")}</Title>
      <Card>
        <Label soft>{t("settings.language")}</Label>
        <ChipRow>
          <Chip label="English" selected={language === Language.En} onPress={() => setLanguage(Language.En)} />
          <Chip label="العربية" selected={language === Language.Ar} onPress={() => setLanguage(Language.Ar)} />
        </ChipRow>
      </Card>
      <Card>
        <Label soft>{t("settings.accounts")}</Label>
        {accounts.map((a) => (
          <Row key={a.id} label={a.name} onPress={() => router.push(`/account/${a.id}`)}>
            <Label style={{ flex: 1 }}>{a.name}</Label>
            <Label soft>{a.last4 ? `•••• ${a.last4}` : t(`kinds.${a.kind}`)}</Label>
          </Row>
        ))}
        <Button title={t("onboarding.addAccount")} kind={ButtonKind.Secondary} onPress={() => router.push("/account/new")} />
      </Card>
      <Button title={t("settings.capture")} onPress={() => router.push("/capture")} />
      <Button title={t("settings.paste")} kind={ButtonKind.Secondary} onPress={() => router.push("/paste")} />
      <Label soft>{t("settings.privacy")}</Label>
    </Screen>
  );
}
