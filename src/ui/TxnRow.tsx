import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { Direction, type Txn } from "@/core/types";
import { formatDay, formatMoney } from "@/format";
import { font, useColors } from "@/theme";

import { Label, Row } from ".";

export function TxnRow({ txn, accountName, onPress }: { txn: Txn; accountName: string | null; onPress: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const sign = txn.direction === Direction.In ? "+" : "−";
  const title = txn.merchant || t(`categories.${txn.category}`);
  return (
    <Row onPress={onPress} label={`${title}, ${formatMoney(txn.amountPiastres, txn.currency)}`}>
      <View style={{ flex: 1, gap: 2 }}>
        <Label numberOfLines={1}>{title}</Label>
        <Text style={{ color: accountName ? c.textSoft : c.warning, fontSize: font.sm }} numberOfLines={1}>
          {formatDay(txn.occurredOn)} · {t(`categories.${txn.category}`)} · {accountName ?? t("common.unassigned")}
        </Text>
      </View>
      <Text style={{ color: txn.direction === Direction.In ? c.income : c.text, fontSize: font.md, fontWeight: "600", fontVariant: ["tabular-nums"] }}>
        {sign}{formatMoney(txn.amountPiastres, txn.currency)}
      </Text>
    </Row>
  );
}
