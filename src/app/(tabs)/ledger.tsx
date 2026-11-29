import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { currentMonth, shiftMonth } from "@/core/dates";
import { Category } from "@/core/types";
import { useQuery } from "@/db/DataProvider";
import { listAccounts, listTxns } from "@/db/repo";
import { Button, Card, Chip, ChipRow, Empty, MonthSwitcher, Screen } from "@/ui";
import { TxnRow } from "@/ui/TxnRow";

enum AccountFilter {
  All = "all",
  Unassigned = "unassigned",
}

type AccountChoice = AccountFilter | { id: string };

export default function Ledger() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ unassigned?: string }>();
  const [month, setMonth] = useState(currentMonth());
  const [account, setAccount] = useState<AccountChoice>(params.unassigned ? AccountFilter.Unassigned : AccountFilter.All);
  const [seenParam, setSeenParam] = useState(params.unassigned);
  if (params.unassigned !== seenParam) {
    setSeenParam(params.unassigned);
    if (params.unassigned) setAccount(AccountFilter.Unassigned);
  }
  const unassignedOnly = account === AccountFilter.Unassigned;
  const selectedId = typeof account === "object" ? account.id : null;
  const [category, setCategory] = useState<Category | null>(null);
  const accounts = useQuery(listAccounts, []) ?? [];
  const txns = useQuery((db) => listTxns(db, unassignedOnly ? undefined : month), [month, unassignedOnly]) ?? [];

  const shown = txns.filter(
    (x) =>
      (account === AccountFilter.All || (unassignedOnly ? x.accountId === null : x.accountId === selectedId)) &&
      (category === null || x.category === category),
  );
  const nameOf = (id: string | null) => accounts.find((a) => a.id === id)?.name ?? null;

  return (
    <Screen>
      {!unassignedOnly ? <MonthSwitcher month={month} onChange={(d) => setMonth(shiftMonth(month, d))} /> : null}
      <ChipRow>
        <Chip label={t("ledger.allAccounts")} selected={account === AccountFilter.All} onPress={() => setAccount(AccountFilter.All)} />
        {accounts.map((a) => (
          <Chip key={a.id} label={a.name} selected={selectedId === a.id} onPress={() => setAccount({ id: a.id })} />
        ))}
        <Chip label={t("ledger.unassignedOnly")} selected={unassignedOnly} onPress={() => setAccount(AccountFilter.Unassigned)} />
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
