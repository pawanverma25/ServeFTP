import { useT, radius, row, typography } from "@theme";
import { View, Pressable } from "react-native";
import { T } from "./Text";
type Props = { items: readonly string[]; value: string; set: (item: string) => void };
export function Chips({ items, value, set }: Props) {
  const t = useT();
  return (
    <View style={{ ...row, flexWrap: "wrap", gap: 7 }}>
      {items.map((item: string) => (
        <Pressable
          key={item}
          accessibilityRole="button"
          accessibilityState={{ selected: item === value }}
          onPress={() => set(item)}
          style={{
            backgroundColor: item === value ? t.a : t.bg,
            paddingHorizontal: 13,
            minHeight: 48,
            justifyContent: "center",
            paddingVertical: 8,
            borderRadius: radius.card,
          }}
        >
          <T bold size={typography.label} color={item === value ? t.on : t.muted}>
            {item}
          </T>
        </Pressable>
      ))}
    </View>
  );
}
