import { useState } from "react";
import { Modal, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { QrCode, ShieldCheck, X } from "lucide-react-native";
import { Card, T, Btn, Chips } from "@components/ui";
import { CopyableValue } from "@components/feedback/CopyableValue";
import { ConnectionHelp } from "@features/help";
import { useT, row } from "@theme";
import type { Settings, State } from "@domain";
import { ConnectionQRCode } from "./ConnectionQRCode";

export function ConnectionCard({
  c,
  s,
  protocols,
  host,
}: {
  c: Settings;
  s: State;
  protocols: string[];
  host: string;
}) {
  const t = useT();
  const [selected, select] = useState(protocols[0]);
  const [sheet, show] = useState<"qr" | "login" | null>(null);
  const [verify, expand] = useState(false);
  const protocol = protocols.includes(selected) ? selected : protocols[0];
  const ftp = protocol === "FTPS";
  const port = ftp ? c.ftp : c.ssh;
  const url =
    protocol.toLowerCase() +
    "://" +
    encodeURIComponent(c.user) +
    "@" +
    (host.includes(":") ? "[" + host + "]" : host) +
    ":" +
    port;
  const chooser =
    protocols.length > 1 ? (
      <Chips items={protocols} value={protocol} set={select} />
    ) : (
      <T bold>{protocol}</T>
    );
  const close = () => {
    show(null);
    expand(false);
  };
  return (
    <Card>
      <T bold size={19}>
        Connect a device
      </T>
      {chooser}
      <CopyableValue label="Connection URL" value={url} />
      <View style={{ ...row, flexWrap: "wrap" }}>
        <View style={{ flexGrow: 1 }}>
          <Btn primary icon={QrCode} action={() => show("qr")}>
            Show QR code
          </Btn>
        </View>
        <View style={{ flexGrow: 1 }}>
          <Btn action={() => show("login")}>Login details</Btn>
        </View>
      </View>
      <Modal
        transparent
        animationType="none"
        visible={sheet !== null}
        onRequestClose={close}
      >
        <SafeAreaView
          style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "#00000066" }}
        >
          <View
            style={{
              backgroundColor: t.panel,
              maxHeight: "96%",
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              width: "100%",
              maxWidth: 660,
              alignSelf: "center",
            }}
          >
            <View style={{ ...row, padding: t.gap }}>
              <T bold size={19} style={{ flex: 1 }}>
                Connection details
              </T>
              <Btn icon={X} action={close}>
                Close
              </Btn>
            </View>
            <ScrollView
              contentContainerStyle={{
                paddingHorizontal: t.gap,
                paddingBottom: 32,
                gap: 12,
              }}
            >
              {chooser}
              {sheet === "qr" && <ConnectionQRCode url={url} />}
              {ftp && <T bold>Choose explicit FTP over TLS in your client.</T>}
              <CopyableValue label="Host" value={host} />
              <CopyableValue
                label={ftp ? "Explicit FTPS port" : "SFTP port"}
                value={String(port)}
              />
              <CopyableValue label="Username" value={c.user} />
              <CopyableValue label="Password" value={c.password} secret />
              <Btn icon={ShieldCheck} action={() => expand(!verify)}>
                {verify ? "Hide fingerprint" : "Verify server identity"}
              </Btn>
              {verify && (
                <>
                  <T size={13}>
                    Compare this fingerprint with the one shown by your client before
                    accepting.
                  </T>
                  <CopyableValue
                    label={ftp ? "Certificate SHA-256" : "SSH host key"}
                    value={ftp ? s.tls : s.ssh}
                  />
                </>
              )}
              <ConnectionHelp />
            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>
    </Card>
  );
}
