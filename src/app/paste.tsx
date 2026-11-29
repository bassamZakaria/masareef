import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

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
      setResult(added + skipped === 0 ? t("paste.nothing") : t("paste.result", { added, skipped }));
      if (added + skipped > 0) setText("");
    });

  useEffect(() => {
    if (sms) void run(sms);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sms]);

  return (
    <Screen>
      <Field testID="field-paste" label={t("paste.placeholder")} value={text} onChangeText={setText} multiline style={{ minHeight: 160, paddingTop: space.md, textAlignVertical: "top" }} />
      <Button title={t("paste.import")} disabled={!text.trim()} onPress={() => run(text)} />
      {result ? <Label accessibilityLiveRegion="polite">{result}</Label> : null}
    </Screen>
  );
}
