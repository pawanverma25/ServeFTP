import { useT, radius } from "@theme";
import type { PropsWithChildren } from "react";
import { View, StyleSheet } from "react-native";
export function Card({ children }: PropsWithChildren) {
  const t = useT();
  return (
    <View
      style={{
        gap: 13,
        padding: t.gap,
        borderRadius: radius.card,
        backgroundColor: t.panel,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: t.line,
      }}
    >
      {children}
    </View>
  );
}
