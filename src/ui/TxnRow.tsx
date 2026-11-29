import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Direction, type Txn } from "@/core/types";
import { formatDay, formatMoney } from "@/format";
import { font, useColors } from "@/theme";

import { Label, Row } from ".";

export function TxnRow({ txn, accountName, onPress }: { txn: Txn; accountName: string | null; onPress: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const signed = txn.direction === Direction.In ? txn.amountPiastres : -txn.amountPiastres;
  const title = txn.merchant || t(`categories.${txn.category}`);
  const account = accountName ?? t("common.unassigned");
  const direction = t(txn.direction === Direction.In ? "txn.a11yIn" : "txn.a11yOut");
  return (
    <Row onPress={onPress} label={`${title}, ${direction} ${formatMoney(txn.amountPiastres, txn.currency)}, ${formatDay(txn.occurredOn)}, ${account}`}>
      <View style={{ flex: 1, gap: 2 }}>
        <Label numberOfLines={1}>{title}</Label>
        <Text style={{ color: accountName ? c.textSoft : c.warning, fontSize: font.sm }} numberOfLines={1}>
          {formatDay(txn.occurredOn)} · {t(`categories.${txn.category}`)} · {account}
        </Text>
      </View>
      <Text style={{ color: txn.direction === Direction.In ? c.income : c.text, fontSize: font.md, fontWeight: "600", fontVariant: ["tabular-nums"] }}>
        {formatMoney(signed, txn.currency, true)}
      </Text>
    </Row>
  );
}
