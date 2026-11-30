import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { currentMonth, previousMonth, shiftMonth } from "@/core/dates";
import { byCategory, compareMonths, topMerchants } from "@/core/insights";
import { HOME_CURRENCY } from "@/core/types";
import { useQuery } from "@/db/DataProvider";
import { listTxnsBetween } from "@/db/repo";
import { formatMoney } from "@/format";
import { space, useColors } from "@/theme";
import { Card, Empty, Label, MonthSwitcher, Progress, Row, Screen } from "@/ui";

export default function Insights() {
  const { t } = useTranslation();
  const c = useColors();
  const [month, setMonth] = useState(currentMonth());
  const txns = useQuery((db) => listTxnsBetween(db, previousMonth(month), month), [month]) ?? [];
  const cats = byCategory(txns, month);
  const cmp = compareMonths(txns, month);
  const top = topMerchants(txns, month, 5);
  const hasForeign = txns.some((x) => x.occurredOn.startsWith(month) && x.currency !== HOME_CURRENCY);

  const delta =
    cmp.deltaPct === null ? t("insights.noPrevious")
    : cmp.deltaPct > 0 ? t("insights.more", { pct: cmp.deltaPct })
    : cmp.deltaPct < 0 ? t("insights.less", { pct: -cmp.deltaPct })
    : t("insights.same");

  return (
    <Screen>
      <MonthSwitcher month={month} onChange={(d) => setMonth(shiftMonth(month, d))} />
      {cats.length === 0 ? <Empty>{t("insights.empty")}</Empty> : (
        <>
          <Card>
            <Label soft>{t("insights.vsLastMonth")}</Label>
            <Label style={{ color: (cmp.deltaPct ?? 0) > 0 ? c.danger : c.income, fontWeight: "600" }}>{delta}</Label>
            <Label soft>{t("insights.thisVsLast", { current: formatMoney(cmp.current), previous: formatMoney(cmp.previous) })}</Label>
          </Card>
          <Card>
            <Label soft>{t("insights.byCategory")}</Label>
            {cats.map((x) => (
              <View key={x.category} style={{ gap: space.xs }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Label>{t(`categories.${x.category}`)}</Label>
                  <Label>{formatMoney(x.piastres)}</Label>
                </View>
                <Progress neutral label={t(`categories.${x.category}`)} ratio={x.piastres / cats[0].piastres} />
              </View>
            ))}
          </Card>
          <Card>
            <Label soft>{t("insights.topMerchants")}</Label>
            {top.map((m) => (
              <Row key={m.merchant}>
                <View style={{ flex: 1 }}>
                  <Label numberOfLines={1}>{m.merchant}</Label>
                  <Label soft>{t("insights.times", { count: m.count })}</Label>
                </View>
                <Label>{formatMoney(m.piastres)}</Label>
              </Row>
            ))}
          </Card>
        </>
      )}
      {hasForeign ? <Label soft>{t("insights.foreignNote")}</Label> : null}
    </Screen>
  );
}
