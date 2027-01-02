import { policy } from "../policy";
import { useEffect, useRef, useState } from "react";
import { Alert, View } from "react-native";
import {
  FolderOpen,
  KeyRound,
  Wifi,
  Palette,
  SlidersHorizontal,
  FileText,
  Shield,
  Cable,
} from "lucide-react-native";
import { api, numbers, run, validate } from "@services";
import type { Settings, SettingsDraft, State } from "@domain";
import { Btn, Card, Chips, Field, T } from "@components/ui";
import { useT } from "@theme";
import { NetworkCard } from "../components/NetworkCard";
import { AppearanceCard } from "../components/AppearanceCard";
import { SettingsGroup } from "../components/SettingsGroup";
import type { ChangeSetting } from "../types";

export function SettingsScreen({
  c,
  s,
  save,
  pick,
  onSaveAction,
}: {
  c: Settings;
  s: State;
  save: (x: SettingsDraft) => Promise<void>;
  pick: () => void;
  onSaveAction?: (action: { save: () => void } | null) => void;
}) {
  const [v, edit] = useState<SettingsDraft>(c);
  const t = useT();
  const change: ChangeSetting = (key, value) =>
    edit((current) => ({ ...current, [key]: value }));
  const numberField = (key: keyof typeof numbers) => {
    const [label, min, max] = numbers[key];
    const value = v[key];
    const valid =
      /^\d+$/.test(String(value)) && Number(value) >= min && Number(value) <= max;
    return (
      <View key={key} style={{ gap: 4 }}>
        <Field label={label} value={value} number set={(x) => change(key, x)} />
        {!valid && (
          <T color={t.danger} size={13}>
            Enter a whole number from {min} to {max}.
          </T>
        )}
      </View>
    );
  };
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
  const dirty = (Object.keys(v) as (keyof SettingsDraft)[]).some(
    (key) => String(v[key]) !== String(c[key]),
  );
  let error = "";
  try {
    validate(v);
  } catch (e) {
    error = e instanceof Error ? e.message : "Check your settings.";
  }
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
  const canSave = dirty && !s.running && !error;
  const latest = useRef(commit);
  useEffect(() => {
    latest.current = commit;
  });
  useEffect(() => {
    if (!canSave || !onSaveAction) return;
    onSaveAction({ save: () => latest.current() });
    return () => onSaveAction(null);
  }, [canSave, onSaveAction]);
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
        <Btn
          disabled={s.running}
          icon={FolderOpen}
          action={() =>
            dirty
              ? Alert.alert(
                  "Discard unsaved changes?",
                  "Choosing a new folder resets access to read-only.",
                  [{ text: "Cancel" }, { text: "Choose folder", onPress: pick }],
                )
              : pick
          }
        >
          {c.folder || "Choose folder"}
        </Btn>
        <T color={t.muted} size={13}>
          Changing folders immediately resets access to read-only.
        </T>
        <T bold>File permissions</T>
        {choose("access", ["Read only", "Upload", "Full"])}
        <T color={v.access === "Full" ? t.danger : t.muted} size={13}>
          {v.access === "Full"
            ? "Clients can rename, move, overwrite and permanently delete files."
            : v.access === "Upload"
              ? "Clients can download and add new files and folders."
              : "Clients can browse and download files."}
        </T>
        <SettingsGroup
          title="Authentication"
          summary={v.publicKey ? "Password and SSH key" : "Username and password"}
          icon={KeyRound}
        >
          <Field label="Username" value={v.user} set={(x) => change("user", x)} />
          <Field
            label="Password"
            value={v.password}
            secret
            set={(x) => change("password", x)}
          />
          <Btn action={() => run(async () => change("password", await api.random()))}>
            Generate password
          </Btn>
          <Field
            label="Optional SSH public key · OpenSSH format"
            value={v.publicKey}
            set={(x) => change("publicKey", x)}
          />
        </SettingsGroup>
      </Card>
      <Card>
        <T bold size={19}>
          Server
        </T>
        <SettingsGroup
          title="Network & hotspot"
          summary={v.host || "Automatic"}
          icon={Wifi}
        >
          <NetworkCard s={s} host={v.host} setHost={(x) => change("host", x)} />
        </SettingsGroup>
        <SettingsGroup
          icon={Cable}
          title="Transfer protocols"
          summary={v.mode === "Both" ? "FTPS + SFTP" : v.mode}
        >
          {choose("mode", ["Both", "FTPS", "SFTP"])}
          <T size={13} color={t.muted}>
            Use the default ports unless your network needs different ones.
          </T>
          {numberField("ftp")}
          {numberField("ssh")}
          {numberField("min")}
          {numberField("max")}
        </SettingsGroup>
        <SettingsGroup
          icon={SlidersHorizontal}
          title="Connection limits"
          summary={`${v.limit} clients · ${v.idle}s timeout`}
        >
          {numberField("limit")}
          {numberField("idle")}
          {numberField("rate")}
          {numberField("auto")}
        </SettingsGroup>
      </Card>
      <Card>
        <T bold size={19}>
          Preferences
        </T>
        <SettingsGroup
          icon={Palette}
          title="Appearance"
          summary={v.theme + " · " + (v.compact ? "Compact" : "Comfortable")}
        >
          <AppearanceCard c={v} change={change} />
        </SettingsGroup>
        <SettingsGroup
          icon={FileText}
          title="Log retention"
          summary={`${v.days} days · ${v.mb} MB`}
        >
          {numberField("days")}
          {numberField("mb")}
        </SettingsGroup>
      </Card>
      <Card>
        <SettingsGroup
          title="Privacy"
          icon={Shield}
          summary="Privacy policy and app data"
        >
          {policy.map((p, i) => (
            <T key={i} size={p.startsWith("#") ? 18 : 14} bold={p.startsWith("#")}>
              {p.replace(/^#+ /, "")}
            </T>
          ))}
          <Btn
            danger
            disabled={s.running}
            action={() =>
              Alert.alert(
                "Delete app data?",
                "Android will close ServeFTP and remove settings, credentials, server identity, folder access and logs. Shared files and external copies remain.",
                [
                  { text: "Cancel" },
                  { text: "Delete", style: "destructive", onPress: () => run(api.reset) },
                ],
              )
            }
          >
            Delete app data
          </Btn>
        </SettingsGroup>
      </Card>
      {!!error && (
        <T accessibilityLiveRegion="polite" color={t.danger}>
          {error}
        </T>
      )}
      {!onSaveAction && (
        <Btn primary disabled={!canSave} action={commit}>
          Save settings
        </Btn>
      )}
    </>
  );
}
