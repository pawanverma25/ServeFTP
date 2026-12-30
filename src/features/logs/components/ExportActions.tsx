import { View } from "react-native";
import { Share2 } from "lucide-react-native";
import { Btn } from "@components/ui";
import { row } from "@theme";
import { run } from "@services";
import type { Entry } from "@domain";
import { shareLogFile } from "@services/logging/export";
import { formatLogs } from "../utils/formatLogs";
export function ExportActions({ entries }: { entries: Entry[] }) {
  return (
    <View style={{ ...row, flexWrap: "wrap" }}>
      {[false, true].map((json) => (
        <Btn
          key={String(json)}
          icon={Share2}
          action={() => run(() => shareLogFile(formatLogs(entries, json), json))}
        >
          Export {json ? "JSON" : "TXT"}
        </Btn>
      ))}
    </View>
  );
}
