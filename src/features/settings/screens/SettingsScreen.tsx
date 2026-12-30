import { useState } from "react";
import { Alert } from "react-native";
import { FolderOpen } from "lucide-react-native";
import { api, numbers, run } from "@services";
import type { Settings, SettingsDraft, State } from "@domain";
import { Btn, Card, Chips, Field, T } from "@components/ui";
import { useT } from "@theme";
import { NetworkCard } from "../components/NetworkCard";
import { AppearanceCard } from "../components/AppearanceCard";
import type { ChangeSetting } from "../types";
export function SettingsScreen({
  c,
  s,
  save,
  pick,
}: {
  c: Settings;
  s: State;
  save: (x: SettingsDraft) => Promise<void>;
  pick: () => void;
}) {
  const [v, edit] = useState<SettingsDraft>(c),
    [advanced, more] = useState(false);
  const t = useT();
  const change: ChangeSetting = (key, value) =>
    edit((current) => ({ ...current, [key]: value }));
  const field = (
    key: keyof typeof numbers | "user" | "password" | "publicKey",
    label: string,
    number = false,
    secret = false,
  ) => (
    <Field
      key={key}
      label={label}
      value={v[key]}
      number={number}
      secret={secret}
      set={(x: string) => change(key, x)}
    />
  );
  const choose = <K extends "mode" | "access">(key: K, items: SettingsDraft[K][]) => (
    <Chips
      items={items}
      value={String(v[key])}
      set={(x: string) => {
        const value = items.find((item) => item === x);
        if (value) change(key, value);
      }}
    />
  );
  function commit() {
    const apply = () => run(() => save(v));
    if (v.access === "Full" && c.access !== "Full")
      Alert.alert(
        "Allow full access?",
        "Clients can overwrite, move and permanently delete files in this folder.",
        [{ text: "Cancel" }, { text: "Allow", style: "destructive", onPress: apply }],
      );
    else apply();
  }
  return (
    <>
      {s.running && (
        <Card>
          <T>Stop sharing before changing your setup.</T>
          <Btn action={() => run(() => api.toggle())}>Stop server</Btn>
        </Card>
      )}
      <Card>
        <T bold size={19}>
          Sharing
        </T>
        <Btn disabled={s.running} icon={FolderOpen} action={pick}>
          {c.folder || "Choose folder"}
        </Btn>
        <T color={t.muted} size={13}>
          Changing folders immediately resets access to read-only.
        </T>
        {choose("access", ["Read only", "Upload", "Full"])}
        <T color={t.muted} size={13}>
          Upload allows new files and folders. Full includes rename, move, overwrite and
          delete.
        </T>
        {choose("mode", ["Both", "FTPS", "SFTP"])}
        {field("user", "Username")}
        {field("password", "Password", false, true)}
        <Btn action={() => run(async () => change("password", await api.random()))}>
          Generate password
        </Btn>
      </Card>
      <NetworkCard s={s} host={v.host} setHost={(host) => change("host", host)} />
      <AppearanceCard c={v} change={change} />{" "}
      <Card>
        <Btn action={() => more(!advanced)}>
          {advanced ? "Hide advanced options" : "Advanced server & log options"}
        </Btn>
        {advanced && (
          <>
            {Object.entries(numbers).map(([k, [label]]) =>
              field(k as keyof typeof numbers, label, true),
            )}
            {field("publicKey", "Optional SSH public key · OpenSSH format")}
          </>
        )}
      </Card>
      <Btn primary disabled={s.running} action={commit}>
        Save settings
      </Btn>
    </>
  );
}
