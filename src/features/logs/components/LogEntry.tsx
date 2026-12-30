import { useState } from "react";
import { Pressable, View } from "react-native";
import { ChevronDown, ChevronUp, Copy } from "lucide-react-native";
import * as Clipboard from "expo-clipboard";
import type { Entry } from "@domain";
import { run } from "@services";
import { Btn, T } from "@components/ui";
import { row, useT } from "@theme";
import { formatEntry } from "../utils/formatLogs";
export function LogEntry({ entry: e }: { entry: Entry }) {
  const t = useT();
  const [open, toggle] = useState(false);
  const [copied, mark] = useState(false);
  const Chevron = open ? ChevronUp : ChevronDown;
  const color = {
    DEBUG: t.muted,
    INFO: t.success,
    WARN: t.panel === "#FFFFFF" ? "#804B00" : "#FFD18D",
    ERROR: t.danger,
    FATAL: t.danger,
  }[e.level];
  return (
    <View style={{ borderTopWidth: 1, borderColor: t.line, paddingTop: 12, gap: 8 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => {
          mark(false);
          toggle(!open);
        }}
        style={{ ...row, minHeight: 52 }}
      >
        <View style={{ flex: 1, gap: 6 }}>
          <View style={{ ...row, flexWrap: "wrap" }}>
            <T
              size={12}
              color={color}
              bold
              style={{
                backgroundColor: color + "14",
                borderRadius: 7,
                paddingHorizontal: 7,
                paddingVertical: 3,
              }}
            >
              {e.level}
            </T>
            <T size={12} color={t.muted} bold>
              {e.tag}
            </T>
            <T size={12} color={t.muted}>
              {new Date(e.time).toISOString().slice(11, 19)}
            </T>
          </View>
          <T>{e.message}</T>
        </View>
        <Chevron color={t.muted} size={18} />
      </Pressable>
      {open && (
        <>
          <T selectable size={13} color={t.muted}>
            {new Date(e.time).toLocaleString()} · local time
          </T>
          <Btn
            icon={Copy}
            action={() =>
              run(async () => {
                await Clipboard.setStringAsync(formatEntry(e));
                mark(true);
              })
            }
          >
            {copied ? "Copied" : "Copy event"}
          </Btn>
        </>
      )}
    </View>
  );
}
