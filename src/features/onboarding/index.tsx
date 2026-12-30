import { useState } from "react";
import { View, Alert, Pressable } from "react-native";
import { FolderOpen, ShieldCheck, KeyRound } from "lucide-react-native";
import { Card, T, Btn, Chips } from "@components/ui";
import { CopyableValue } from "@components/feedback/CopyableValue";
import { row, useT } from "@theme";
import { run } from "@services";
import type { Settings, SettingsDraft } from "@domain";

export function OnboardingCard({
  c,
  pick,
  save,
  onSkip,
}: {
  c: Settings;
  pick: () => void;
  save?: (draft: SettingsDraft) => Promise<void>;
  onSkip?: () => void;
}) {
  const t = useT();
  const [security, review] = useState(false);
  const [busy, setBusy] = useState(false);
  const [access, setAccess] = useState(c.access);
  const [mode, setMode] = useState(c.mode);
  const step = !c.folder ? 1 : security ? 3 : 2;
  const Icon = [FolderOpen, ShieldCheck, KeyRound][step - 1];
  function finish() {
    if (!save || !onSkip) return;
    const apply = () =>
      run(async () => {
        setBusy(true);
        try {
          await save({ ...c, access, mode });
          onSkip();
        } finally {
          setBusy(false);
        }
      });
    if (access === "Full" && c.access !== "Full") {
      Alert.alert(
        "Allow full access?",
        "Clients can overwrite, move and permanently delete files in this folder.",
        [{ text: "Cancel" }, { text: "Allow", style: "destructive", onPress: apply }],
      );
    } else apply();
  }
  return (
    <Card>
      <View style={{ ...row, justifyContent: "space-between" }}>
        <T bold size={20} style={{ flex: 1 }}>
          Share in three steps
        </T>
        <T size={13} color={t.muted}>
          {step} / 3
        </T>
      </View>
      <View style={row}>
        {[1, 2, 3].map((n) => (
          <View
            key={n}
            style={{
              flex: 1,
              height: 5,
              borderRadius: 3,
              backgroundColor: n <= step ? t.a : t.line,
            }}
          />
        ))}
      </View>
      <View
        style={{
          alignSelf: "center",
          backgroundColor: t.tint,
          borderRadius: 40,
          padding: 18,
        }}
      >
        <Icon color={t.ink} size={38} />
      </View>
      {step === 1 ? (
        <>
          <T bold size={19}>
            What would you like to share?
          </T>
          <T color={t.muted}>
            Only the folder you choose and its contents will be visible. Connect both
            devices to the same Wi-Fi or hotspot.
          </T>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Choose folder"
            onPress={pick}
            style={({ pressed }) => ({
              ...row,
              minHeight: 52,
              justifyContent: "center",
              borderRadius: 16,
              backgroundColor: t.a,
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <FolderOpen color={t.on} size={20} />
            <T bold color={t.on}>
              Choose folder
            </T>
          </Pressable>
        </>
      ) : step === 2 ? (
        <>
          <T bold size={19}>
            What can other devices do?
          </T>
          <T color={t.muted}>Start with read-only access to protect your files.</T>
          <Chips
            items={["Read only", "Upload", "Full"]}
            value={access}
            set={(x) => setAccess(x as Settings["access"])}
          />
          <T color={access === "Full" ? t.danger : t.ink}>
            {access === "Full"
              ? "Allows changes, renaming and permanent deletion."
              : access === "Upload"
                ? "Allows downloads and adding new files and folders."
                : "Allows browsing and downloading only."}
          </T>
          <Btn primary action={() => review(true)}>
            Continue
          </Btn>
        </>
      ) : (
        <>
          <T bold size={19}>
            Choose a secure connection
          </T>
          <Chips
            items={["Both", "FTPS", "SFTP"]}
            value={mode}
            set={(x) => setMode(x as Settings["mode"])}
          />
          <T color={t.muted}>
            FTPS and SFTP both encrypt transfers. Choose Both if you are unsure which your
            client supports.
          </T>
          <CopyableValue label="Username" value={c.user} />
          <CopyableValue label="Password" value={c.password} secret />
          <T size={13}>
            You can change your login in Settings. Start the server on Home when you are
            ready.
          </T>
          <Btn primary disabled={busy} action={finish}>
            Save and go to Home
          </Btn>
          <Btn disabled={busy} action={() => review(false)}>
            Back
          </Btn>
        </>
      )}
      {step > 1 && onSkip && (
        <Btn disabled={busy} action={onSkip}>
          Skip and keep current settings
        </Btn>
      )}
    </Card>
  );
}
