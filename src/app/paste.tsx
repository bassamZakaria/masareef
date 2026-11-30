import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { AccessibilityInfo } from "react-native";

import { useDb, useRefresh } from "@/db/DataProvider";
import { ingestSmsTexts } from "@/db/repo";
import { space } from "@/theme";
import { Button, Field, Label, Screen } from "@/ui";

export default function Paste() {
  const { t } = useTranslation();
  const db = useDb();
  const refresh = useRefresh();
  const { sms } = useLocalSearchParams<{ sms?: string }>();
  const [text, setText] = useState(sms ?? "");
  const [result, setResult] = useState<string | null>(null);

  const run = (input: string) =>
    ingestSmsTexts(db, [input], new Date()).then(({ added, skipped }) => {
      refresh();
      const message = added + skipped === 0 ? t("paste.nothing") : t("paste.result", { added, skipped });
      setResult(message);
      AccessibilityInfo.announceForAccessibility(message);
      if (added + skipped > 0) setText("");
    });

  return (
    <Screen>
      <Field testID="field-paste" label={t("paste.placeholder")} value={text} onChangeText={setText} multiline style={{ minHeight: 160, paddingTop: space.md, textAlignVertical: "top" }} />
      <Button title={t("paste.import")} disabled={!text.trim()} onPress={() => run(text)} />
      {result ? <Label accessibilityLiveRegion="polite">{result}</Label> : null}
    </Screen>
  );
}
