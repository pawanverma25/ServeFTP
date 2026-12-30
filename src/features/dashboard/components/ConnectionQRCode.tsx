import { useState } from "react";
import { View } from "react-native";
import { QrCode } from "lucide-react-native";
import QRCode from "react-native-qrcode-svg";
import { Btn, T, Chips } from "@components/ui";
import type { Settings } from "@domain";
export function ConnectionQRCode({
  c,
  protocols,
  host,
}: {
  c: Settings;
  protocols: string[];
  host: string;
}) {
  const [qr, set] = useState("");
  return (
    <>
      {" "}
      <Btn icon={QrCode} action={() => set(qr ? "" : protocols[0])}>
        {qr ? "Hide QR code" : "Show QR code"}
      </Btn>
      {!!qr && (
        <>
          <Chips items={protocols} value={qr} set={set} />
          <View
            style={{
              alignSelf: "center",
              backgroundColor: "white",
              padding: 15,
              borderRadius: 15,
            }}
          >
            <QRCode
              size={190}
              value={
                qr.toLowerCase() +
                "://" +
                encodeURIComponent(c.user) +
                "@" +
                host +
                ":" +
                (qr === "FTPS" ? c.ftp : c.ssh)
              }
            />
          </View>
          <T size={13}>Password excluded. For FTPS choose explicit TLS in your client.</T>
        </>
      )}
    </>
  );
}
