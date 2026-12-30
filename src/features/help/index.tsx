import { useState } from "react";
import { HelpCircle, LayoutGrid, PanelTop } from "lucide-react-native";
import { Card, T, Btn } from "@components/ui";
import { api, run } from "@services";

export function ConnectionHelp() {
  const [help, expand] = useState(false);
  return (
    <>
      <Btn icon={HelpCircle} action={() => expand(!help)}>
        {help ? "Hide instructions" : "How to connect"}
      </Btn>
      {help && (
        <>
          <T>
            Connect both devices to the same Wi-Fi or hotspot. Start the server, then open
            the QR code to find your login details.
          </T>
          <T bold>FileZilla · FTPS</T>
          <T>
            Open Site Manager, create a site, choose FTP and require explicit FTP over
            TLS. Use passive mode and enter the FTPS details.
          </T>
          <T bold>WinSCP · SFTP</T>
          <T>Choose SFTP, enter the host, SFTP port and login. Select Login.</T>
          <T>
            Compare the fingerprint on both devices before trusting the server. If a
            connection fails, check for network isolation.
          </T>
        </>
      )}
    </>
  );
}

export function Shortcuts() {
  const [show, expand] = useState(false);
  return (
    <Card>
      <ConnectionHelp />
      <Btn icon={LayoutGrid} action={() => expand(!show)}>
        {show ? "Hide shortcuts" : "Add Android shortcuts"}
      </Btn>
      {show && (
        <>
          <Btn icon={PanelTop} action={() => run(() => api.option("tile"))}>
            Add Quick Settings tile
          </Btn>
          <Btn icon={LayoutGrid} action={() => run(() => api.option("widget"))}>
            Add home widget
          </Btn>
        </>
      )}
    </Card>
  );
}
