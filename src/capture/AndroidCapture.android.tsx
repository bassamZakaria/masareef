import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PermissionsAndroid } from "react-native";

import { useDb, useRefresh } from "@/db/DataProvider";
import { ingestSmsTexts, setSetting } from "@/db/repo";
import { Button, ButtonKind, Card, Label } from "@/ui";
import SmsReader from "../../modules/sms-reader";

import { LAST_SMS_SYNC_SETTING } from "./useAndroidCapture.android";

const HISTORY_DAYS = 90;

export function AndroidCapture() {
  const { t } = useTranslation();
  const db = useDb();
  const refresh = useRefresh();
  const [granted, setGranted] = useState(() => SmsReader?.hasPermission() ?? false);
  const [denied, setDenied] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const request = async () => {
    const res = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.READ_SMS,
      PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
    ]);
    const ok = Object.values(res).every((r) => r === PermissionsAndroid.RESULTS.GRANTED);
    setGranted(ok);
    setDenied(!ok);
    if (ok) await setSetting(db, LAST_SMS_SYNC_SETTING, String(Date.now()));
  };

  const importHistory = async () => {
    if (!SmsReader) return;
    const texts = await SmsReader.readInbox(Date.now() - HISTORY_DAYS * 86_400_000);
    await setSetting(db, LAST_SMS_SYNC_SETTING, String(Date.now()));
    const { added, skipped } = await ingestSmsTexts(db, texts, new Date());
    refresh();
    setResult(added + skipped === 0 ? t("paste.nothing") : t("paste.result", { added, skipped }));
  };

  return (
    <>
      <Label>{t("capture.androidIntro")}</Label>
      <Card>
        {granted ? <Label>{t("capture.granted")}</Label> : <Button title={t("capture.grant")} onPress={request} />}
        {denied ? <Label soft>{t("capture.denied")}</Label> : null}
      </Card>
      {granted ? <Button title={t("capture.importHistory")} kind={ButtonKind.Secondary} onPress={importHistory} /> : null}
      {result ? <Label accessibilityLiveRegion="polite">{result}</Label> : null}
    </>
  );
}
