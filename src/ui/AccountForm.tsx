import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { normalizeDigits, parseAmount } from "@/core/dates";
import { AccountKind, BankId, HOME_CURRENCY, type Account } from "@/core/types";
import { space } from "@/theme";

import { Button, ButtonKind, Chip, ChipRow, Field, Label } from ".";

export type AccountDraft = Omit<Account, "id">;

export const emptyDraft = (): AccountDraft => ({ bank: BankId.HSBC, kind: AccountKind.Account, name: "", last4: null, currency: HOME_CURRENCY, openingPiastres: 0 });

const BANK_OPTIONS: (BankId | null)[] = [BankId.HSBC, BankId.NBE, null];

export function AccountForm({ initial, submitLabel, onSubmit, onDelete }: {
  initial: AccountDraft; submitLabel: string; onSubmit: (d: AccountDraft) => Promise<void>; onDelete?: () => void;
}) {
  const { t } = useTranslation();
  const [d, setD] = useState(initial);
  const [last4, setLast4] = useState(initial.last4 ?? "");
  const [balance, setBalance] = useState(initial.openingPiastres ? String(initial.openingPiastres / 100) : "");
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);

  const last4Error = last4 !== "" && !/^\d{4}$/.test(last4) ? t("onboarding.last4Invalid") : null;
  const nameError = d.name.trim() === "" ? t("onboarding.nameRequired") : null;
  const balanceValue = balance.trim() === "" ? 0 : parseAmount(balance);
  const balanceError = balanceValue === null ? t("txn.invalidAmount") : null;

  const submit = async () => {
    setTried(true);
    if (saving || last4Error || nameError || balanceError) return;
    setSaving(true);
    try {
      await onSubmit({ ...d, name: d.name.trim(), last4: last4 || null, openingPiastres: balanceValue ?? 0 });
    } finally {
      setSaving(false);
    }
  };

  const pickBank = (bank: BankId | null) => setD({ ...d, bank, kind: bank === null ? AccountKind.Cash : d.kind === AccountKind.Cash ? AccountKind.Account : d.kind });

  return (
    <View style={{ gap: space.md }}>
      <Label soft>{t("onboarding.bank")}</Label>
      <ChipRow>
        {BANK_OPTIONS.map((b) => (
          <Chip key={b ?? "none"} label={t(`banks.${b ?? "none"}`)} selected={d.bank === b} onPress={() => pickBank(b)} />
        ))}
      </ChipRow>
      {d.bank !== null ? (
        <>
          <Label soft>{t("onboarding.kind")}</Label>
          <ChipRow>
            {[AccountKind.Account, AccountKind.Card].map((k) => (
              <Chip key={k} label={t(`kinds.${k}`)} selected={d.kind === k} onPress={() => setD({ ...d, kind: k })} />
            ))}
          </ChipRow>
        </>
      ) : null}
      <Field testID="field-name" label={t("onboarding.accountName")} placeholder={t("onboarding.accountNamePlaceholder")} value={d.name}
        onChangeText={(name) => setD({ ...d, name })} error={tried ? nameError : null} />
      {d.bank !== null ? (
        <Field testID="field-last4" label={t("onboarding.last4")} value={last4} onChangeText={(v) => setLast4(normalizeDigits(v))} keyboardType="number-pad" maxLength={4} error={tried ? last4Error : null} />
      ) : null}
      <Field testID="field-balance" label={t("onboarding.openingBalance")} value={balance} onChangeText={setBalance} keyboardType="decimal-pad" error={tried ? balanceError : null} />
      <Button title={submitLabel} onPress={submit} disabled={saving} />
      {onDelete ? <Button title={t("common.delete")} kind={ButtonKind.Danger} onPress={onDelete} /> : null}
    </View>
  );
}
