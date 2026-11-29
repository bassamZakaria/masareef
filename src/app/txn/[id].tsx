import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AccessibilityInfo, Alert } from "react-native";

import { categorize } from "@/core/categories";
import { isIsoDate, normalizeDigits, parseAmount, today } from "@/core/dates";
import { AccountKind, Category, Direction, HOME_CURRENCY, TxnSource, type Txn } from "@/core/types";
import { useDb, useQuery, useRefresh } from "@/db/DataProvider";
import { deleteTxn, getTxn, listAccounts, newId, upsertTxn } from "@/db/repo";
import { Button, ButtonKind, Card, Chip, ChipRow, Field, HeaderAction, Label, Screen } from "@/ui";

const blank = (): Txn => ({
  id: newId(), accountId: null, direction: Direction.Out, amountPiastres: 0, currency: HOME_CURRENCY, category: Category.Other,
  merchant: "", occurredOn: today(), source: TxnSource.Manual, smsHash: null, note: "",
});

export default function TxnScreen() {
  const { t } = useTranslation();
  const db = useDb();
  const refresh = useRefresh();
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === "new";
  const accounts = useQuery(listAccounts, []) ?? [];
  const [txn, setTxn] = useState<Txn | null>(isNew ? blank() : null);
  const [amount, setAmount] = useState("");
  const [tried, setTried] = useState(false);
  const [categoryTouched, setCategoryTouched] = useState(!isNew);
  const [accountTouched, setAccountTouched] = useState(!isNew);
  const saving = useRef(false);

  useEffect(() => {
    if (isNew) return;
    getTxn(db, id).then((x) => {
      setTxn(x);
      if (x) setAmount(String(x.amountPiastres / 100));
    });
  }, [db, id, isNew]);

  if (!txn) return null;

  const defaultAccountId = (accounts.find((a) => a.kind === AccountKind.Cash) ?? accounts[0])?.id ?? null;
  const accountId = accountTouched ? txn.accountId : (txn.accountId ?? defaultAccountId);
  const piastres = parseAmount(amount);
  const amountError = piastres === null ? t("txn.invalidAmount") : null;
  const dateError = isIsoDate(txn.occurredOn) ? null : t("txn.invalidDate");
  const patch = (p: Partial<Txn>) => setTxn({ ...txn, ...p });
  const setMerchant = (merchant: string) =>
    patch(categoryTouched ? { merchant } : { merchant, category: categorize(merchant, txn.direction, false) });

  const save = async () => {
    setTried(true);
    if (amountError || dateError || piastres === null) {
      AccessibilityInfo.announceForAccessibility(amountError ?? dateError ?? "");
      return;
    }
    if (saving.current) return;
    saving.current = true;
    try {
      await upsertTxn(db, { ...txn, accountId, amountPiastres: piastres, merchant: txn.merchant.trim() });
      refresh();
      router.back();
    } finally {
      saving.current = false;
    }
  };

  const remove = () =>
    Alert.alert(t("txn.deleteConfirm"), undefined, [
      { text: t("common.cancel"), style: "cancel" },
      { text: t("common.delete"), style: "destructive", onPress: async () => { await deleteTxn(db, txn.id); refresh(); router.back(); } },
    ]);

  return (
    <Screen>
      <Stack.Screen options={{ title: t(isNew ? "txn.newTitle" : "txn.editTitle"), headerRight: () => <HeaderAction title={t("common.save")} onPress={save} /> }} />
      {txn.source === TxnSource.Sms ? <Label soft>{t("txn.fromSms")}</Label> : null}
      <Card>
        <ChipRow>
          {[Direction.Out, Direction.In].map((d) => (
            <Chip key={d} label={t(`txn.${d}`)} selected={txn.direction === d}
              onPress={() => patch(categoryTouched ? { direction: d } : { direction: d, category: categorize(txn.merchant, d, false) })} />
          ))}
        </ChipRow>
        <Field testID="field-amount" label={`${t("txn.amount")} (${txn.currency})`} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" error={tried ? amountError : null} autoFocus={isNew} />
        <Field testID="field-merchant" label={t("txn.merchant")} value={txn.merchant} onChangeText={setMerchant} />
        <Field label={t("txn.date")} value={txn.occurredOn} onChangeText={(v) => patch({ occurredOn: normalizeDigits(v) })} error={tried ? dateError : null} />
        <Field label={t("txn.note")} value={txn.note} onChangeText={(note) => patch({ note })} />
      </Card>
      <Card>
        <Label soft>{t("txn.account")}</Label>
        <ChipRow>
          {accounts.map((a) => (
            <Chip key={a.id} label={a.name} selected={accountId === a.id} onPress={() => { setAccountTouched(true); patch({ accountId: a.id }); }} />
          ))}
          <Chip label={t("common.unassigned")} selected={accountId === null} onPress={() => { setAccountTouched(true); patch({ accountId: null }); }} />
        </ChipRow>
      </Card>
      <Card>
        <Label soft>{t("txn.category")}</Label>
        <ChipRow>
          {Object.values(Category).map((cat) => (
            <Chip key={cat} label={t(`categories.${cat}`)} selected={txn.category === cat} onPress={() => { setCategoryTouched(true); patch({ category: cat }); }} />
          ))}
        </ChipRow>
      </Card>
      {!isNew ? <Button title={t("common.delete")} kind={ButtonKind.Danger} onPress={remove} /> : null}
    </Screen>
  );
}
