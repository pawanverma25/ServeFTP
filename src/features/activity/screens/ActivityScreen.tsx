import { View } from "react-native";
import { MonitorSmartphone, ArrowDownLeft, ArrowUpRight } from "lucide-react-native";
import { Card, T, Btn } from "@components/ui";
import { row, useT } from "@theme";
import type { State, Transfer } from "@domain";
import { api, run } from "@services";

import { useRates } from "@store/ServerProvider";
import { amount } from "@services/server/format";
function duration(seconds: number) {
  const n = Math.floor(seconds);
  return n < 60
    ? n + "s"
    : n < 3600
      ? Math.floor(n / 60) + "m " + (n % 60) + "s"
      : Math.floor(n / 3600) + "h " + (Math.floor(n / 60) % 60) + "m";
}

function Traffic({ s }: { s: State }) {
  const t = useT();
  const samples = { up: useRates("up"), down: useRates("down") };
  return (
    <View style={{ ...row, alignItems: "stretch" }}>
      {(["up", "down"] as const).map((key) => {
        const rates = samples[key];
        const peak = Math.max(1, ...rates);
        const upload = key === "up";
        const Icon = upload ? ArrowDownLeft : ArrowUpRight;
        return (
          <View key={key} style={{ flex: 1, gap: 5 }}>
            <View style={{ ...row, gap: 4, flexWrap: "wrap" }}>
              <Icon size={16} color={t.muted} />
              <T color={t.muted} size={13}>
                {upload ? "Uploads" : "Downloads"}
              </T>
            </View>
            <T bold size={18}>
              {rates.length ? amount(rates.at(-1) ?? 0) + "/s" : "…"}
            </T>
            <View
              accessible={false}
              style={{ ...row, gap: 2, height: 44, alignItems: "flex-end" }}
            >
              {Array.from({ length: 20 }, (_, i) => {
                const rate = rates[i + rates.length - 20] ?? 0;
                return (
                  <View
                    key={i}
                    style={{
                      flex: 1,
                      height: Math.max(2, (44 * rate) / peak),
                      borderRadius: 4,
                      backgroundColor: rate ? (upload ? t.success : t.ink) : t.line,
                    }}
                  />
                );
              })}
            </View>
            <T size={13} color={t.muted}>
              {amount(s[key])} total
            </T>
          </View>
        );
      })}
    </View>
  );
}

function Progress({ file: f }: { file: Transfer }) {
  const t = useT();
  const known = !f.write && f.size > 0;
  const percent = known ? Math.min(100, Math.floor((f.bytes * 100) / f.size)) : 0;
  const remaining =
    known && f.elapsedMs && f.elapsedMs >= 1000 && f.bytes > 0 && f.bytes < f.size
      ? Math.ceil(((f.size - f.bytes) * f.elapsedMs) / f.bytes / 1000)
      : 0;
  return (
    <View style={{ gap: 6 }}>
      <T bold numberOfLines={2} ellipsizeMode="middle">
        {f.name}
      </T>
      <T size={13} color={t.muted}>
        {f.write ? "Receiving" : "Sending"} · {amount(f.bytes)}
        {known ? " / " + amount(f.size) + " · " + percent + "%" : ""}
        {remaining ? " · ~" + duration(remaining) + " left" : ""}
      </T>
      {known && (
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel="Download progress"
          accessibilityValue={{ min: 0, max: 100, now: percent }}
          style={{ height: 7, borderRadius: 8, backgroundColor: t.line }}
        >
          <View
            style={{
              width: (percent + "%") as `${number}%`,
              height: 7,
              borderRadius: 8,
              backgroundColor: t.success,
            }}
          />
        </View>
      )}
    </View>
  );
}

export function ActivityScreen({ s }: { s: State }) {
  const t = useT();
  return (
    <>
      <Card>
        <T bold size={20}>
          {s.active} active {s.active === 1 ? "transfer" : "transfers"}
        </T>
        {s.clients ? (
          <Traffic s={s} />
        ) : (
          <T color={t.muted}>
            {s.running
              ? "Waiting for the server…"
              : "Start sharing from Home to see live transfer speeds."}
          </T>
        )}
        {s.files?.map((f, i) => (
          <Progress key={i} file={f} />
        ))}
      </Card>
      <Card>
        <T bold size={19}>
          Connected devices
        </T>
        {!s.clients?.length && (
          <View style={{ alignItems: "center", gap: 12, paddingVertical: 12 }}>
            <MonitorSmartphone size={38} color={t.muted} />
            <T color={t.muted} style={{ textAlign: "center" }}>
              {s.clients
                ? "Use the connection details on Home to connect a device."
                : "Devices will appear here when they connect."}
            </T>
          </View>
        )}
        {s.clients
          ?.slice()
          .sort((a, b) => Number(a.ID) - Number(b.ID))
          .map((x) => (
            <View
              key={x.ID}
              style={{
                ...row,
                flexWrap: "wrap",
                borderTopWidth: 1,
                borderColor: t.line,
                paddingTop: 12,
              }}
            >
              <View style={{ flexGrow: 1, flexShrink: 1, gap: 6 }}>
                <T bold>{x.IP}</T>
                <View style={row}>
                  <View
                    style={{
                      backgroundColor: t.tint,
                      paddingHorizontal: 9,
                      paddingVertical: 4,
                      borderRadius: 12,
                    }}
                  >
                    <T bold size={12}>
                      {x.Protocol}
                    </T>
                  </View>
                  {x.ElapsedMS !== undefined && (
                    <T size={13} color={t.muted}>
                      {duration(x.ElapsedMS / 1000)}
                    </T>
                  )}
                </View>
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
