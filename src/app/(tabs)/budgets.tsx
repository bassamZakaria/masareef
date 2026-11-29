import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { currentMonth, parseAmount, shiftMonth } from "@/core/dates";
import { byCategory } from "@/core/insights";
import { Category } from "@/core/types";
import { useDb, useQuery, useRefresh } from "@/db/DataProvider";
import { listBudgets, listTxns, setBudget } from "@/db/repo";
import { formatMoney } from "@/format";
import { space, useColors } from "@/theme";
import { Card, Field, Label, MonthSwitcher, Progress, Screen } from "@/ui";

const BUDGETABLE = Object.values(Category).filter((c) => c !== Category.Income && c !== Category.Transfers);

function BudgetRow({ category, month, spent, limit }: { category: Category; month: string; spent: number; limit: number }) {
  const { t } = useTranslation();
  const c = useColors();
  const db = useDb();
  const refresh = useRefresh();
  const [text, setText] = useState(limit ? String(limit / 100) : "");
  const invalid = text.trim() !== "" && parseAmount(text) === null;

  const commit = async () => {
    if (invalid) return;
    await setBudget(db, { category, month, limitPiastres: text.trim() === "" ? 0 : (parseAmount(text) ?? 0) });
    refresh();
  };

  return (
    <View style={{ gap: space.sm }}>
      <Field testID={`budget-${category}`} label={t(`categories.${category}`)} value={text} onChangeText={setText} onEndEditing={commit} onSubmitEditing={commit}
        keyboardType="decimal-pad" placeholder="—" error={invalid ? t("txn.invalidAmount") : null} />
      {limit > 0 ? (
        <>
          <Progress label={t(`categories.${category}`)} ratio={spent / limit} />
          <Label soft style={spent > limit ? { color: c.danger } : undefined}>
            {spent > limit ? t("budgets.over", { amount: formatMoney(spent - limit) }) : t("budgets.spentOf", { spent: formatMoney(spent), limit: formatMoney(limit) })}
          </Label>
        </>
      ) : spent > 0 ? <Label soft>{formatMoney(spent)}</Label> : null}
    </View>
  );
}

export default function Budgets() {
  const { t } = useTranslation();
  const [month, setMonth] = useState(currentMonth());
  const txns = useQuery((db) => listTxns(db, month), [month]) ?? [];
  const budgets = useQuery((db) => listBudgets(db, month), [month]) ?? [];
  const spent = new Map(byCategory(txns, month).map((x) => [x.category, x.piastres]));
  const limits = new Map(budgets.map((b) => [b.category, b.limitPiastres]));

  return (
    <Screen>
      <MonthSwitcher month={month} onChange={(d) => setMonth(shiftMonth(month, d))} />
      <Label soft>{t("budgets.hint")}</Label>
      <Card>
        {BUDGETABLE.map((cat) => (
          <BudgetRow key={`${cat}-${month}-${limits.get(cat) ?? 0}`} category={cat} month={month} spent={spent.get(cat) ?? 0} limit={limits.get(cat) ?? 0} />
        ))}
      </Card>
    </Screen>
  );
}
