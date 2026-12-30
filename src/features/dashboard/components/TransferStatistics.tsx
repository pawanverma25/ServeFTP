import { View } from "react-native";
import { Monitor, ArrowUpRight, ArrowDownLeft } from "lucide-react-native";
import { T } from "@components/ui";
import { row } from "@theme";
import type { State } from "@domain";
import { mb } from "@services/server/format";
export function TransferStatistics({ s }: { s: State }) {
  return (
    <View
      style={{
        ...row,
        justifyContent: "space-around",
        borderTopWidth: 1,
        borderColor: "#375456",
        paddingTop: 14,
      }}
    >
      {[(s.clients?.length ?? 0) + " clients", mb(s.up), mb(s.down)].map((v, i) => {
        const I = [Monitor, ArrowUpRight, ArrowDownLeft][i];
        return (
          <View key={i} style={{ ...row, gap: 4 }}>
            <I color="#99DEC9" size={16} />
            <T color="white" size={13}>
              {v}
            </T>
          </View>
        );
      })}
    </View>
  );
}
