import { useRates } from "@store/ServerProvider";
import { View } from "react-native";
import { Monitor, ArrowUpRight, ArrowDownLeft } from "lucide-react-native";
import { T } from "@components/ui";
import { row, useT } from "@theme";
import type { State } from "@domain";
import { amount } from "@services/server/format";

export function TransferStatistics({ s }: { s: State }) {
  const t = useT();
  const up = useRates("up").at(-1),
    down = useRates("down").at(-1);
  const speed = (v?: number) => (v === undefined ? "…" : amount(v) + "/s");
  return (
    <View
      style={{
        ...row,
        flexWrap: "wrap",
        justifyContent: "space-around",
        borderTopWidth: 1,
        borderColor: t.line,
        paddingTop: 12,
      }}
    >
      {[String(s.clients?.length ?? 0), speed(up), speed(down)].map((v, i) => {
        const Icon = [Monitor, ArrowDownLeft, ArrowUpRight][i];
        return (
          <View key={i} style={{ alignItems: "center", gap: 4 }}>
            <View style={{ ...row, gap: 4 }}>
              <Icon color={t.muted} size={15} />
              <T bold size={14}>
                {v}
              </T>
            </View>
            <T size={12} color={t.muted}>
              {["Connected", "Uploads", "Downloads"][i]}
            </T>
          </View>
        );
      })}
    </View>
  );
}
