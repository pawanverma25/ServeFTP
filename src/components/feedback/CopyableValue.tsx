import { useState, useEffect } from "react";
import { View, Pressable, AppState, ToastAndroid } from "react-native";
import { Eye, EyeOff, Check, Copy } from "lucide-react-native";
import * as Clipboard from "expo-clipboard";
import { T } from "@components/ui";
import { run } from "@services";
import { row, useT, motion } from "@theme";
export function CopyableValue({
  label,
  value,
  secret = false,
}: {
  label: string;
  value: string;
  secret?: boolean;
}) {
  const t = useT();
  const [show, reveal] = useState(false),
    [copied, copy] = useState(false);
  useEffect(() => {
    if (show) {
      const id = setTimeout(() => reveal(false), motion.revealMs);
      return () => clearTimeout(id);
    }
  }, [show]);
  useEffect(() => {
    if (!secret) return;
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") reveal(false);
    });
    return () => sub.remove();
  }, [secret]);
  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => copy(false), motion.copiedMs);
    return () => clearTimeout(timeout);
  }, [copied]);
  const Visibility = show ? EyeOff : Eye,
    Symbol = copied ? Check : Copy;
  return (
    <View style={row}>
      <View style={{ flex: 1 }}>
        <T size={12} color={t.muted}>
          {label}
        </T>
        <T selectable bold size={16}>
          {secret && !show ? "••••••••••••" : value}
        </T>
      </View>
      {secret && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Show or hide password"
          style={{ padding: 14 }}
          onPress={() => reveal(!show)}
        >
          <Visibility color={t.muted} size={20} />
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={"Copy " + label}
        style={{ padding: 15 }}
        onPress={() =>
          run(async () => {
            await Clipboard.setStringAsync(value);
            copy(true);
            ToastAndroid.show("Copied to clipboard", ToastAndroid.SHORT);
          })
        }
      >
        <Symbol color={t.muted} size={19} />
      </Pressable>
    </View>
  );
}
