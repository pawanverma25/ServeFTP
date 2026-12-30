import { View, Pressable, useColorScheme } from "react-native";
import { Check, Folder } from "lucide-react-native";
import type { SettingsDraft } from "@domain";
import { Chips, Field, T } from "@components/ui";
import { row, theme, useT } from "@theme";
import type { ChangeSetting } from "../types";
const themes = ["System", "Light", "Dark", "AMOLED"] as const;
export function AppearanceCard({
  c: v,
  change,
}: {
  c: SettingsDraft;
  change: ChangeSetting;
}) {
  const t = useT();
  const system = useColorScheme();
  const dark = v.theme === "System" ? system === "dark" : v.theme !== "Light";
  const valid = /^#[a-f0-9]{6}$/i.test(v.accent);
  const preview = theme({ ...v, accent: valid ? v.accent : t.a }, dark);
  const colors = [
    ["Emerald", "#087C68"],
    ["Ocean", "#385FC6"],
    ["Iris", "#8250CB"],
    ["Coral", "#CC5841"],
    ["Honey", "#E7B43E"],
    ["Android dynamic color", v.dynamic],
  ];
  const selected = colors.findIndex(
    ([, color]) => color.toUpperCase() === v.accent.toUpperCase(),
  );
  return (
    <>
      <View
        style={{
          ...row,
          borderRadius: 16,
          backgroundColor: preview.bg,
          padding: preview.gap,
        }}
      >
        <View style={{ backgroundColor: preview.a, padding: 12, borderRadius: 16 }}>
          <Folder color={preview.on} size={20} />
        </View>
        <View style={{ flex: 1 }}>
          <T color={preview.ink} bold>
            Preview
          </T>
          <T color={preview.muted} size={13}>
            {v.theme} · {colors[selected]?.[0] ?? "Custom"}
          </T>
        </View>
      </View>
      <Chips
        items={themes}
        value={v.theme}
        set={(value) => {
          const mode = themes.find((x) => x === value);
          if (mode) change("theme", mode);
        }}
      />
      <View style={{ ...row, flexWrap: "wrap", gap: 4 }}>
        {colors.map(([name, color], i) => (
          <Pressable
            key={name}
            accessibilityRole="button"
            accessibilityState={{ selected: i === selected }}
            accessibilityLabel={name}
            onPress={() => change("accent", color)}
            style={{ padding: 5 }}
          >
            <View
              style={{
                borderRadius: 24,
                backgroundColor: color,
                width: 38,
                height: 38,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {i === selected && <Check color={preview.on} size={20} />}
            </View>
          </Pressable>
        ))}
      </View>
      <Field
        value={v.accent}
        set={(x) => change("accent", x)}
        label="Custom accent · hex (last swatch uses system color)"
      />
      <Chips
        items={["Comfortable", "Compact"]}
        value={v.compact ? "Compact" : "Comfortable"}
        set={(x) => change("compact", x === "Compact")}
      />
    </>
  );
}
