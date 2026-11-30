import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text } from "react-native";

import { monthSpend } from "@/core/insights";
import { countUnassigned, listAccounts, listBudgets, listRecentTxns, listTxns } from "@/db/repo";
import { useQuery } from "@/db/DataProvider";
import { currentMonth } from "@/core/dates";
import { formatMoney, formatMonth } from "@/format";
import { font, useColors } from "@/theme";
import { Button, ButtonKind, Card, Empty, Label, Progress, Screen, Title } from "@/ui";
import { TxnRow } from "@/ui/TxnRow";

export default function Home() {
  const { t } = useTranslation();
  const c = useColors();
  const month = currentMonth();
  const txns = useQuery((db) => listTxns(db, month), [month]);
  const recent = useQuery((db) => listRecentTxns(db, 10), []) ?? [];
  const unassigned = useQuery(countUnassigned, []) ?? 0;
  const accounts = useQuery(listAccounts, []) ?? [];
  const budgets = useQuery((db) => listBudgets(db, month), [month]) ?? [];
  if (!txns) return null;

  const spent = monthSpend(txns, month);
  const totalBudget = budgets.reduce((s, b) => s + b.limitPiastres, 0);
  const nameOf = (id: string | null) => accounts.find((a) => a.id === id)?.name ?? null;

  return (
    <Screen>
      <Title>{formatMonth(month)}</Title>
      <Card>
        <Label soft>{t("home.spentThisMonth")}</Label>
        <Text style={{ color: c.text, fontSize: font.xxl, fontWeight: "700", fontVariant: ["tabular-nums"] }}>{formatMoney(spent)}</Text>
        {totalBudget > 0 ? (
          <>
            <Progress ratio={spent / totalBudget} />
            <Label soft>{t("home.ofBudget", { limit: formatMoney(totalBudget) })}</Label>
          </>
        ) : (
          <Label soft>{t("home.noBudget")}</Label>
        )}
      </Card>
      {unassigned > 0 ? (
        <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: "/ledger", params: { unassigned: String(Date.now()) } })}>
          <Card style={{ borderColor: c.warning }}>
            <Label style={{ color: c.warning }}>{t("home.unassigned", { count: unassigned })}</Label>
          </Card>
        </Pressable>
      ) : null}
      <Card>
        <Label soft>{t("home.recent")}</Label>
        {recent.length === 0 ? <Empty>{t("home.empty")}</Empty> : null}
        {recent.map((x) => (
          <TxnRow key={x.id} txn={x} accountName={nameOf(x.accountId)} onPress={() => router.push(`/txn/${x.id}`)} />
        ))}
      </Card>
      <Button title={t("settings.paste")} kind={ButtonKind.Secondary} onPress={() => router.push("/paste")} />
    </Screen>
  );
}
