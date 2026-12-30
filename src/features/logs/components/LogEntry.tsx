import { Alert, Pressable } from "react-native";
import * as Clipboard from "expo-clipboard";
import type { Entry } from "@domain";
import { run } from "@services";
import { T } from "@components/ui";
import { useT } from "@theme";
import { formatEntry } from "../utils/formatLogs";
export function LogEntry({ entry: e }: { entry: Entry }) {
  const t = useT();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() =>
        Alert.alert(e.tag, formatEntry(e), [
          { text: "Close" },
          {
            text: "Copy",
            onPress: () => run(() => Clipboard.setStringAsync(formatEntry(e))),
          },
        ])
      }
      style={{ borderTopWidth: 1, borderColor: t.line, paddingTop: 12, gap: 4 }}
    >
      <T size={12} color={t.muted} bold>
        {e.level} / {e.tag} · {new Date(e.time).toLocaleString()}
      </T>
      <T>{e.message}</T>
    </Pressable>
  );
}
