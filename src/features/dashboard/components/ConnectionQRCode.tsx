import { View, useWindowDimensions } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { T } from "@components/ui";
import { useT } from "@theme";

export function ConnectionQRCode({ url }: { url: string }) {
  const { width } = useWindowDimensions();
  const t = useT();
  return (
    <>
      <View
        style={{
          alignSelf: "center",
          backgroundColor: "white",
          padding: 20,
          borderRadius: 16,
        }}
      >
        <QRCode size={Math.min(190, width - 104)} value={url} />
      </View>
      <T color={t.muted} size={13} style={{ textAlign: "center" }}>
        Scan with a compatible file transfer app. Enter the password separately.
      </T>
    </>
  );
}
