import { View } from "react-native";
import { Card, T, Btn } from "@components/ui";
import { row, useT } from "@theme";
import type { State } from "@domain";
import { api, run } from "@services";
import { mb } from "@services/server/format";
export function ActivityScreen({ s }: { s: State }) {
  const t = useT();
  return (
    <>
      <Card>
        <T bold size={20}>
          {s.active || 0} active transfers
        </T>
        <T>Uploads {mb(s.up)}</T>
        <T>Downloads {mb(s.down)}</T>
        {s.files?.map((f, i) => (
          <View key={i}>
            <T bold>{f.name}</T>
            <T>
              {f.write ? "Receiving" : "Sending"} · {mb(f.bytes)}
              {!f.write && f.size > 0 ? " / " + mb(f.size) : ""}
            </T>
          </View>
        ))}
      </Card>
      <Card>
        <T bold size={19}>
          Connected devices
        </T>
        {!s.clients?.length && (
          <T color={t.muted}>
            No devices connected. Start sharing from Home and connect a client.
          </T>
        )}
        {s.clients?.map((x) => (
          <View key={x.ID} style={row}>
            <View style={{ flex: 1 }}>
              <T bold>{x.IP}</T>
              <T size={13}>{x.Protocol}</T>
            </View>
            <Btn danger action={() => run(() => api.disconnect(x.ID))}>
              Disconnect
            </Btn>
          </View>
        ))}
      </Card>
    </>
  );
}
