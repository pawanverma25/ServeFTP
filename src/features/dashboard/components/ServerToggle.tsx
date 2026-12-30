import { useState } from "react";
import { View, Pressable, Animated, AccessibilityInfo } from "react-native";
import { Power, FolderOpen, Wifi } from "lucide-react-native";
import { T } from "@components/ui";
import { row, useT, motion, spacing } from "@theme";
import type { Settings, State } from "@domain";
import { TransferStatistics } from "./TransferStatistics";
export function ServerToggle({
  c,
  s,
  toggle,
  pick,
  protocols,
  host,
}: {
  c: Settings;
  s: State;
  toggle: () => void;
  pick: () => void;
  protocols: string[];
  host: string;
}) {
  const t = useT();
  const active = !!s.clients;
  const [scale] = useState(() => new Animated.Value(1));
  const action = !c.folder ? "Choose folder" : s.running ? "Stop server" : "Start server";

  return (
    <View
      style={{
        backgroundColor: "#102E32",
        padding: t.gap + 3,
        borderRadius: 30,
        gap: spacing.large,
      }}
    >
      <View style={{ ...row, justifyContent: "space-between" }}>
        <View style={row}>
          <View
            style={{
              width: 9,
              height: 9,
              borderRadius: 8,
              backgroundColor: active ? "#71F0BE" : "#94AEB2",
            }}
          />
          <T bold size={13} color="#F4FFFF">
            {active ? "Sharing now" : s.running ? "Starting…" : "Server off"}
          </T>
        </View>
        <View style={row}>
          <Wifi size={17} color="#B5D1D3" />
          <T size={13} color="#C4DDDF">
            {host || "No network"}
          </T>
        </View>
      </View>
      <View style={{ alignItems: "center", gap: 12, paddingVertical: 6 }}>
        <Animated.View
          style={{
            transform: [{ scale }],
            padding: 9,
            borderRadius: 80,
            borderColor: "#FFFFFF35",
            borderWidth: 1,
            backgroundColor: "#FFFFFF0A",
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={action}
            onPressIn={() =>
              AccessibilityInfo.isReduceMotionEnabled().then((v) => {
                if (!v)
                  Animated.spring(scale, {
                    toValue: motion.pressScale,
                    useNativeDriver: true,
                  }).start();
              })
            }
            onPressOut={() =>
              Animated.spring(scale, {
                toValue: 1,
                useNativeDriver: true,
              }).start()
            }
            onPress={c.folder ? toggle : pick}
            style={{
              backgroundColor: active ? "#A1F0D1" : "#F3FBF9",
              borderRadius: 64,
              padding: 27,
            }}
          >
            {c.folder ? (
              <Power color="#103B39" size={46} strokeWidth={2.3} />
            ) : (
              <FolderOpen size={46} color="#103B39" />
            )}
          </Pressable>
        </Animated.View>
        <T size={24} color="white" bold>
          {action}
        </T>
        <T size={14} color="#BDD4D7" style={{ textAlign: "center" }}>
          {c.folder
            ? protocols.join(" + ") + "   ·   " + c.access
            : "Pick what to share. Only this folder will be visible."}
        </T>
      </View>
      {active && <TransferStatistics s={s} />}
    </View>
  );
}
