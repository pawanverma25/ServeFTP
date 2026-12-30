import { View } from "react-native";
import { HardDrive } from "lucide-react-native";
import type { Settings, State } from "@domain";
import { Card, T, Btn } from "@components/ui";
import { row, useT } from "@theme";
import { ConnectionHelp } from "@features/help";
import { OnboardingCard } from "@features/onboarding";
import { ServerToggle } from "../components/ServerToggle";
import { ConnectionCard } from "../components/ConnectionCard";
export function DashboardScreen({
  c,
  s,
  toggle,
  pick,
  nav,
}: {
  c: Settings;
  s: State;
  toggle: () => void;
  pick: () => void;
  nav: (n: number) => void;
}) {
  const t = useT();
  const active = !!s.clients,
    host = active ? s.address : c.host || s.ips[0];

  const protocols = c.mode === "Both" ? ["FTPS", "SFTP"] : [c.mode];
  return (
    <>
      <ServerToggle {...{ c, s, toggle, pick, protocols, host }} />{" "}
      {!!s.error && !s.running && (
        <Card>
          <T bold>{s.error}</T>
          <Btn action={() => nav(3)}>Open settings</Btn>
        </Card>
      )}
      {!c.folder && <OnboardingCard />}{" "}
      {!!c.folder && (
        <Card>
          <View style={row}>
            <HardDrive size={21} color={t.muted} />
            <View style={{ flex: 1 }}>
              <T size={12} color={t.muted}>
                Shared folder
              </T>
              <T bold>{c.folder}</T>
            </View>
            <Btn action={() => nav(3)}>Manage</Btn>
          </View>
        </Card>
      )}
      {active && <ConnectionCard {...{ c, s, protocols, host }} />}
      <ConnectionHelp />{" "}
    </>
  );
}
