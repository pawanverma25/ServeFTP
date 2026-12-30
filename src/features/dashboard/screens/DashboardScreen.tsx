import { View } from "react-native";
import { HardDrive } from "lucide-react-native";
import type { Settings, SettingsDraft, State } from "@domain";
import { Card, T, Btn } from "@components/ui";
import { row, useT } from "@theme";
import { Shortcuts } from "@features/help";
import { OnboardingCard } from "@features/onboarding";
import { ServerToggle } from "../components/ServerToggle";
import { ConnectionCard } from "../components/ConnectionCard";

export function DashboardScreen({
  c,
  s,
  toggle,
  pick,
  nav,
  save,
  guided,
  onSkip,
}: {
  c: Settings;
  s: State;
  toggle: () => void;
  pick: () => void;
  nav: (n: number) => void;
  save?: (draft: SettingsDraft) => Promise<void>;
  guided?: boolean;
  onSkip?: () => void;
}) {
  const t = useT();
  const active = !!s.clients;
  const host = active ? s.address : c.host || s.ips[0];
  const protocols = c.mode === "Both" ? ["FTPS", "SFTP"] : [c.mode];
  if (!c.folder || (guided && !s.running && save && onSkip))
    return (
      <>
        <OnboardingCard key={c.folder} {...{ c, pick, save, onSkip }} />
        <Shortcuts />
      </>
    );
  return (
    <>
      <ServerToggle {...{ c, s, toggle, protocols, host }} />
      {!!s.error && !s.running && (
        <Card>
          <T bold color={t.danger}>
            {s.error}
          </T>
          <Btn action={() => nav(3)}>Open settings</Btn>
        </Card>
      )}
      {!host && !s.running && !s.error && (
        <Card>
          <T>Connect to Wi-Fi or set up a hotspot to share with nearby devices.</T>
          <Btn action={() => nav(3)}>Network settings</Btn>
        </Card>
      )}
      {active && <ConnectionCard {...{ c, s, protocols, host }} />}
      <Card>
        <View style={row}>
          <HardDrive size={21} color={t.muted} />
          <View style={{ flex: 1 }}>
            <T size={12} color={t.muted}>
              Shared folder
            </T>
            <T bold numberOfLines={2} ellipsizeMode="middle">
              {c.folder}
            </T>
          </View>
          <Btn action={() => nav(3)}>Manage</Btn>
        </View>
      </Card>
      <Shortcuts />
    </>
  );
}
