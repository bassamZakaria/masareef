import { Linking, Platform, View } from "react-native";
import { useTranslation } from "react-i18next";

import { AndroidCapture } from "@/capture/AndroidCapture";
import { space } from "@/theme";
import { Button, ButtonKind, Card, Label, Screen } from "@/ui";

const IOS_STEP_COUNT = 7;

function IosGuide() {
  const { t } = useTranslation();
  return (
    <>
      <Label>{t("capture.iosIntro")}</Label>
      <Card>
        {Array.from({ length: IOS_STEP_COUNT }, (_, i) => (
          <View key={i} style={{ flexDirection: "row", gap: space.md }}>
            <Label soft>{i + 1}.</Label>
            <Label style={{ flex: 1 }}>{t(`capture.iosStep${i + 1}`)}</Label>
          </View>
        ))}
      </Card>
      <Button title={t("capture.openShortcuts")} kind={ButtonKind.Secondary} onPress={() => Linking.openURL("shortcuts://")} />
    </>
  );
}

export default function Capture() {
  return <Screen>{Platform.OS === "ios" ? <IosGuide /> : <AndroidCapture />}</Screen>;
}
