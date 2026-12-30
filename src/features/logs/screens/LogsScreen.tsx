import { useState } from "react";
import { View, Alert } from "react-native";
import { Pause, Play, Trash2 } from "lucide-react-native";
import { api, run } from "@services";
import type { State } from "@domain";
import { T, Btn, Card } from "@components/ui";
import { row, useT } from "@theme";
import { useLogs } from "../hooks/useLogs";
import { LogEntry } from "../components/LogEntry";
import { LogFilters } from "../components/LogFilters";
import { ExportActions } from "../components/ExportActions";
export function LogsScreen({ status }: { status: State }) {
  const t = useT();
  const [limit, more] = useState(50);
  const { entries, filters, update, categories, paused, pause, clear, error } = useLogs();
  return (
    <>
      <Card>
        <View style={{ ...row, justifyContent: "space-between" }}>
          <T bold>{entries.length} events</T>
          <Btn icon={paused ? Play : Pause} action={() => pause(!paused)}>
            {paused ? "Resume" : "Pause"}
          </Btn>
        </View>
        {error && <T>Could not refresh logs. Retrying automatically.</T>}
        <LogFilters
          filters={filters}
          update={(v) => {
            more(50);
            update(v);
          }}
          categories={categories}
        />
        <ExportActions entries={entries} />
        <T size={13} color={t.muted}>
          Exports include all matching entries. Database ·{" "}
          {(status.usage / 1048576).toFixed(2)} MB
        </T>
        <Btn action={() => run(() => api.option("verbose"))}>
          {status.verbose ? "Disable verbose logs" : "Verbose logs for 15 minutes"}
        </Btn>
        <Btn
          icon={Trash2}
          danger
          action={() =>
            Alert.alert("Clear local logs?", "This cannot be undone.", [
              { text: "Cancel" },
              { text: "Clear", style: "destructive", onPress: () => run(clear) },
            ])
          }
        >
          Clear logs
        </Btn>
      </Card>
      <Card>
        <T bold>Event history</T>
        <T size={13} color={t.muted}>
          {entries.length ? "Tap an event for details and copy." : "No matching events."}
        </T>
        {entries.slice(0, limit).map((e, i) => (
          <LogEntry key={e.time + "-" + i} entry={e} />
        ))}
        {entries.length > limit && <Btn action={() => more(limit + 50)}>Show more</Btn>}
      </Card>
    </>
  );
}
