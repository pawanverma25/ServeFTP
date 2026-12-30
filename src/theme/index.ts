import { createContext, useContext } from "react";
import type { Settings } from "@domain";
export const Theme = createContext({
  bg: "#F3F6F6",
  panel: "#fff",
  ink: "#142824",
  muted: "#566866",
  line: "#E1EAE8",
  a: "#087C68",
  on: "#fff",
  gap: 18,
  tint: "#DDF1ED",
  danger: "#AB2828",
  success: "#08624A",
});
export const useT = () => useContext(Theme);
export const row = {
  flexDirection: "row",
  alignItems: "center",
  gap: 10,
} as const;

export function theme(c: Pick<Settings, "theme" | "compact" | "accent">, dark: boolean) {
  const a = /^#[0-9a-f]{6}$/i.test(c.accent) ? c.accent : "#087C68";
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(a.slice(i, i + 2), 16) / 255)
    .map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
  const on = 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#000000" : "#FFFFFF";
  return {
    a,
    on,
    gap: c.compact ? 12 : 16,
    tint: a + (dark ? "29" : "16"),
    danger: dark ? "#FFABA6" : "#AB2828",
    success: dark ? "#7EE8BB" : "#08624A",
    ...(dark
      ? {
          bg: c.theme === "AMOLED" ? "#000000" : "#0D161B",
          panel: c.theme === "AMOLED" ? "#101010" : "#18242B",
          ink: "#F6F9FA",
          muted: "#B0BFC7",
          line: "#32434A",
        }
      : {
          bg: "#F2F5F7",
          panel: "#FFFFFF",
          ink: "#13282E",
          muted: "#536972",
          line: "#DFE7EB",
        }),
  };
}

export const spacing = { small: 6, medium: 12, large: 18 } as const;
export const radius = { field: 14, button: 16, card: 24 } as const;
export const motion = { pressScale: 0.93, revealMs: 15000, copiedMs: 1500 } as const;
export const typography = { label: 13, button: 14, body: 15, title: 19 } as const;
