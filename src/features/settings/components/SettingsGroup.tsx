import { useState, type PropsWithChildren } from "react";
import { Pressable, View } from "react-native";
import { ChevronDown, ChevronUp, type LucideIcon } from "lucide-react-native";
import { T } from "@components/ui";
import { row, useT } from "@theme";

export function SettingsGroup({
  icon: Icon,
  title,
  summary,
  children,
}: PropsWithChildren<{ icon: LucideIcon; title: string; summary: string }>) {
  const [expanded, toggle] = useState(false);
  const t = useT();
  const Chevron = expanded ? ChevronUp : ChevronDown;
  return (
    <View style={{ gap: 12 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => toggle(!expanded)}
        style={{ ...row, minHeight: 52 }}
      >
        <View style={{ padding: 10, borderRadius: 15, backgroundColor: t.tint }}>
          <Icon color={t.ink} size={20} />
        </View>
        <View style={{ flex: 1 }}>
          <T bold>{title}</T>
          <T color={t.muted} size={13} numberOfLines={2}>
            {summary}
          </T>
        </View>
        <Chevron color={t.muted} size={19} />
      </Pressable>
      {expanded && children}
    </View>
  );
}
