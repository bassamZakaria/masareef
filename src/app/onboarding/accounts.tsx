import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { useAppState } from "@/app-state";
import { useDb, useQuery, useRefresh } from "@/db/DataProvider";
import { listAccounts, newId, saveAccount } from "@/db/repo";
import { space } from "@/theme";
import { Button, ButtonKind, Card, Label, Row, Screen, Title } from "@/ui";
import { AccountForm, emptyDraft } from "@/ui/AccountForm";

export default function OnboardingAccounts() {
  const { t } = useTranslation();
  const db = useDb();
  const refresh = useRefresh();
  const { finishOnboarding } = useAppState();
  const accounts = useQuery(listAccounts, []) ?? [];
  const [formKey, setFormKey] = useState(0);

  return (
    <Screen>
      <View style={{ gap: space.sm, paddingTop: space.xl }}>
        <Title>{t("onboarding.accountsTitle")}</Title>
        <Label soft>{t("onboarding.accountsHint")}</Label>
      </View>
      {accounts.length > 0 ? (
        <Card>
          {accounts.map((a) => (
            <Row key={a.id}>
              <Label style={{ flex: 1 }}>{a.name}</Label>
              <Label soft>{a.last4 ? `•••• ${a.last4}` : t(`kinds.${a.kind}`)}</Label>
            </Row>
          ))}
        </Card>
      ) : null}
      <Card>
        <AccountForm
          key={formKey}
          initial={emptyDraft()}
          submitLabel={t("onboarding.addAccount")}
          onSubmit={async (d) => {
            await saveAccount(db, { ...d, id: newId() });
            refresh();
            setFormKey((k) => k + 1);
          }}
        />
      </Card>
      {accounts.length === 0 ? <Label soft>{t("onboarding.needOneAccount")}</Label> : null}
      <Button title={t("onboarding.finish")} kind={accounts.length ? ButtonKind.Primary : ButtonKind.Secondary} disabled={accounts.length === 0} onPress={finishOnboarding} />
    </Screen>
  );
}
