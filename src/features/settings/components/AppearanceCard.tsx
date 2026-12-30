import { Pressable, View } from "react-native";
import { Check } from "lucide-react-native";
import { Card, Chips, Field, T } from "@components/ui";
import { row } from "@theme";
import type { SettingsDraft } from "@domain";
import type { ChangeSetting } from "../types";
const themes = ["System", "Light", "Dark", "AMOLED"] as const;
export function AppearanceCard({
  c: v,
  change,
}: {
  c: SettingsDraft;
  change: ChangeSetting;
}) {
  return (
    <Card>
      <T bold size={19}>
        Appearance
      </T>
      <Chips
        items={themes}
        value={v.theme}
        set={(x) => {
          const mode = themes.find((t) => t === x);
          if (mode) change("theme", mode);
        }}
      />
      <View style={{ ...row, flexWrap: "wrap" }}>
        {["#087C68", "#385FC6", "#8250CB", "#CC5841", "#E7B43E", v.dynamic].map(
          (a, i) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: v.accent === a }}
              accessibilityLabel={i === 5 ? "Android dynamic color" : a}
              key={i}
              onPress={() => change("accent", a)}
              style={{
                backgroundColor: a,
                width: 36,
                height: 36,
                borderRadius: 22,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {v.accent === a && <Check size={19} color="white" />}
            </Pressable>
          ),
        )}
      </View>
      <Field
        value={v.accent}
        set={(x) => change("accent", x)}
        label="Custom accent · hex (last swatch uses system color)"
      />
      <Chips
        items={["Comfortable", "Compact"]}
        value={v.compact ? "Compact" : "Comfortable"}
        set={(x: string) => change("compact", x === "Compact")}
      />
    </Card>
  );
}
