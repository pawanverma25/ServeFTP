import { useState } from "react";
import { Modal, Pressable, View, ScrollView } from "react-native";
import { Share2 } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Btn, T } from "@components/ui";
import { row, useT } from "@theme";
import { run } from "@services";
import type { Entry } from "@domain";
import { shareLogFile } from "@services/logging/export";
import { formatLogs } from "../utils/formatLogs";
export function ExportActions({ entries }: { entries: Entry[] }) {
  const [snapshot, preview] = useState<Entry[] | null>(null);
  const t = useT();
  const insets = useSafeAreaInsets();
  const close = () => preview(null);
  return (
    <>
      <Btn icon={Share2} disabled={!entries.length} action={() => preview(entries)}>
        Export
      </Btn>
      {snapshot && (
        <Modal visible transparent animationType="slide" onRequestClose={close}>
          <View
            style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "#00000070" }}
          >
            <Pressable
              style={{ flex: 1 }}
              accessibilityRole="button"
              accessibilityLabel="Dismiss preview"
              onPress={close}
            />
            <ScrollView
              style={{
                maxHeight: "85%",
                backgroundColor: t.panel,
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
              }}
              contentContainerStyle={{
                gap: 16,
                padding: t.gap,
                paddingBottom: insets.bottom + 16,
              }}
            >
              <T bold size={20}>
                Export {snapshot.length} {snapshot.length === 1 ? "event" : "events"}
              </T>
              <T color={t.muted}>
                Only filtered, sanitized events are included. Previewing the first{" "}
                {Math.min(snapshot.length, 3)}.
              </T>
              <T
                selectable
                style={{
                  fontFamily: "monospace",
                  backgroundColor: t.bg,
                  borderRadius: 12,
                  padding: 12,
                }}
                size={13}
              >
                {formatLogs(snapshot.slice(0, 3), false)}
              </T>
              <View style={{ ...row, flexWrap: "wrap" }}>
                {[false, true].map((json) => (
                  <Btn
                    key={String(json)}
                    icon={Share2}
                    action={() => {
                      close();
                      run(() => shareLogFile(formatLogs(snapshot, json), json));
                    }}
                  >
                    Export {json ? "JSON" : "TXT"}
                  </Btn>
                ))}
              </View>
              <Btn action={close}>Cancel</Btn>
            </ScrollView>
          </View>
        </Modal>
      )}
    </>
  );
}
