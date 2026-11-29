import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { currentMonth, shiftMonth } from "@/core/dates";
import { Category } from "@/core/types";
import { useQuery } from "@/db/DataProvider";
import { listAccounts, listTxns } from "@/db/repo";
import { Button, Card, Chip, ChipRow, Empty, MonthSwitcher, Screen } from "@/ui";
import { TxnRow } from "@/ui/TxnRow";

const UNASSIGNED = "__unassigned";

export default function Ledger() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ unassigned?: string }>();
  const [month, setMonth] = useState(currentMonth());
  const [account, setAccount] = useState<string | null>(params.unassigned ? UNASSIGNED : null);
  const [category, setCategory] = useState<Category | null>(null);
  const accounts = useQuery(listAccounts, []) ?? [];
  const txns = useQuery((db) => listTxns(db, account === UNASSIGNED ? undefined : month), [month, account]) ?? [];

  const shown = txns.filter(
    (x) =>
      (account === null || (account === UNASSIGNED ? x.accountId === null : x.accountId === account)) &&
      (category === null || x.category === category),
  );
  const nameOf = (id: string | null) => accounts.find((a) => a.id === id)?.name ?? null;

  return (
    <Screen>
      {account !== UNASSIGNED ? <MonthSwitcher month={month} onChange={(d) => setMonth(shiftMonth(month, d))} /> : null}
      <ChipRow>
        <Chip label={t("ledger.allAccounts")} selected={account === null} onPress={() => setAccount(null)} />
        {accounts.map((a) => (
          <Chip key={a.id} label={a.name} selected={account === a.id} onPress={() => setAccount(a.id)} />
        ))}
        <Chip label={t("ledger.unassignedOnly")} selected={account === UNASSIGNED} onPress={() => setAccount(UNASSIGNED)} />
      </ChipRow>
      <ChipRow>
        <Chip label={t("ledger.allCategories")} selected={category === null} onPress={() => setCategory(null)} />
        {Object.values(Category).map((cat) => (
          <Chip key={cat} label={t(`categories.${cat}`)} selected={category === cat} onPress={() => setCategory(cat)} />
        ))}
      </ChipRow>
      <Button title={t("ledger.addManual")} onPress={() => router.push("/txn/new")} />
      <Card>
        {shown.length === 0 ? <Empty>{t("ledger.empty")}</Empty> : null}
        {shown.map((x) => (
          <TxnRow key={x.id} txn={x} accountName={nameOf(x.accountId)} onPress={() => router.push(`/txn/${x.id}`)} />
        ))}
      </Card>
    </Screen>
  );
}
