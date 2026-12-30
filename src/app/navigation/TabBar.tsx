import { View, Pressable } from "react-native";
import { House, Activity, ScrollText, Settings2 } from "lucide-react-native";
import { T } from "@components/ui";
import { useT, row } from "@theme";
export const tabs = ["Home", "Activity", "Logs", "Settings"];
const icons = [House, Activity, ScrollText, Settings2];

export function TabBar({
  page,
  nav,
  count,
}: {
  count: number;
  page: number;
  nav: (n: number) => void;
}) {
  const t = useT();
  return (
    <View
      style={{
        ...row,
        gap: 0,
        borderTopWidth: 1,
        borderColor: t.line,
        backgroundColor: t.panel,
        paddingVertical: 8,
      }}
    >
      {tabs.map((name, i) => {
        const Icon = icons[i];
        return (
          <Pressable
            accessibilityRole="tab"
            accessibilityHint={
              i === 1 && count ? count + " connected devices" : undefined
            }
            accessibilityState={{ selected: i === page }}
            key={name}
            onPress={() => nav(i)}
            style={({ pressed }) => ({
              alignItems: "center",
              flex: 1,
              gap: 4,
              minHeight: 48,
              opacity: pressed ? 0.65 : 1,
            })}
          >
            <View
              style={{
                paddingHorizontal: 17,
                paddingVertical: 6,
                borderRadius: 22,
                backgroundColor: page === i ? t.a : "transparent",
              }}
            >
              <Icon size={21} color={page === i ? t.on : t.muted} />
              {i === 1 && count > 0 && (
                <View
                  style={{
                    position: "absolute",
                    top: -4,
                    right: -6,
                    backgroundColor: t.ink,
                    borderRadius: 16,
                    paddingHorizontal: 6,
                  }}
                >
                  <T size={11} color={t.panel} bold>
                    {count}
                  </T>
                </View>
              )}
            </View>
            <T size={12} bold={i === page} color={page === i ? t.ink : t.muted}>
              {name}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}
