import { useState } from "react";
import {
  View,
  Pressable,
  Animated,
  AccessibilityInfo,
  ActivityIndicator,
} from "react-native";
import { Power, Wifi, WifiOff } from "lucide-react-native";
import { T, Card } from "@components/ui";
import { row, useT, motion } from "@theme";
import type { Settings, State } from "@domain";
import { TransferStatistics } from "./TransferStatistics";

export function ServerToggle({
  c,
  s,
  toggle,
  protocols,
  host,
}: {
  c: Settings;
  s: State;
  toggle: () => void;
  protocols: string[];
  host: string;
}) {
  const t = useT();
  const active = !!s.clients;
  const [scale] = useState(() => new Animated.Value(1));
  const action = s.running ? "Stop server" : "Start server";
  const starting = s.running && !active;
  const Network = host ? Wifi : WifiOff;
  const status = active
    ? "Server online"
    : starting
      ? "Starting…"
      : s.error
        ? "Could not start"
        : "Server off";
  const color = active ? t.success : s.error ? t.danger : t.muted;
  const [reduce, setReduce] = useState(true);
  function animate(toValue: number) {
    if (!reduce) Animated.spring(scale, { toValue, useNativeDriver: true }).start();
  }
  return (
    <Card>
      <View style={{ ...row, justifyContent: "space-between", flexWrap: "wrap" }}>
        <View style={row}>
          {starting ? (
            <ActivityIndicator size="small" color={t.ink} />
          ) : (
            <View
              style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }}
            />
          )}
          <T bold size={14} color={color} accessibilityLiveRegion="polite">
            {status}
          </T>
        </View>
        <View style={{ ...row, flexShrink: 1 }}>
          <Network size={16} color={t.muted} />
          <T size={13} color={t.muted} style={{ flexShrink: 1 }}>
            {host || "No network"}
          </T>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={action}
        onLayout={() => void AccessibilityInfo.isReduceMotionEnabled().then(setReduce)}
        onPressIn={() => animate(motion.pressScale)}
        onPressOut={() => animate(1)}
        onPress={toggle}
        style={{ alignItems: "center", gap: 8 }}
      >
        <Animated.View
          style={{
            transform: [{ scale }],
            padding: 10,
            borderRadius: 80,
            backgroundColor: t.tint,
            borderColor: active ? t.a : t.line,
            borderWidth: 2,
          }}
        >
          <View style={{ backgroundColor: t.a, borderRadius: 64, padding: 23 }}>
            <Power color={t.on} size={44} strokeWidth={2.3} />
          </View>
        </Animated.View>
        <T bold size={22}>
          {action}
        </T>
        <T size={14} color={t.muted}>
          {protocols.join(" + ")} · {c.access}
        </T>
      </Pressable>
      {!s.running && (
        <T size={13}>
          Sharing continues in the background. Local network access lets devices connect.
          Notifications provide a stop control.
        </T>
      )}
      {active && <TransferStatistics s={s} />}
    </Card>
  );
}
