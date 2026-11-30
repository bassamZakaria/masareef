import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";

import { useDb, useQuery, useRefresh } from "@/db/DataProvider";
import { deleteAccount, listAccounts, newId, saveAccount } from "@/db/repo";
import { Screen } from "@/ui";
import { AccountForm, emptyDraft } from "@/ui/AccountForm";

export default function AccountScreen() {
  const { t } = useTranslation();
  const db = useDb();
  const refresh = useRefresh();
  const { id } = useLocalSearchParams<{ id: string }>();
  const accounts = useQuery(listAccounts, []);
  if (!accounts) return null;
  const existing = accounts.find((a) => a.id === id);
  if (id !== "new" && !existing) return null;

  const remove = () =>
    Alert.alert(t("settings.deleteAccountConfirm"), undefined, [
      { text: t("common.cancel"), style: "cancel" },
      { text: t("common.delete"), style: "destructive", onPress: async () => { await deleteAccount(db, id); refresh(); router.back(); } },
    ]);

  return (
    <Screen>
      <AccountForm
        initial={existing ?? emptyDraft()}
        submitLabel={t("common.save")}
        onSubmit={async (d) => {
          await saveAccount(db, { ...d, id: existing?.id ?? newId() });
          refresh();
          router.back();
        }}
        onDelete={existing ? remove : undefined}
      />
    </Screen>
  );
}
