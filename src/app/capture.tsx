import { useTranslation } from "react-i18next";

import { Label, Screen } from "@/ui";

export default function Capture() {
  const { t } = useTranslation();
  return (
    <Screen>
      <Label>{t("capture.iosIntro")}</Label>
    </Screen>
  );
}
