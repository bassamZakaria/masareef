import { useColorScheme } from "react-native";

const light = {
  bg: "#F6F5F2",
  surface: "#FFFFFF",
  text: "#1B1B1A",
  textSoft: "#6B6A66",
  border: "#E4E2DC",
  borderStrong: "#8A877F",
  accent: "#0F766E",
  accentSoft: "#D7EFEC",
  danger: "#B42318",
  income: "#15803D",
  warning: "#B45309",
};

const dark: typeof light = {
  bg: "#111211",
  surface: "#1C1D1C",
  text: "#F2F1EE",
  textSoft: "#A3A29D",
  border: "#2E2F2D",
  borderStrong: "#6B6B67",
  accent: "#2DD4BF",
  accentSoft: "#133B37",
  danger: "#F97066",
  income: "#4ADE80",
  warning: "#FBBF24",
};

export type Colors = typeof light;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const radius = { sm: 8, md: 12, lg: 16 };
export const font = { sm: 13, md: 15, lg: 17, xl: 22, xxl: 32 };

export const useColors = (): Colors => (useColorScheme() === "dark" ? dark : light);
