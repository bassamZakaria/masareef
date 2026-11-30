import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  I18nManager, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type AccessibilityProps, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { formatMonth } from "@/format";
import { font, radius, space, useColors } from "@/theme";

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  const c = useColors();
  const body = scroll ? (
    <ScrollView contentContainerStyle={styles.screenBody} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" automaticallyAdjustKeyboardInsets>{children}</ScrollView>
  ) : (
    <View style={[styles.screenBody, { flex: 1 }]}>{children}</View>
  );
  return <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: c.bg }}>{body}</SafeAreaView>;
}

export function Title({ children }: { children: ReactNode }) {
  const c = useColors();
  return <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.xl, fontWeight: "700" }}>{children}</Text>;
}

export function Label({ children, soft, style, numberOfLines, accessibilityLiveRegion }: {
  children: ReactNode; soft?: boolean; style?: StyleProp<TextStyle>; numberOfLines?: number; accessibilityLiveRegion?: AccessibilityProps["accessibilityLiveRegion"];
}) {
  const c = useColors();
  return <Text numberOfLines={numberOfLines} accessibilityLiveRegion={accessibilityLiveRegion} style={[{ color: soft ? c.textSoft : c.text, fontSize: font.md }, style]}>{children}</Text>;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }, style]}>{children}</View>;
}

export enum ButtonKind {
  Primary = "primary",
  Secondary = "secondary",
  Danger = "danger",
}

export function Button({ title, onPress, kind = ButtonKind.Primary, disabled }: {
  title: string; onPress: () => void; kind?: ButtonKind; disabled?: boolean;
}) {
  const c = useColors();
  const bg = kind === ButtonKind.Primary ? c.accent : "transparent";
  const fg = kind === ButtonKind.Primary ? c.surface : kind === ButtonKind.Danger ? c.danger : c.accent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: kind === ButtonKind.Primary ? bg : c.border, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 },
      ]}>
      <Text style={{ color: fg, fontSize: font.md, fontWeight: "600" }}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string | null }) {
  const c = useColors();
  return (
    <View style={{ gap: space.xs }}>
      <Label soft>{label}</Label>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error ?? undefined}
        placeholderTextColor={c.textSoft}
        {...input}
        style={[styles.input, { color: c.text, borderColor: error ? c.danger : c.borderStrong, backgroundColor: c.surface, textAlign: I18nManager.isRTL ? "right" : "left" }, input.style]}
      />
      {error ? <Text style={{ color: c.danger, fontSize: font.sm }}>{error}</Text> : null}
    </View>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, { borderColor: selected ? c.accent : c.borderStrong, backgroundColor: selected ? c.accentSoft : c.surface }]}>
      <Text style={{ color: selected ? c.accent : c.text, fontSize: font.sm, fontWeight: selected ? "600" : "400" }}>{label}</Text>
    </Pressable>
  );
}

export function ChipRow({ children }: { children: ReactNode }) {
  return <View style={styles.chipRow}>{children}</View>;
}

export function Row({ children, onPress, label }: { children: ReactNode; onPress?: () => void; label?: string }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={label}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { borderColor: c.border, opacity: pressed ? 0.6 : 1 }]}>
      {children}
    </Pressable>
  );
}

export function Progress({ ratio, neutral, label }: { ratio: number; neutral?: boolean; label?: string }) {
  const c = useColors();
  const color = neutral ? c.accent : ratio > 1 ? c.danger : ratio > 0.85 ? c.warning : c.accent;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(Math.min(ratio, 1) * 100) }}
      style={[styles.track, { backgroundColor: c.border }]}>
      <View style={{ width: `${Math.min(ratio, 1) * 100}%`, backgroundColor: color, height: "100%", borderRadius: radius.sm }} />
    </View>
  );
}

export function MonthSwitcher({ month, onChange }: { month: string; onChange: (delta: number) => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const [back, forward] = I18nManager.isRTL ? ["›", "‹"] : ["‹", "›"];
  return (
    <View style={styles.monthRow}>
      <Pressable accessibilityRole="button" accessibilityLabel={t("common.prevMonth")} hitSlop={12} onPress={() => onChange(-1)}>
        <Text style={{ color: c.accent, fontSize: font.xl }}>{back}</Text>
      </Pressable>
      <Text style={{ color: c.text, fontSize: font.lg, fontWeight: "600" }}>{formatMonth(month)}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={t("common.nextMonth")} hitSlop={12} onPress={() => onChange(1)}>
        <Text style={{ color: c.accent, fontSize: font.xl }}>{forward}</Text>
      </Pressable>
    </View>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <Label soft style={{ textAlign: "center", paddingVertical: space.xl }}>{children}</Label>;
}

const styles = StyleSheet.create({
  screenBody: { padding: space.lg, gap: space.lg, paddingBottom: space.xl * 2 },
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.lg, gap: space.md },
  button: { minHeight: 48, borderRadius: radius.md, borderWidth: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: space.lg },
  input: { minHeight: 48, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md, fontSize: font.md },
  chip: { minHeight: 44, paddingHorizontal: space.md, borderRadius: 999, borderWidth: 1, justifyContent: "center" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  row: { flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: space.md, borderBottomWidth: StyleSheet.hairlineWidth, minHeight: 48 },
  track: { height: 8, borderRadius: radius.sm, overflow: "hidden" },
  monthRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});

export function HeaderAction({ title, onPress }: { title: string; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable accessibilityRole="button" hitSlop={12} onPress={onPress} style={{ paddingHorizontal: space.sm }}>
      <Text style={{ color: c.accent, fontSize: font.md, fontWeight: "600" }}>{title}</Text>
    </Pressable>
  );
}
